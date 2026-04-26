import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Dimensions,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  FadeIn,
  FadeOut,
  FadeInUp,
  FadeInDown,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  useSharedValue,
  withDelay,
  withSpring,
  Easing,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';

const { width: W, height: H } = Dimensions.get('window');

// ─── Theme ───────────────────────────────────────────────────────────────────
const THEME = {
  bg: '#EDE7F6',         // Light lavender background
  header: '#4A148C',     // Deep purple
  accent: '#7B1FA2',     // Purple accent
  sos: '#D32F2F',        // Bright red
  text: '#212121',       // Dark gray/black
  subtext: '#555',
  white: '#FFFFFF',
};

const QUOTES = [
  { text: '"Your safety is your\nright, not a privilege."', emoji: '🛡️' },
  { text: '"She believed she could,\nso she did."', emoji: '💜' },
  { text: '"Empowered women\nempower the world."', emoji: '🌸' },
  { text: '"Fearless, Fierce\nand Free."', emoji: '✨' },
  { text: '"Together we create\na safer world."', emoji: '🤝' },
];

export default function SplashScreen() {
  const router = useRouter();
  const [quoteIndex, setQuoteIndex] = useState(0);

  const logoScale  = useSharedValue(0);
  const logoOpacity = useSharedValue(0);
  const ringScale  = useSharedValue(1);
  const d1 = useSharedValue(0.5);
  const d2 = useSharedValue(0.5);
  const d3 = useSharedValue(0.5);

  useEffect(() => {
    logoScale.value  = withSpring(1, { damping: 12, stiffness: 100 });
    logoOpacity.value = withTiming(1, { duration: 800 });

    ringScale.value = withDelay(600,
      withRepeat(withSequence(
        withTiming(1.12, { duration: 1800, easing: Easing.inOut(Easing.ease) }),
        withTiming(1,    { duration: 1800, easing: Easing.inOut(Easing.ease) })
      ), -1, true)
    );

    const bounce = (val: Animated.SharedValue<number>, delay: number) => {
      val.value = withDelay(delay,
        withRepeat(withSequence(
          withTiming(1,   { duration: 380 }),
          withTiming(0.5, { duration: 380 })
        ), -1, true)
      );
    };
    bounce(d1, 0);
    bounce(d2, 220);
    bounce(d3, 440);

    const quoteTimer = setInterval(() =>
      setQuoteIndex(p => (p + 1) % QUOTES.length), 2000);

    const navTimer = setTimeout(() =>
      router.replace('/(tabs)/home'), 2500); // Shorter duration (2.5s)

    return () => { clearInterval(quoteTimer); clearTimeout(navTimer); };
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));
  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
  }));
  const dot1Style = useAnimatedStyle(() => ({ transform: [{ scale: d1.value }] }));
  const dot2Style = useAnimatedStyle(() => ({ transform: [{ scale: d2.value }] }));
  const dot3Style = useAnimatedStyle(() => ({ transform: [{ scale: d3.value }] }));

  const LOGO_SIZE = W * 0.2; // Much smaller size
  const RING_SIZE = LOGO_SIZE + 32;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" backgroundColor={THEME.bg} />

      {/* ── Header bar ── */}
      <Animated.View entering={FadeInDown.duration(700)} style={styles.headerBar}>
        <Text style={styles.headerBarText}>Sahaaya</Text>
      </Animated.View>

      {/* ── Logo ── */}
      <Animated.View style={[styles.logoWrapper, logoStyle]}>
        <Animated.View style={[{
          position: 'absolute',
          width: RING_SIZE + 20,
          height: RING_SIZE + 20,
          borderRadius: (RING_SIZE + 20) / 2,
          borderWidth: 2,
          borderColor: 'rgba(74,20,140,0.25)',
        }, ringStyle]} />
        <LinearGradient
          colors={['#7B1FA2', '#4A148C']}
          style={{
            width: LOGO_SIZE,
            height: LOGO_SIZE,
            borderRadius: LOGO_SIZE / 2,
            alignItems: 'center',
            justifyContent: 'center',
            elevation: 12,
            shadowColor: THEME.header,
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.4,
            shadowRadius: 14,
          }}
        >
          <Text style={{ fontSize: LOGO_SIZE * 0.45 }}>🌸</Text>
        </LinearGradient>
      </Animated.View>

      {/* ── App name ── */}
      <Animated.View entering={FadeInUp.duration(900).delay(400)} style={styles.titleBlock}>
        <Text style={styles.appName}>SAHAAYA</Text>
        <View style={styles.divRow}>
          <View style={styles.divLine} />
          <Text style={styles.divStar}>✦</Text>
          <View style={styles.divLine} />
        </View>
        <Text style={styles.tagline}>Safety  ·  Strength  ·  Support</Text>
      </Animated.View>

      {/* ── Quote card ── */}
      <View style={styles.quoteArea}>
        <Animated.View
          key={quoteIndex}
          entering={FadeIn.duration(700)}
          exiting={FadeOut.duration(700)}
          style={styles.quoteCard}
        >
          <Text style={styles.quoteEmoji}>{QUOTES[quoteIndex].emoji}</Text>
          <Text style={styles.quoteText}>{QUOTES[quoteIndex].text}</Text>
        </Animated.View>
      </View>

      {/* ── Dots ── */}
      <Animated.View entering={FadeIn.duration(600).delay(800)} style={styles.dotsRow}>
        <Animated.View style={[styles.dot, dot1Style]} />
        <Animated.View style={[styles.dot, dot2Style]} />
        <Animated.View style={[styles.dot, dot3Style]} />
      </Animated.View>

      <Animated.Text entering={FadeIn.duration(600).delay(1000)} style={styles.footer}>
        For every woman, everywhere.
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.bg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: W * 0.08,
  },

  headerBar: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    backgroundColor: THEME.header,
    paddingTop: H * 0.055,
    paddingBottom: 16,
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  headerBarText: {
    fontSize: W * 0.06,
    fontWeight: '800',
    color: THEME.white,
    letterSpacing: 2,
  },

  logoWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: H * 0.1,
    marginBottom: H * 0.04,
  },

  titleBlock: {
    alignItems: 'center',
    marginBottom: H * 0.04,
  },
  appName: {
    fontSize: W * 0.1,
    fontWeight: '900',
    color: THEME.header,
    letterSpacing: W * 0.018,
    includeFontPadding: false,
  },
  divRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
    gap: 8,
  },
  divLine: {
    height: 1.5,
    width: W * 0.14,
    backgroundColor: 'rgba(74,20,140,0.3)',
  },
  divStar: {
    color: THEME.accent,
    fontSize: 10,
  },
  tagline: {
    fontSize: W * 0.033,
    color: THEME.accent,
    fontWeight: '600',
    letterSpacing: 1.5,
    opacity: 0.85,
  },

  quoteArea: {
    width: '100%',
    height: H < 700 ? 110 : 130,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: H * 0.04,
  },
  quoteCard: {
    position: 'absolute',
    width: '100%',
    alignItems: 'center',
    backgroundColor: THEME.white,
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 22,
    borderWidth: 1,
    borderColor: 'rgba(74,20,140,0.15)',
    elevation: 4,
    shadowColor: THEME.header,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  quoteEmoji: { fontSize: 22, marginBottom: 6 },
  quoteText: {
    fontSize: W * 0.038,
    color: THEME.text,
    textAlign: 'center',
    fontWeight: '500',
    lineHeight: W * 0.056,
  },

  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: H * 0.025,
  },
  dot: {
    width: 9, height: 9,
    borderRadius: 5,
    backgroundColor: THEME.header,
  },

  footer: {
    fontSize: W * 0.032,
    color: THEME.accent,
    opacity: 0.7,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
});
