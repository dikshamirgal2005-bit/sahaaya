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
];

export default function ResourcesScreen() {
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
        <Text style={styles.headerTitle}>User Guide</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView 
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(400).delay(50)}>
          <View style={styles.introCard}>
            <Text style={styles.introTitle}>How to use Sahaaya</Text>
            <Text style={styles.introText}>
              Sahaaya is designed to be your companion in times of distress. Follow these steps to ensure you are fully protected.
            </Text>
          </View>
        </Animated.View>

        {STEPS.map((step, index) => (
          <Animated.View 
            key={index} 
            entering={FadeInDown.duration(400).delay(100 + index * 100)}
            style={styles.stepCard}
          >
            <View style={[styles.iconContainer, { backgroundColor: step.color + '15' }]}>
              <Ionicons name={step.icon as any} size={28} color={step.color} />
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.stepDesc}>{step.desc}</Text>
            </View>
          </Animated.View>
        ))}

        <View style={styles.footer}>
          <Ionicons name="shield-checkmark" size={40} color={THEME.accent} style={{ marginBottom: 12 }} />
          <Text style={styles.footerText}>Your safety is our priority.</Text>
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
});
