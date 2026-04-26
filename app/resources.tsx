import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';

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

const STEPS = [
  {
    icon: 'megaphone',
    title: '1. Use the Siren',
    desc: 'In a dangerous situation, tap the Siren tab at the bottom. It emits a loud police siren and vibrates your phone to deter attackers and attract attention.',
    color: '#D32F2F',
  },
  {
    icon: 'people',
    title: '2. Setup Contacts',
    desc: 'Go to "Contacts" in Quick Actions and add your trusted relatives or friends. These people will be notified instantly when you use the SOS feature.',
    color: '#7B1FA2',
  },
  {
    icon: 'alert-circle',
    title: '3. The SOS Button',
    desc: 'Press the big red SOS button on the Home screen to send your live Google Maps location to all your contacts and automatically call your primary contact.',
    color: '#C62828',
  },
  {
    icon: 'person',
    title: '4. Fill Your Profile',
    desc: 'Tap the profile icon in the top right of the Home screen to save your medical info and blood type. This helps first responders assist you better.',
    color: '#1565C0',
  },
  {
    icon: 'shield-checkmark',
    title: '5. Safe Zones',
    desc: 'Access the Safe Zone map from Quick Actions to see verified safe locations (Green) and caution areas (Red) near your current location.',
    color: '#2E7D32',
  },
  {
    icon: 'call',
    title: '6. Emergency Helplines',
    desc: 'Quickly access official helpline numbers in the Helplines tab. Tap any contact to instantly dial the official response teams.',
    color: '#D84315',
  },
  {
    icon: 'videocam',
    title: '7. Stealth Record',
    desc: 'Press and hold the red SOS button for 1 second. Your phone will vibrate once to silently confirm that video and audio recording has started. The screen will then show a fake lockscreen so no one suspects anything.',
    color: '#212121',
  },
  {
    icon: 'mic',
    title: '8. Voice SOS',
    desc: 'Go to "Contacts" and tap the microphone icon next to any person. Speak your emergency message, and it will be recorded and ready to send as a voice note instantly.',
    color: '#7B1FA2',
  },
  {
    icon: 'battery-charging',
    title: '9. Battery Optimization',
    desc: 'Enable Battery Saver in your Profile to dim the screen and switch to Dark Mode. This preserves power during emergencies.',
    color: '#F9A825',
  },
  {
    icon: 'flash',
    title: '10. Automatic Safety',
    desc: 'The app automatically follows your phone\'s system battery saver and triggers its own power saving at 20% battery.',
    color: '#00C853',
  },
];

