import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system/legacy';
import * as LocalAuthentication from 'expo-local-authentication';
import * as Sharing from 'expo-sharing';
import { Video, ResizeMode } from 'expo-av';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';

const THEME = {
  bg: '#EDE7F6',
  header: '#4A148C',
  accent: '#7B1FA2',
  text: '#212121',
  subtext: '#555',
  white: '#FFFFFF',
  card: '#FFFFFF',
  border: 'rgba(74,20,140,0.1)',
};

const VAULT_DIR = FileSystem.documentDirectory + 'vault/';

export default function VaultScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [recordings, setRecordings] = useState<{ name: string; uri: string; size: number; time: number }[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);

  useEffect(() => {
    authenticate();
  }, []);

  const authenticate = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!hasHardware || !isEnrolled) {
        // Fallback or alert if no biometrics/passcode set
        setAuthenticated(true); // Allow entry but maybe warn?
        loadRecordings();
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Access Secure Vault',
        fallbackLabel: 'Use Passcode',
        disableDeviceFallback: false,
      });

      if (result.success) {
        setAuthenticated(true);
        loadRecordings();
      } else {
        router.back();
      }
    } catch (e) {
      console.error(e);
      router.back();
    }
  };

  const loadRecordings = async () => {
    setLoading(true);
    try {
      const dirInfo = await FileSystem.getInfoAsync(VAULT_DIR);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(VAULT_DIR, { intermediates: true });
        setRecordings([]);
        return;
      }

      const files = await FileSystem.readDirectoryAsync(VAULT_DIR);
      const details = await Promise.all(
        files.map(async (file) => {
          const info = await FileSystem.getInfoAsync(VAULT_DIR + file);
          return {
            name: file,
            uri: VAULT_DIR + file,
            size: (info as any).size || 0,
            time: (info as any).modificationTime * 1000 || Date.now(),
          };
        })
      );

      // Sort by newest first
      setRecordings(details.sort((a, b) => b.time - a.time));
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Failed to load vault contents.');
    } finally {
      setLoading(false);
    }
  };

  const deleteRecording = (uri: string) => {
    Alert.alert(
      'Delete Recording',
      'Are you sure you want to permanently delete this recording?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await FileSystem.deleteAsync(uri);
              setRecordings((prev) => prev.filter((r) => r.uri !== uri));
            } catch (e) {
              Alert.alert('Error', 'Failed to delete file.');
            }
          },
        },
      ]
    );
  };

  const shareRecording = async (uri: string) => {
    if (!(await Sharing.isAvailableAsync())) {
      Alert.alert('Error', 'Sharing is not available on this device.');
      return;
    }
    await Sharing.shareAsync(uri);
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (time: number) => {
    return new Date(time).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!authenticated) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={THEME.header} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Clean Header with Title */}
      <View style={[styles.headerBar, { paddingTop: insets.top + 14 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={THEME.header} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Secure Vault</Text>
        <TouchableOpacity onPress={loadRecordings} style={styles.backBtn}>
          <Ionicons name="refresh" size={22} color={THEME.header} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={THEME.accent} />
        </View>
      ) : recordings.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="shield-outline" size={80} color="rgba(0,0,0,0.1)" />
          <Text style={styles.emptyText}>Vault is Empty</Text>
          <Text style={styles.emptySubtext}>Your stealth recordings will appear here.</Text>
        </View>
      ) : (
        <FlatList
          data={recordings}
          keyExtractor={(item) => item.uri}
          contentContainerStyle={styles.listContent}
          renderItem={({ item, index }) => (
            <Animated.View entering={FadeInDown.delay(index * 50)}>
              <TouchableOpacity 
                style={styles.card} 
                activeOpacity={0.7}
                onPress={() => setSelectedVideo(item.uri)}
              >
                <View style={styles.cardIcon}>
                  <Ionicons name="videocam" size={24} color={THEME.accent} />
                </View>
                <View style={styles.cardBody}>
                  <Text style={styles.fileName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.fileMeta}>{formatDate(item.time)} • {formatSize(item.size)}</Text>
                </View>
                <View style={styles.cardActions}>
                  <TouchableOpacity onPress={() => shareRecording(item.uri)} style={styles.actionBtn}>
                    <Ionicons name="share-outline" size={20} color={THEME.subtext} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteRecording(item.uri)} style={styles.actionBtn}>
                    <Ionicons name="trash-outline" size={20} color="#D32F2F" />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            </Animated.View>
          )}
        />
      )}

      {/* Video Player Modal */}
      <Modal
        visible={!!selectedVideo}
        transparent={false}
        animationType="slide"
        onRequestClose={() => setSelectedVideo(null)}
      >
        <View style={styles.modalContainer}>
          <View style={[styles.modalHeader, { paddingTop: insets.top + 10 }]}>
            <TouchableOpacity onPress={() => setSelectedVideo(null)} style={styles.modalClose}>
              <Ionicons name="close" size={30} color="#FFF" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Recording Playback</Text>
            <View style={{ width: 40 }} />
          </View>
          
          {selectedVideo && (
            <Video
              source={{ uri: selectedVideo }}
              style={styles.video}
              useNativeControls
              resizeMode={ResizeMode.CONTAIN}
              isLooping
              shouldPlay
            />
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.bg,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: 'transparent',
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME.header,
    letterSpacing: 0.5,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 22,
    fontWeight: '800',
    color: THEME.header,
    marginTop: 20,
  },
  emptySubtext: {
    fontSize: 14,
    color: THEME.subtext,
    textAlign: 'center',
    marginTop: 8,
  },
  listContent: {
    padding: 16,
  },
  card: {
    backgroundColor: THEME.card,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F3E5F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  cardBody: {
    flex: 1,
  },
  fileName: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.text,
    marginBottom: 4,
  },
  fileMeta: {
    fontSize: 12,
    color: THEME.subtext,
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 15,
    backgroundColor: 'transparent',
    zIndex: 10,
  },
  modalClose: {
    padding: 5,
  },
  modalTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  video: {
    flex: 1,
  },
});
