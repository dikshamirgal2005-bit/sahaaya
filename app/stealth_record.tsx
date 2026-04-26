import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Alert } from 'react-native';
import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import * as LocalAuthentication from 'expo-local-authentication';
import * as MailComposer from 'expo-mail-composer';

export default function StealthRecordScreen() {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [micPermission, requestMicPermission] = useMicrophonePermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isExiting, setIsExiting] = useState(false);

  const cameraRef = useRef<CameraView>(null);
  // Use a ref instead of state to track recording status
  // This avoids triggering re-renders / effect re-runs that cause the double-record error
  const isRecordingRef = useRef(false);
  const router = useRouter();

  // ── Clock ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // ── Permissions ─────────────────────────────────────────────────────────────
  // Request permissions once on mount. Does NOT depend on startRecording
  // so it never re-runs after the recording begins.
  useEffect(() => {
    (async () => {
      if (!cameraPermission?.granted) await requestCameraPermission();
      if (!micPermission?.granted) await requestMicPermission();
      if (!mediaPermission?.granted) await requestMediaPermission();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Start recording once all permissions are confirmed ──────────────────────
  useEffect(() => {
    if (
      cameraPermission?.granted &&
      micPermission?.granted &&
      !isRecordingRef.current
    ) {
      startRecording();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraPermission?.granted, micPermission?.granted]);

  const startRecording = async () => {
    // Guard: never start if already recording
    if (!cameraRef.current || isRecordingRef.current) return;

    isRecordingRef.current = true;
    console.log('Starting recording...');

    try {
      const video = await cameraRef.current.recordAsync({
        maxDuration: 600, // 10 minutes max
      });

      if (video?.uri) {
        console.log('Recording finished:', video.uri);
        
        // 1. Ensure Vault Directory exists
        const vaultDir = FileSystem.documentDirectory + 'vault/';
        const dirInfo = await FileSystem.getInfoAsync(vaultDir);
        if (!dirInfo.exists) {
          await FileSystem.makeDirectoryAsync(vaultDir, { intermediates: true });
        }

        // 2. Generate Random Name (Prefix with sv_ for Sahaaya Vault)
        const randomName = `sv_${Math.random().toString(36).substring(2, 11)}_${Date.now()}.mp4`;
        const newUri = vaultDir + randomName;
        
        // 3. Move file to internal vault
        await FileSystem.moveAsync({
          from: video.uri,
          to: newUri
        });

        console.log('Saved to Vault:', newUri);

        // 4. Also Save to Public Gallery / File Manager
        try {
          await MediaLibrary.saveToLibraryAsync(newUri);
          console.log('Saved to Public Gallery');
        } catch (libErr) {
          console.error('Library save failed:', libErr);
        }

        // 5. Persistence for last video (internal path)
        await AsyncStorage.setItem('@sahaaya_last_video', newUri);

        // 6. Try Upload to Google Drive (if token exists)
        const googleToken = await AsyncStorage.getItem('@sahaaya_google_token');
        if (googleToken) {
          uploadToGoogleDrive(newUri, randomName, googleToken);
        }
      }
    } catch (error) {
      console.error('Recording error:', error);
    } finally {
      isRecordingRef.current = false;
    }
  };

  const uploadToGoogleDrive = async (uri: string, name: string, token: string) => {
    try {
      console.log('Initiating Google Drive Resumable Upload...');
      
      // 1. Create the session (Get upload URL)
      const metadata = {
        name: name,
        mimeType: 'video/mp4',
      };

      const sessionResponse = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json; charset=UTF-8',
          'X-Upload-Content-Type': 'video/mp4',
        },
        body: JSON.stringify(metadata),
      });

      if (!sessionResponse.ok) {
        const err = await sessionResponse.text();
        console.error('Session creation failed:', err);
        return;
      }

      const uploadUrl = sessionResponse.headers.get('Location');
      if (!uploadUrl) {
        console.error('No upload URL returned');
        return;
      }

      // 2. Perform the actual upload
      console.log('Uploading video data...');
      const fileContent = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Convert base64 to binary-like format for fetch
      // In React Native, sending base64 in body often requires a specific header or conversion
      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'video/mp4',
        },
        body: { uri: uri } as any, // React Native fetch handles {uri} for large files
      });

      const result = await uploadResponse.json();
      console.log('Drive Upload Result:', result);
      if (uploadResponse.ok) {
        Alert.alert('Cloud Backup', 'Video successfully added to your Google Drive! ✅');
      } else {
        console.error('Upload failed with status:', uploadResponse.status);
      }
    } catch (err) {
      console.error('Drive upload failed:', err);
    }
  };

  const stopRecording = async () => {
    // 1. Check for Biometrics (Device Lock)
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (hasHardware && isEnrolled) {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock to stop recording',
        fallbackLabel: 'Use Passcode',
      });

      if (!result.success) return; // Stay locked if auth fails
    }

    if (cameraRef.current && isRecordingRef.current) {
      try {
        await cameraRef.current.stopRecording();
      } catch (err) {
        console.error('Error stopping camera:', err);
      }
    }
    
    // Set exiting state to unmount camera before navigation
    setIsExiting(true);
    
    // Tiny delay to allow unmount to complete
    setTimeout(() => {
      router.replace('/(tabs)/home');
    }, 100);
  };


  const formatTime = (date: Date) =>
    date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });

  const formatDate = (date: Date) =>
    date.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Hidden Camera — 1×1 off-screen, invisible to the user */}
      {!isExiting && (
        <View style={styles.cameraContainer}>
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            mode="video"
            facing="back"
            mute={false}
          />
        </View>
      )}

      {/* Fake Lockscreen */}
      <View style={styles.lockscreen}>
        <View style={styles.clockContainer}>
          <Text style={styles.clockText}>{formatTime(currentTime)}</Text>
          <Text style={styles.dateText}>{formatDate(currentTime)}</Text>
        </View>

        <TouchableOpacity
          style={styles.fingerprintContainer}
          onPress={stopRecording}
          activeOpacity={0.7}
        >
          <Ionicons name="finger-print" size={80} color="rgba(255,255,255,0.8)" />
          <Text style={styles.instructionText}>Touch to Unlock</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  cameraContainer: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0.01,
    overflow: 'hidden',
  },
  camera: {
    flex: 1,
  },
  lockscreen: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 100,
  },
  clockContainer: {
    alignItems: 'center',
  },
  clockText: {
    fontSize: 90,
    fontWeight: '200',
    color: '#fff',
    letterSpacing: -2,
  },
  dateText: {
    fontSize: 22,
    fontWeight: '400',
    color: '#fff',
    marginTop: 5,
  },
  fingerprintContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  instructionText: {
    color: 'rgba(255,255,255,0.5)',
    marginTop: 10,
    fontSize: 14,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});