export default function ResourcesScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const W = Math.min(width, 600);
  const styles = React.useMemo(() => getStyles(W), [W]);

  return (
    <View style={styles.safe}>
      <StatusBar style="light" backgroundColor={THEME.header} />
      
      {/* Header */}
      <View style={[styles.headerBar, { paddingTop: insets.top + 14 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={THEME.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('resources.title')}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView 
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(500).delay(50)}>
          <View style={styles.introCard}>
            <Text style={styles.introTitle}>{t('resources.intro')}</Text>
            <Text style={styles.introText}>
              {t('resources.introDesc')}
            </Text>
          </View>
        </Animated.View>

        {STEPS.map((step, index) => (
          <Animated.View 
            key={index} 
            entering={FadeInDown.duration(500).delay(100 + index * 50)}
          >
            <View style={styles.stepCard}>
              <View style={[styles.iconContainer, { backgroundColor: step.color + '15' }]}>
                <Ionicons name={step.icon as any} size={28} color={step.color} />
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>{t(`resources.step${index + 1}Title`)}</Text>
                <Text style={styles.stepDesc}>{t(`resources.step${index + 1}Desc`)}</Text>
              </View>
            </View>
          </Animated.View>
        ))}

        {/* ── Stealth Record Feature Callout ── */}
        <Animated.View entering={FadeInDown.duration(400).delay(900)}>
          <View style={styles.stealthCard}>
            <View style={styles.stealthHeader}>
              <Ionicons name="eye-off" size={22} color="#fff" />
              <Text style={styles.stealthTitle}>  {t('resources.stealthCardTitle')}</Text>
            </View>
            
            <View style={styles.stealthStep}>
              <Text style={styles.stealthNum}>1</Text>
              <Text style={styles.stealthText}>{t('resources.stealthStep1')}</Text>
            </View>
            <View style={styles.stealthStep}>
              <Text style={styles.stealthNum}>2</Text>
              <Text style={styles.stealthText}>{t('resources.stealthStep2')}</Text>
            </View>
            <View style={styles.stealthStep}>
              <Text style={styles.stealthNum}>3</Text>
              <Text style={styles.stealthText}>{t('resources.stealthStep3')}</Text>
            </View>
            <View style={styles.stealthStep}>
              <Text style={styles.stealthNum}>4</Text>
              <Text style={styles.stealthText}>{t('resources.stealthStep4')}</Text>
            </View>
            <View style={styles.stealthStep}>
              <Text style={styles.stealthNum}>5</Text>
              <Text style={styles.stealthText}>{t('resources.stealthStep5')}</Text>
            </View>
          </View>
        </Animated.View>

        {/* ── Battery Optimization Feature Callout ── */}
        <Animated.View entering={FadeInDown.duration(400).delay(1000)}>
          <View style={[styles.stealthCard, { backgroundColor: '#F9A825' }]}>
            <View style={styles.stealthHeader}>
              <Ionicons name="battery-charging" size={22} color="#fff" />
              <Text style={styles.stealthTitle}>  {t('resources.batteryCardTitle')}</Text>
            </View>
            
            <View style={styles.stealthStep}>
              <View style={[styles.stealthNum, { backgroundColor: '#fff' }]}>
                <Text style={{ color: '#F9A825', fontWeight: '800' }}>1</Text>
              </View>
              <Text style={styles.stealthText}>{t('resources.batteryStep1')}</Text>
            </View>
            <View style={styles.stealthStep}>
              <View style={[styles.stealthNum, { backgroundColor: '#fff' }]}>
                <Text style={{ color: '#F9A825', fontWeight: '800' }}>2</Text>
              </View>
              <Text style={styles.stealthText}>{t('resources.batteryStep2')}</Text>
            </View>
            <View style={styles.stealthStep}>
              <View style={[styles.stealthNum, { backgroundColor: '#fff' }]}>
                <Text style={{ color: '#F9A825', fontWeight: '800' }}>3</Text>
              </View>
              <Text style={styles.stealthText}>{t('resources.batteryStep3')}</Text>
            </View>
            <View style={styles.stealthStep}>
              <View style={[styles.stealthNum, { backgroundColor: '#fff' }]}>
                <Text style={{ color: '#F9A825', fontWeight: '800' }}>4</Text>
              </View>
              <Text style={styles.stealthText}>{t('resources.batteryStep4')}</Text>
            </View>
          </View>
        </Animated.View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>{t('resources.footer')}</Text>
        </View>
      </ScrollView>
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
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME.white,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  introCard: {
    backgroundColor: THEME.header,
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    elevation: 4,
  },
  introTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: THEME.white,
    marginBottom: 8,
  },
  introText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 22,
  },
  stepCard: {
    flexDirection: 'row',
    backgroundColor: THEME.card,
    borderRadius: 18,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: THEME.border,
    elevation: 2,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 18,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.text,
    marginBottom: 6,
  },
  stepDesc: {
    fontSize: 13,
    color: THEME.subtext,
    lineHeight: 20,
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
    paddingHorizontal: 40,
  },
  footerText: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.header,
    opacity: 0.6,
  },
  stealthCard: {
    backgroundColor: '#212121',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    marginTop: 4,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  stealthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  stealthTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 0.3,
  },
  stealthStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  stealthNum: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#D32F2F',
    color: '#fff',
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 26,
    marginRight: 12,
    marginTop: 1,
    overflow: 'hidden',
  },
  stealthText: {
    flex: 1,
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 20,
  },
});
