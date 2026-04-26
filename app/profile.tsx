import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  useWindowDimensions,
  Switch,
} from 'react-native';
import { useBatteryOptimization } from '@/hooks/BatteryContext';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { Modal, FlatList } from 'react-native';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';

WebBrowser.maybeCompleteAuthSession();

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

const STORAGE_KEY = '@sahaaya_profile';

const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'hi', label: 'हिंदी', flag: '🇮🇳' },
  { code: 'mr', label: 'मराठी', flag: '🇮🇳' },
  { code: 'ta', label: 'தமிழ்', flag: '🇮🇳' },
  { code: 'te', label: 'తెలుగు', flag: '🇮🇳' },
  { code: 'kn', label: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { code: 'bn', label: 'বাংলা', flag: '🇮🇳' },
  { code: 'gu', label: 'ગુજરાતી', flag: '🇮🇳' },
];

export default function ProfileScreen() {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const W = Math.min(width, 600);
  const styles = React.useMemo(() => getStyles(W), [W]);
  
  const { 
    isBatterySaverEnabled, 
    autoActivateEnabled, 
    batteryLevel, 
    isCharging, 
    toggleBatterySaver, 
    toggleAutoActivate 
  } = useBatteryOptimization();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [langModalVisible, setLangModalVisible] = useState(false);
  const [googleToken, setGoogleToken] = useState<string | null>(null);

  const discovery = {
    authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenEndpoint: 'https://oauth2.googleapis.com/token',
    revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
  };

  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: '339649243820-3jikoq7avh3rroo8fl3j29ch2p0dg17b.apps.googleusercontent.com', 
    iosClientId: 'REPLACE_WITH_YOUR_IOS_ID.apps.googleusercontent.com',
    webClientId: '339649243820-tiq9orvq2mr8rvrjuij50e8jchmdu4pj.apps.googleusercontent.com',
    scopes: ['https://www.googleapis.com/auth/drive.file'],
    redirectUri: makeRedirectUri({
      useProxy: true,
    }),
  }, discovery);

  const handleConnectDrive = async () => {
    try {
      const redirectUri = makeRedirectUri({
        scheme: 'saahaya',
        useProxy: true,
      });

      console.log('Using Redirect URI:', redirectUri);

      const result = await WebBrowser.openAuthSessionAsync(
        `https://accounts.google.com/o/oauth2/v2/auth?` +
        `client_id=339649243820-tiq9orvq2mr8rvrjuij50e8jchmdu4pj.apps.googleusercontent.com&` +
        `redirect_uri=${encodeURIComponent(redirectUri)}&` +
        `response_type=token&` +
        `scope=${encodeURIComponent('https://www.googleapis.com/auth/drive.file')}`,
        redirectUri
      );

      if (result.type === 'success' && result.url) {
        const params = new URLSearchParams(result.url.split('#')[1]);
        const token = params.get('access_token');
        if (token) {
          setGoogleToken(token);
          await AsyncStorage.setItem('@sahaaya_google_token', token);
          Alert.alert('Success', 'Google Drive connected successfully! ✅');
        }
      }
    } catch (err) {
      console.error('Auth error:', err);
      Alert.alert('Login Error', 'Failed to open the login window.');
    }
  };

  useEffect(() => {
    if (response?.type === 'success') {
      const { authentication } = response;
      if (authentication?.accessToken) {
        setGoogleToken(authentication.accessToken);
        AsyncStorage.setItem('@sahaaya_google_token', authentication.accessToken);
        Alert.alert('Success', 'Google Drive connected successfully!');
      }
    }
  }, [response]);

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [bloodType, setBloodType] = useState('');
  const [medicalInfo, setMedicalInfo] = useState('');
  const [gmail, setGmail] = useState('');

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data) {
        const profile = JSON.parse(data);
        setName(profile.name || '');
        setPhone(profile.phone || '');
        setBloodType(profile.bloodType || '');
        setMedicalInfo(profile.medicalInfo || '');
        setGmail(profile.gmail || '');
        
        const token = await AsyncStorage.getItem('@sahaaya_google_token');
        setGoogleToken(token);
      }
    } catch (e) {
      console.error('Failed to load profile.', e);
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async () => {
    if (!name.trim()) {
      Alert.alert('Required Field', 'Please enter your Full Name.');
      return;
    }
    setSaving(true);
    try {
      const profile = {
        name, phone, bloodType, medicalInfo, gmail
      };
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      Alert.alert('Success', 'Profile details saved securely.', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (e) {
      Alert.alert('Error', 'Failed to save profile details.');
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const changeLanguage = async (code: string) => {
    await i18n.changeLanguage(code);
    await AsyncStorage.setItem('user-language', code);
    setLangModalVisible(false);
  };

  if (loading) return null;

  return (
    <KeyboardAvoidingView 
      style={styles.safe} 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="light" backgroundColor={THEME.header} />
      
      {/* Header */}
      <View style={[styles.headerBar, { paddingTop: insets.top + 14 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={THEME.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('profile.title')}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView 
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(400).delay(50)}>
          <View style={styles.infoCard}>
            <Ionicons name="shield-checkmark" size={24} color={THEME.accent} />
            <Text style={styles.infoText}>
              Your details are stored securely on this device and will only be used to assist you during an SOS emergency.
            </Text>
          </View>
        </Animated.View>

        {/* Personal Details */}
        <Animated.View entering={FadeInDown.duration(400).delay(150)} style={styles.section}>
          <Text style={styles.sectionTitle}>{t('profile.name')}</Text>
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('profile.name')} <Text style={{color: 'red'}}>*</Text></Text>
              <TextInput style={styles.input} value={name} onChangeText={setName} placeholder={t('profile.namePlaceholder')} placeholderTextColor="#999" />
            </View>
            <View style={styles.divider} />
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('contacts.phone')}</Text>
              <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder={t('contacts.phonePlaceholder')} keyboardType="phone-pad" placeholderTextColor="#999" />
            </View>
            <View style={styles.divider} />
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Gmail / Backup Email</Text>
              <TextInput style={styles.input} value={gmail} onChangeText={setGmail} placeholder="yourname@gmail.com" keyboardType="email-address" placeholderTextColor="#999" autoCapitalize="none" />
            </View>
            <View style={styles.divider} />
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Cloud Storage</Text>
              <TouchableOpacity 
                style={[styles.googleBtn, googleToken && styles.googleBtnConnected]} 
                onPress={handleConnectDrive}
                disabled={!request && !googleToken}
              >
                <Ionicons name="logo-google" size={18} color="#FFF" />
                <Text style={styles.googleBtnText}>
                  {googleToken ? 'Drive Connected' : 'Connect Google Drive'}
                </Text>
              </TouchableOpacity>
              {googleToken && (
                <TouchableOpacity onPress={() => {
                  AsyncStorage.removeItem('@sahaaya_google_token');
                  setGoogleToken(null);
                }}>
                  <Text style={{ fontSize: 12, color: 'red', marginTop: 8, textAlign: 'center' }}>Disconnect Drive</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </Animated.View>

        {/* Medical Information */}
        <Animated.View entering={FadeInDown.duration(400).delay(200)} style={styles.section}>
          <Text style={styles.sectionTitle}>{t('profile.medicalConditions')}</Text>
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('profile.bloodGroup')}</Text>
              <TextInput style={styles.input} value={bloodType} onChangeText={setBloodType} placeholder="e.g. O+, A-, etc." placeholderTextColor="#999" />
            </View>
            <View style={styles.divider} />
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t('profile.medicalConditions')}</Text>
              <TextInput 
                style={[styles.input, { height: 80, textAlignVertical: 'top' }]} 
                value={medicalInfo} onChangeText={setMedicalInfo} 
                placeholder={t('profile.medicalPlaceholder')} 
                multiline 
                placeholderTextColor="#999" 
              />
            </View>
          </View>
        </Animated.View>

        {/* Privacy & Security */}
        <Animated.View entering={FadeInDown.duration(400).delay(225)} style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy & Security</Text>
          <TouchableOpacity 
            style={styles.card}
            activeOpacity={0.7}
            onPress={() => router.push('/vault')}
          >
            <View style={[styles.inputGroup, { flexDirection: 'row', alignItems: 'center' }]}>
              <View style={[styles.cardIcon, { backgroundColor: '#F3E5F5', marginRight: 12 }]}>
                <Ionicons name="shield-lock" size={22} color={THEME.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.langLabel}>Secure Vault</Text>
                <Text style={{ fontSize: 12, color: THEME.subtext }}>View your hidden stealth recordings</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={THEME.subtext} />
            </View>
          </TouchableOpacity>
        </Animated.View>

        {/* Battery & Optimization */}
        <Animated.View entering={FadeInDown.duration(400).delay(235)} style={styles.section}>
          <Text style={styles.sectionTitle}>{t('profile.batteryOptimization')}</Text>
          <View style={styles.card}>
            <View style={[styles.inputGroup, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.langLabel}>{t('profile.batterySaver')}</Text>
                <Text style={{ fontSize: 12, color: THEME.subtext }}>{t('profile.batterySaverDesc')}</Text>
              </View>
              <Switch 
                value={isBatterySaverEnabled} 
                onValueChange={toggleBatterySaver}
                trackColor={{ false: '#767577', true: THEME.accent }}
                thumbColor={isBatterySaverEnabled ? THEME.white : '#f4f3f4'}
              />
            </View>
            <View style={styles.divider} />
            <View style={[styles.inputGroup, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.langLabel}>{t('profile.autoActivate')}</Text>
                <Text style={{ fontSize: 12, color: THEME.subtext }}>{t('profile.autoActivateDesc')}</Text>
              </View>
              <Switch 
                value={autoActivateEnabled} 
                onValueChange={toggleAutoActivate}
                trackColor={{ false: '#767577', true: THEME.accent }}
                thumbColor={autoActivateEnabled ? THEME.white : '#f4f3f4'}
              />
            </View>
            <View style={styles.divider} />
            <View style={[styles.inputGroup, { flexDirection: 'row', alignItems: 'center' }]}>
              <Ionicons 
                name={batteryLevel < 0.2 ? 'battery-dead' : batteryLevel < 0.5 ? 'battery-half' : 'battery-full'} 
                size={18} 
                color={batteryLevel < 0.2 ? '#D32F2F' : '#2E7D32'} 
              />
              <Text style={{ marginLeft: 8, fontSize: 14, color: THEME.text, fontWeight: '600' }}>
                {t('profile.currentBattery')}: {Math.round(batteryLevel * 100)}% {isCharging ? '(Charging)' : ''}
              </Text>
            </View>
          </View>
        </Animated.View>


        {/* Language Selection */}
        <Animated.View entering={FadeInDown.duration(400).delay(250)} style={styles.section}>
          <Text style={styles.sectionTitle}>{t('profile.language')}</Text>
          <TouchableOpacity 
            style={styles.card}
            activeOpacity={0.7}
            onPress={() => setLangModalVisible(true)}
          >
            <View style={[styles.inputGroup, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ fontSize: 24, marginRight: 12 }}>
                  {LANGUAGES.find(l => l.code === i18n.language)?.flag || '🌐'}
                </Text>
                <Text style={styles.langLabel}>
                  {LANGUAGES.find(l => l.code === i18n.language)?.label || 'Select Language'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={THEME.subtext} />
            </View>
          </TouchableOpacity>
        </Animated.View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Save Button Fixed at Bottom */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 20) }]}>
        <TouchableOpacity 
          style={styles.saveBtn} 
          activeOpacity={0.8}
          onPress={saveProfile}
          disabled={saving}
        >
          <LinearGradient
            colors={['#7B1FA2', '#4A148C']}
            style={styles.saveBtnInner}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          >
            <Text style={styles.saveBtnText}>{saving ? t('common.loading') : t('profile.saveProfile')}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Language Modal */}
      <Modal
        visible={langModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setLangModalVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setLangModalVisible(false)}
        >
          <View style={styles.langModalContent}>
            <Text style={styles.modalTitle}>{t('profile.selectLanguage')}</Text>
            <FlatList
              data={LANGUAGES}
              keyExtractor={(item) => item.code}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.langOption,
                    i18n.language === item.code && styles.langOptionActive
                  ]}
                  onPress={() => changeLanguage(item.code)}
                >
                  <Text style={styles.langOptionFlag}>{item.flag}</Text>
                  <Text style={[
                    styles.langOptionLabel,
                    i18n.language === item.code && styles.langOptionLabelActive
                  ]}>
                    {item.label}
                  </Text>
                  {i18n.language === item.code && (
                    <Ionicons name="checkmark-circle" size={20} color={THEME.accent} />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </KeyboardAvoidingView>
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
    marginLeft: -4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME.white,
    letterSpacing: 0.5,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8EAF6',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(63,81,181,0.2)',
  },
  infoText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 13,
    color: '#3F51B5',
    lineHeight: 18,
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.header,
    marginBottom: 12,
    marginLeft: 4,
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: THEME.card,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: THEME.border,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeader: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.accent,
    backgroundColor: '#F3E5F5',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  inputGroup: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.subtext,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    fontSize: 16,
    color: THEME.text,
    fontWeight: '500',
    padding: 0,
  },
  divider: {
    height: 1,
    backgroundColor: THEME.border,
    marginLeft: 16,
  },
  langLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: THEME.text,
  },
  googleBtn: {
    backgroundColor: '#4285F4',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 10,
    marginTop: 8,
  },
  googleBtnConnected: {
    backgroundColor: '#34A853',
  },
  googleBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  langModalContent: {
    backgroundColor: THEME.card,
    borderRadius: 24,
    width: '100%',
    maxWidth: 340,
    maxHeight: '70%',
    padding: 20,
    elevation: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME.text,
    marginBottom: 20,
    textAlign: 'center',
  },
  langOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    marginBottom: 8,
  },
  langOptionActive: {
    backgroundColor: THEME.bg,
  },
  langOptionFlag: {
    fontSize: 22,
    marginRight: 16,
  },
  langOptionLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: THEME.text,
  },
  langOptionLabelActive: {
    color: THEME.accent,
    fontWeight: '700',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: THEME.bg,
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: THEME.border,
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  saveBtn: {
    borderRadius: 30,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: THEME.header,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  saveBtnInner: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    color: THEME.white,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 2,
  },
});
