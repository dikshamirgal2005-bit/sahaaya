import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Alert,
  useWindowDimensions,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown, FadeInRight, FadeOutLeft, useSharedValue, useAnimatedStyle, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import * as Location from 'expo-location';
import { Audio } from 'expo-av';
import * as Sharing from 'expo-sharing';

const THEME = {
  bg: '#EDE7F6',
  header: '#4A148C',
  accent: '#7B1FA2',
  text: '#212121',
  subtext: '#555',
  white: '#FFFFFF',
  card: '#FFFFFF',
  border: 'rgba(74,20,140,0.1)',
  danger: '#D32F2F',
};

const STORAGE_KEY = '@sahaaya_contacts';

interface Contact {
  id: string;
  name: string;
  phone: string;
}

export default function ContactsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const W = Math.min(width, 600);
  const styles = React.useMemo(() => getStyles(W), [W]);

  const { t } = useTranslation();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [voiceModalVisible, setVoiceModalVisible] = useState(false);
  const [actionsModalVisible, setActionsModalVisible] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);

  const micScale = useSharedValue(1);

  const micStyle = useAnimatedStyle(() => ({
    transform: [{ scale: micScale.value }],
  }));

  useEffect(() => {
    if (isListening) {
      micScale.value = withRepeat(
        withSequence(
          withTiming(1.2, { duration: 500 }),
          withTiming(1, { duration: 500 })
        ),
        -1,
        true
      );
    } else {
      micScale.value = 1;
    }
  }, [isListening]);

  // New Contact Form State
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        setContacts(JSON.parse(data));
      }
    } catch (e) {
      console.error('Failed to load contacts.', e);
    } finally {
      setLoading(false);
    }
  };

  const saveContacts = async (updatedContacts: Contact[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedContacts));
      setContacts(updatedContacts);
    } catch (e) {
      Alert.alert('Error', 'Failed to save contacts.');
    }
  };

  const addContact = () => {
    if (!newName.trim() || !newPhone.trim()) {
      Alert.alert('Required Fields', 'Please enter both name and phone number.');
      return;
    }

    const newContact: Contact = {
      id: Date.now().toString(),
      name: newName.trim(),
      phone: newPhone.trim(),
    };

    const updated = [...contacts, newContact];
    saveContacts(updated);
    setNewName('');
    setNewPhone('');
    setModalVisible(false);
  };

  const deleteContact = (id: string) => {
    Alert.alert(
      'Delete Contact',
      'Are you sure you want to remove this emergency contact?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive', 
          onPress: () => {
            const updated = contacts.filter(c => c.id !== id);
            saveContacts(updated);
          }
        }
      ]
    );
  };

  const callContact = (phone: string) => {
    const url = Platform.OS === 'android' ? `tel:${phone}` : `telprompt:${phone}`;
    Linking.openURL(url);
  };

  const handleWhatsAppSOS = async (contact: Contact) => {
    setSelectedContact(contact);
    setVoiceModalVisible(true);
    setIsListening(true);

    try {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);

      // Record for 4 seconds
      setTimeout(async () => {
        try {
          setIsListening(false);
          await recording.stopAndUnloadAsync();
          const uri = recording.getURI();
          setRecording(null);
          setVoiceModalVisible(false);

          if (uri && await Sharing.isAvailableAsync()) {
            await Sharing.shareAsync(uri, {
              dialogTitle: `Send Voice SOS to ${contact.name}`,
              mimeType: 'audio/m4a',
            });
          }
        } catch (err) {
          console.error(err);
          setVoiceModalVisible(false);
        }
      }, 4000);
    } catch (err) {
      console.error(err);
      setVoiceModalVisible(false);
    }
  };

  const handleVoiceCommand = async (command: string, contact: Contact) => {
    // Replaced by actual audio recording
    handleWhatsAppSOS(contact);
  };

  const sendLastVideo = async (contact: Contact) => {
    // Removed per user request
    Alert.alert('Audio SOS', 'Voice recording feature is active.');
  };

  const renderContact = ({ item, index }: { item: Contact; index: number }) => (
    <Animated.View 
      entering={FadeInRight.delay(index * 100)} 
      exiting={FadeOutLeft}
    >
      <TouchableOpacity 
        style={styles.contactCard}
        onPress={() => {
          setSelectedContact(item);
          setActionsModalVisible(true);
        }}
      >
        <View style={styles.contactIcon}>
          <Text style={styles.contactInitial}>{item.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.contactInfo}>
          <Text style={styles.contactName}>{item.name}</Text>
          <Text style={styles.contactPhone}>{item.phone}</Text>
        </View>
        <TouchableOpacity onPress={() => handleWhatsAppSOS(item)} style={styles.whatsappBtn}>
          <Ionicons name="mic" size={20} color={THEME.accent} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => callContact(item.phone)} style={styles.callBtn}>
          <Ionicons name="call" size={20} color={THEME.accent} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => deleteContact(item.id)} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={20} color={THEME.danger} />
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={styles.safe}>
      <StatusBar style="light" backgroundColor={THEME.header} />
      
      {/* Header */}
      <View style={[styles.headerBar, { paddingTop: insets.top + 14 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={THEME.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Emergency Contacts</Text>
        <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.addHeaderBtn}>
          <Ionicons name="add" size={28} color={THEME.white} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={contacts}
        renderItem={renderContact}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyState}>
              <Ionicons name="people-outline" size={80} color="#CCC" />
              <Text style={styles.emptyTitle}>No Contacts Yet</Text>
              <Text style={styles.emptyText}>
                Add people who should be notified in case of an emergency.
              </Text>
              <TouchableOpacity 
                style={styles.emptyAddBtn}
                onPress={() => setModalVisible(true)}
              >
                <Text style={styles.emptyAddBtnText}>Add First Contact</Text>
              </TouchableOpacity>
            </View>
          ) : null
        }
      />

      {/* Floating Action Button */}
      {contacts.length > 0 && (
        <TouchableOpacity 
          style={[styles.fab, { bottom: insets.bottom + 20 }]}
          onPress={() => setModalVisible(true)}
        >
          <LinearGradient
            colors={['#7B1FA2', '#4A148C']}
            style={styles.fabInner}
          >
            <Ionicons name="add" size={32} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      )}

      {/* Add Contact Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalContent}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Contact</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={THEME.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Name</Text>
              <TextInput 
                style={styles.input} 
                value={newName} 
                onChangeText={setNewName} 
                placeholder="e.g. Mom, Dad, Best Friend" 
                placeholderTextColor="#999"
                autoFocus
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Phone Number</Text>
              <TextInput 
                style={styles.input} 
                value={newPhone} 
                onChangeText={setNewPhone} 
                placeholder="Enter mobile number" 
                placeholderTextColor="#999"
                keyboardType="phone-pad"
              />
            </View>

            <TouchableOpacity style={styles.saveBtn} onPress={addContact}>
              <LinearGradient
                colors={['#7B1FA2', '#4A148C']}
                style={styles.saveBtnInner}
              >
                <Text style={styles.saveBtnText}>ADD CONTACT</Text>
              </LinearGradient>
            </TouchableOpacity>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* Emergency Actions Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={actionsModalVisible}
        onRequestClose={() => setActionsModalVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setActionsModalVisible(false)}
        >
          <View style={styles.actionsModalContent}>
            <View style={styles.actionsHeader}>
              <View style={styles.contactIconLarge}>
                <Text style={styles.contactInitialLarge}>{selectedContact?.name.charAt(0).toUpperCase()}</Text>
              </View>
              <Text style={styles.actionsTitle}>{selectedContact?.name}</Text>
              <Text style={styles.actionsSub}>{selectedContact?.phone}</Text>
            </View>

            <View style={styles.actionsGrid}>
              <TouchableOpacity 
                style={styles.actionBtn}
                onPress={() => {
                  setActionsModalVisible(false);
                  callContact(selectedContact!.phone);
                }}
              >
                <View style={[styles.actionIconWrap, { backgroundColor: '#F3E5F5' }]}>
                  <Ionicons name="call" size={30} color={THEME.accent} />
                </View>
                <Text style={styles.actionBtnLabel}>{t('common.call')}</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.actionBtn}
                onPress={() => {
                  setActionsModalVisible(false);
                  handleWhatsAppSOS(selectedContact!);
                }}
              >
                <View style={[styles.actionIconWrap, { backgroundColor: '#F3E5F5' }]}>
                  <Ionicons name="mic" size={32} color={THEME.accent} />
                </View>
                <Text style={styles.actionBtnLabel}>Voice SOS</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.actionBtn}
                onPress={() => {
                  setActionsModalVisible(false);
                  router.push('/stealth_record');
                }}
              >
                <View style={[styles.actionIconWrap, { backgroundColor: '#FFEBEE' }]}>
                  <Ionicons name="videocam" size={30} color={THEME.danger} />
                </View>
                <Text style={styles.actionBtnLabel}>{t('home.resources')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Voice SOS Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={voiceModalVisible}
        onRequestClose={() => setVoiceModalVisible(false)}
      >
        <View style={styles.voiceOverlay}>
          <View style={styles.voiceCard}>
            <Animated.View style={micStyle}>
              <LinearGradient
                colors={['#7B1FA2', '#4A148C']}
                style={styles.voiceIconWrap}
              >
                <Ionicons name={isListening ? "mic" : "checkmark-circle"} size={48} color="#fff" />
              </LinearGradient>
            </Animated.View>
            <Text style={styles.voiceTitle}>
              {isListening ? t('contacts.voiceListening') : t('common.ok')}
            </Text>
            <Text style={styles.voiceTarget}>
              Sending to: {selectedContact?.name}
            </Text>
            <Text style={styles.voiceSub}>
              Recording your voice...
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const getStyles = (W: number) => StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.bg,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 600,
  },
  headerBar: {
    backgroundColor: THEME.header,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    zIndex: 10,
  },
  backBtn: {
    padding: 4,
  },
  addHeaderBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME.white,
  },
  listContent: {
    padding: 20,
    paddingBottom: 100,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.card,
    borderRadius: 16,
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
  contactIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F3E5F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  contactInitial: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME.accent,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.text,
    marginBottom: 2,
  },
  contactPhone: {
    fontSize: 14,
    color: THEME.subtext,
  },
  deleteBtn: {
    padding: 8,
  },
  callBtn: {
    padding: 8,
    marginRight: 4,
    backgroundColor: '#F3E5F5',
    borderRadius: 20,
  },
  whatsappBtn: {
    padding: 8,
    marginRight: 4,
    backgroundColor: '#F3E5F5',
    borderRadius: 20,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME.header,
    marginTop: 20,
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 14,
    color: THEME.subtext,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 30,
  },
  emptyAddBtn: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    backgroundColor: THEME.accent,
  },
  emptyAddBtnText: {
    color: '#FFF',
    fontWeight: '700',
  },
  fab: {
    position: 'absolute',
    right: 20,
    width: 64,
    height: 64,
    borderRadius: 32,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  fabInner: {
    flex: 1,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME.text,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.subtext,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  input: {
    fontSize: 16,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: THEME.text,
    borderWidth: 1,
    borderColor: '#EEE',
  },
  saveBtn: {
    marginTop: 10,
    borderRadius: 12,
    overflow: 'hidden',
  },
  saveBtnInner: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFF',
    fontWeight: '800',
    letterSpacing: 1,
  },
  voiceOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  voiceCard: {
    backgroundColor: '#FFF',
    borderRadius: 30,
    padding: 40,
    alignItems: 'center',
    width: '80%',
    maxWidth: 320,
  },
  voiceIconWrap: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    elevation: 10,
  },
  voiceTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: THEME.header,
    marginBottom: 8,
  },
  voiceTarget: {
    fontSize: 16,
    fontWeight: '600',
    color: THEME.accent,
    marginBottom: 16,
  },
  voiceSub: {
    fontSize: 14,
    color: THEME.subtext,
    textAlign: 'center',
    marginBottom: 20,
  },
  voiceCommands: {
    width: '100%',
    gap: 10,
  },
  voiceCommandBtn: {
    backgroundColor: '#F3E5F5',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: 'center',
  },
  voiceCommandText: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.accent,
  },
  actionsModalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 30,
    paddingBottom: 50,
  },
  actionsHeader: {
    alignItems: 'center',
    marginBottom: 30,
  },
  contactIconLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F3E5F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  contactInitialLarge: {
    fontSize: 32,
    fontWeight: '800',
    color: THEME.accent,
  },
  actionsTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: THEME.text,
  },
  actionsSub: {
    fontSize: 16,
    color: THEME.subtext,
    marginTop: 4,
  },
  actionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  actionBtn: {
    alignItems: 'center',
    gap: 8,
  },
  actionIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionBtnLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.text,
  },
});
