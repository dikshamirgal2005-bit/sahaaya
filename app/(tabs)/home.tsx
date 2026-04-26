import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import * as SMS from 'expo-sms';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  StatusBar as RNStatusBar,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Modal, FlatList } from 'react-native';
import { useBatteryOptimization } from '@/hooks/BatteryContext';



// ─── Theme ───────────────────────────────────────────────────────────────────
const THEME = {
  bg: '#EDE7F6',        // Light lavender
  header: '#4A148C',    // Deep purple
  accent: '#7B1FA2',    // Purple accent
  sos: '#D32F2F',       // Bright red
  text: '#212121',      // Dark gray/black
  subtext: '#555',
  white: '#FFFFFF',
  card: '#FFFFFF',
  border: 'rgba(74,20,140,0.1)',
};

// ─── Data ────────────────────────────────────────────────────────────────────
interface QuickAction {
  id: string;
  icon: string;
  label: string;
  color: string;
  bg: string;
  route?: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  { id: '4', icon: 'shield-checkmark', label: 'Safe Zone', color: '#2E7D32', bg: '#E8F5E9', route: '/safezone' },
  { id: '6', icon: 'book', label: 'Resources', color: '#00695C', bg: '#E0F2F1', route: '/resources' },
  { id: '7', icon: 'people-circle', label: 'Contacts', color: '#D84315', bg: '#FBE9E7', route: '/contacts' },
];

const TIPS = [
  { icon: '📍', title: 'Share Your Route', desc: 'Always share your route with a trusted contact when travelling alone.' },
  { icon: '🔦', title: 'Stay Aware', desc: 'Keep your phone charged and stay aware of your surroundings at all times.' },
  { icon: '📞', title: 'Know Your Helplines', desc: "Women's Helpline: 1091 | Police: 100 | Emergency: 112" },
];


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

// ─── Component ───────────────────────────────────────────────────────────────

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'android'
    ? (RNStatusBar.currentHeight ?? 0)
    : insets.top;

  const router = useRouter();
  const { width } = useWindowDimensions();
  const W = Math.min(width, 500); // cap size for scaling on large screens
  const styles = React.useMemo(() => getStyles(W), [W]);

  const { t, i18n } = useTranslation();
  const [langModalVisible, setLangModalVisible] = React.useState(false);
  const { isBatterySaverEnabled } = useBatteryOptimization();

  const CARD_W = (W - 52) / 3;

  const changeLanguage = async (code: string) => {
    await i18n.changeLanguage(code);
    await AsyncStorage.setItem('user-language', code);
    setLangModalVisible(false);
  };

  // ─── Stealth Record Trigger ────────────────────────────────────────────────
  // Hold the SOS button for 1 second → vibrate to confirm → start stealth recording.
  const handleStealthRecord = async () => {
    // Vibrate to silently confirm to the user that recording has started
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    router.push('/stealth_record');
  };

  const handleSOS = async () => {
    try {
      // 1. Fetch Contacts
      const contactData = await AsyncStorage.getItem('@sahaaya_contacts');
      const contacts = contactData ? JSON.parse(contactData) : [];

      if (contacts.length === 0) {
        Alert.alert(
          'No Contacts Found',
          'Please add emergency contacts first from the "Contacts" section.',
          [{ text: 'Go to Contacts', onPress: () => router.push('/contacts') }]
        );
        return;
      }

      // 2. Get Location
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) {
        Alert.alert('Location Disabled', 'Please enable location services on your device.');
        return;
      }

      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required to share your live location.');
        return;
      }

      let location = null;
      try {
        location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced, // Balanced is faster and more reliable indoors
          timeout: 5000, // Wait max 5 seconds for fresh GPS
        });
      } catch (e) {
        // Fallback to last known position if current is unavailable
        location = await Location.getLastKnownPositionAsync({});
      }

      if (!location) {
        Alert.alert('Location Error', 'Could not determine your current location. Please ensure GPS is active.');
        return;
      }

      const { latitude, longitude } = location.coords;
      const mapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;

      // 3. Prepare SMS
      const phoneNumbers = contacts.map((c: any) => c.phone);
      const message = `EMERGENCY! I need help. My current location is: ${mapsUrl}`;

      const isAvailable = await SMS.isAvailableAsync();
      if (isAvailable) {
        await SMS.sendSMSAsync(phoneNumbers, message);
      } else {
        // Fallback to simple Linking if SMS API is not available
        const url = `sms:${phoneNumbers.join(',')}?body=${encodeURIComponent(message)}`;
        Linking.openURL(url);
      }

      // 4. Initiate Call to the first contact (the one saved first)
      setTimeout(() => {
        const primaryContact = contacts[0].phone;
        const callUrl = Platform.OS === 'android' ? `tel:${primaryContact}` : `telprompt:${primaryContact}`;
        Linking.openURL(callUrl);
      }, 1500);

    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Something went wrong while triggering the SOS.');
    }
  };

  return (
    <View style={styles.safe}>
      <StatusBar style="light" backgroundColor={THEME.header} />

      {/* ── Deep Purple Header ── */}
      <View style={[styles.headerBar, { paddingTop: topPad + 14 }]}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerGreeting}>{t('home.greeting')}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={styles.headerSub}>{t('home.subtitle')}</Text>
            {isBatterySaverEnabled && (
              <View style={styles.powerBadge}>
                <Ionicons name="flash" size={10} color="#FFD600" />
                <Text style={styles.powerBadgeText}>POWER SAVING</Text>
              </View>
            )}
          </View>
        </View>
        
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={styles.langBtn}
            onPress={() => setLangModalVisible(true)}
          >
            <Text style={styles.langText}>{LANGUAGES.find(l => l.code === i18n.language)?.flag || '🌐'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.avatarBtn}
            activeOpacity={0.8}
            onPress={() => router.push('/profile')}
          >
            <LinearGradient colors={['#9C27B0', '#6A1B9A']} style={styles.avatar}>
              <Ionicons name="person" size={22} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Language Modal ── */}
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

      {/* ── Scrollable Body ── */}
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── Big Red SOS Button ── */}
        <Animated.View entering={FadeInDown.duration(500).delay(50)}>
          <Pressable
            style={({ pressed }) => [styles.sosBigBtn, { opacity: pressed ? 0.85 : 1 }]}
            onPress={handleSOS}
            onLongPress={handleStealthRecord}
            delayLongPress={800}
          >
            <View style={styles.sosInner}>
              <Ionicons name="call" size={38} color={THEME.white} />
              <Text style={styles.sosLabel}>{t('home.sos')}</Text>
              <Text style={styles.sosSubLabel}>{t('home.sosSubtitle')}</Text>
            </View>
          </Pressable>
        </Animated.View>

        {/* ── Quick Actions ── */}
        <Animated.View entering={FadeInDown.duration(500).delay(150)} style={styles.section}>
          <Text style={styles.sectionTitle}>{t('home.quickActions')}</Text>
          <View style={styles.actionsGrid}>
            {QUICK_ACTIONS.map(item => (
              <TouchableOpacity
                key={item.id}
                style={[styles.actionCard, { width: CARD_W }]}
                activeOpacity={0.75}
                onPress={() => item.route && router.push(item.route as any)}
              >
                <View style={[styles.actionIcon, { backgroundColor: item.bg }]}>
                  <Ionicons name={item.icon as any} size={18} color={item.color} />
                </View>
                <Text style={styles.actionLabel}>{t(`home.${item.id === '4' ? 'safeZone' : item.id === '6' ? 'resources' : 'contacts'}`)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        {/* ── Safety Tips ── */}
        <Animated.View entering={FadeInDown.duration(500).delay(250)} style={styles.section}>
          <Text style={styles.sectionTitle}>{t('home.safetyTips')}</Text>
          {TIPS.map((item, index) => (
            <View key={index} style={styles.tipCard}>
              <Text style={styles.tipEmoji}>{item.icon}</Text>
              <View style={styles.tipBody}>
                <Text style={styles.tipTitle}>{t(`home.tip${index + 1}Title`)}</Text>
                <Text style={styles.tipDesc}>{t(`home.tip${index + 1}Desc`)}</Text>
              </View>
            </View>
          ))}
        </Animated.View>

        {/* ── Daily Quote ── */}
        <Animated.View entering={FadeInDown.duration(500).delay(350)}>
          <LinearGradient
            colors={['#7B1FA2', '#4A148C']}
            style={styles.quoteCard}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          >
            <Text style={styles.quoteIcon}>💬</Text>
            <Text style={styles.quoteText}>{t('home.quote')}</Text>
            <Text style={styles.quoteAuthor}>{t('home.quoteAuthor')}</Text>
          </LinearGradient>
        </Animated.View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const getStyles = (W: number) => StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: THEME.bg,
    alignSelf: 'center',
    width: '100%',
    maxWidth: 600,
  },

  /* Header */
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
  },
  headerLeft: {
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  langBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  langText: {
    fontSize: 20,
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
  avatarBtn: {
    borderRadius: 25,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  headerGreeting: {
    fontSize: W * 0.058,
    fontWeight: '800',
    color: THEME.white,
    includeFontPadding: false,
  },
  headerSub: {
    fontSize: W * 0.033,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 3,
    includeFontPadding: false,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Scroll */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },

  /* Big SOS Button */
  sosBigBtn: {
    borderRadius: 24,
    backgroundColor: THEME.sos,
    marginBottom: 26,
    elevation: 10,
    shadowColor: THEME.sos,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
  },
  sosInner: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 20,
  },
  sosLabel: {
    fontSize: W * 0.1,
    fontWeight: '900',
    color: THEME.white,
    letterSpacing: 4,
    marginTop: 6,
    includeFontPadding: false,
  },
  sosSubLabel: {
    fontSize: W * 0.031,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 6,
    textAlign: 'center',
  },

  /* Section */
  section: {
    marginBottom: 26,
  },
  sectionTitle: {
    fontSize: W * 0.044,
    fontWeight: '700',
    color: THEME.header,
    marginBottom: 14,
  },

  /* Quick Actions */
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionCard: {
    alignItems: 'center',
    backgroundColor: THEME.card,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: THEME.border,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  actionIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: W * 0.028,
    fontWeight: '600',
    color: THEME.text,
    textAlign: 'center',
  },

  /* Safety Tips */
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: THEME.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: THEME.border,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  tipEmoji: {
    fontSize: 26,
    marginRight: 14,
    marginTop: 2,
  },
  tipBody: { flex: 1 },
  tipTitle: {
    fontSize: W * 0.038,
    fontWeight: '700',
    color: THEME.text,
    marginBottom: 4,
  },
  tipDesc: {
    fontSize: W * 0.031,
    color: THEME.subtext,
    lineHeight: 19,
  },

  /* Helplines */
  helplinesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  helplineCard: {
    backgroundColor: THEME.card,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.border,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
  },
  helplineIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  helplineName: {
    fontSize: W * 0.03,
    color: THEME.subtext,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  helplineNum: {
    fontSize: W * 0.048,
    fontWeight: '900',
    includeFontPadding: false,
  },

  /* Quote Card */
  quoteCard: {
    borderRadius: 22,
    padding: 24,
    alignItems: 'center',
    marginBottom: 8,
    elevation: 6,
    shadowColor: THEME.header,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  quoteIcon: { fontSize: 28, marginBottom: 10 },
  quoteText: {
    fontSize: W * 0.038,
    color: THEME.white,
    fontWeight: '600',
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 24,
    marginBottom: 10,
  },
  quoteAuthor: {
    fontSize: W * 0.031,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '500',
  },
  powerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,214,0,0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 8,
    borderWidth: 0.5,
    borderColor: '#FFD600',
    marginTop: 2,
  },
  powerBadgeText: {
    color: '#FFD600',
    fontSize: 8,
    fontWeight: '900',
    marginLeft: 2,
  },
});
