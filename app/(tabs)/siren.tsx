import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Vibration,
  Platform,
  StatusBar as RNStatusBar,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';


const SIREN_VIBRATION = [0, 1000];
const SIREN_ASSET = require('../../assets/sounds/dragon-studio-police-siren-397963.mp3');

export default function SirenScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'android'
    ? (RNStatusBar.currentHeight ?? 0)
    : insets.top;

  const [active, setActive] = useState(false);
  const soundRef = useRef<Audio.Sound | null>(null);

  const { width } = useWindowDimensions();
  const W = Math.min(width, 500); // Constrain max width for web/tablet
  const styles = React.useMemo(() => getStyles(W), [W]);

  // Ring animation values
  const ring1Scale   = useSharedValue(0.7);
  const ring1Opacity = useSharedValue(0.9);
  const ring2Scale   = useSharedValue(0.7);
  const ring2Opacity = useSharedValue(0.9);
  const ring3Scale   = useSharedValue(0.7);
  const ring3Opacity = useSharedValue(0.9);
  const btnScale     = useSharedValue(1);

  const RING_BASE = W * 0.36;

  // ── Ring animations ──────────────────────────────────────────────────────

  const startRings = useCallback(() => {
    const animRing = (
      scale: Animated.SharedValue<number>,
      opacity: Animated.SharedValue<number>,
      delay: number
    ) => {
      scale.value = withDelay(delay, withRepeat(
        withSequence(
          withTiming(1, { duration: 1200, easing: Easing.out(Easing.ease) }),
          withTiming(0.7, { duration: 0 })
        ), -1, false
      ));
      opacity.value = withDelay(delay, withRepeat(
        withSequence(
          withTiming(0, { duration: 1200, easing: Easing.out(Easing.ease) }),
          withTiming(0.9, { duration: 0 })
        ), -1, false
      ));
    };
    animRing(ring1Scale, ring1Opacity, 0);
    animRing(ring2Scale, ring2Opacity, 400);
    animRing(ring3Scale, ring3Opacity, 800);
    btnScale.value = withRepeat(
      withSequence(
        withTiming(1.07, { duration: 500 }),
        withTiming(1,    { duration: 500 })
      ), -1, true
    );
  }, []);

  const stopRings = useCallback(() => {
    [ring1Scale, ring2Scale, ring3Scale].forEach(v => { cancelAnimation(v); v.value = 0.7; });
    [ring1Opacity, ring2Opacity, ring3Opacity].forEach(v => { cancelAnimation(v); v.value = 0; });
    cancelAnimation(btnScale); btnScale.value = 1;
  }, []);

  // ── Audio ────────────────────────────────────────────────────────────────

  const loadSound = async () => {
    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
      });
      const { sound } = await Audio.Sound.createAsync(
        SIREN_ASSET,
        { shouldPlay: true, isLooping: true, volume: 1.0 }
      );
      soundRef.current = sound;
    } catch (e) {
      console.log('Siren audio not available — vibration only');
    }
  };

  const stopSound = async () => {
    if (soundRef.current) {
      try {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
      } catch (_) {}
      soundRef.current = null;
    }
  };

  // ── Activate / Deactivate ────────────────────────────────────────────────

  const activate = async () => {
    if (active) return;
    setActive(true);
    Vibration.vibrate(SIREN_VIBRATION, true);
    startRings();
    await loadSound();
  };

  const deactivate = async () => {
    if (!active) return;
    setActive(false);
    Vibration.cancel();
    stopRings();
    await stopSound();
  };

  useEffect(() => {
    return () => {
      Vibration.cancel();
      stopSound();
    };
  }, []);

  // ── Animated styles ──────────────────────────────────────────────────────

  const r1Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring1Scale.value }], opacity: ring1Opacity.value,
  }));
  const r2Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring2Scale.value }], opacity: ring2Opacity.value,
  }));
  const r3Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring3Scale.value }], opacity: ring3Opacity.value,
  }));
  const bStyle = useAnimatedStyle(() => ({
    transform: [{ scale: btnScale.value }],
  }));

  const activeColor = '#D32F2F';
  const bgTint = active ? 'rgba(211,47,47,0.1)' : '#F5F3FA';

  return (
    <View style={[styles.safe, { backgroundColor: bgTint }]}>
      <StatusBar style="light" />

      {/* ── Header ── */}
      <LinearGradient
        colors={active ? ['#B71C1C', '#D32F2F'] : ['#6A1B9A', '#4A148C']}
        style={[styles.header, { paddingTop: topPad + 14 }]}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
      >
        <Ionicons name="alert-circle" size={24} color="#fff" />
        <Text style={styles.headerTitle}>{t('siren.title')}</Text>
        <View style={{ width: 24 }} />
      </LinearGradient>

      {/* ── Body ── */}
      <View style={styles.body}>
        {/* Status text */}
        <Text style={[styles.status, { color: active ? activeColor : '#9E9E9E' }]}>
          {active ? t('siren.active') : t('siren.standby')}
        </Text>

        {/* Rings + Button */}
        <View style={styles.ringWrap}>
          <Animated.View style={[styles.ring, r3Style, {
            width: RING_BASE * 2.7, height: RING_BASE * 2.7,
            borderRadius: RING_BASE * 1.35,
            borderColor: (active ? activeColor : '#9E9E9E') + '35',
          }]} />
          <Animated.View style={[styles.ring, r2Style, {
            width: RING_BASE * 2.2, height: RING_BASE * 2.2,
            borderRadius: RING_BASE * 1.1,
            borderColor: (active ? activeColor : '#9E9E9E') + '55',
          }]} />
          <Animated.View style={[styles.ring, r1Style, {
            width: RING_BASE * 1.75, height: RING_BASE * 1.75,
            borderRadius: RING_BASE * 0.875,
            borderColor: (active ? activeColor : '#9E9E9E') + '80',
          }]} />

          <Animated.View style={bStyle}>
            <TouchableOpacity
              onPress={activate}
              disabled={active}
              activeOpacity={0.82}
              style={[styles.btnWrap, { shadowColor: active ? '#9E9E9E' : '#D32F2F' }]}
            >
              <LinearGradient
                colors={active ? ['#9E9E9E', '#757575'] : ['#EF5350', '#B71C1C']}
                style={[styles.btn, { width: RING_BASE, height: RING_BASE, borderRadius: RING_BASE / 2 }]}
              >
                <Ionicons
                  name="volume-high"
                  size={RING_BASE * 0.3}
                  color="#fff"
                />
                <Text style={styles.btnText}>{t('siren.start')}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>

        {/* Action Controls */}
        <View style={{ flexDirection: 'row', gap: 20, marginTop: 10 }}>
          <TouchableOpacity
            onPress={deactivate}
            disabled={!active}
            style={{
              paddingVertical: 14,
              paddingHorizontal: 32,
              backgroundColor: active ? '#D32F2F' : '#E0E0E0',
              borderRadius: 30,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              elevation: active ? 4 : 0,
            }}
          >
            <Ionicons name="stop-circle" size={24} color={active ? '#fff' : '#9E9E9E'} />
            <Text style={{
              color: active ? '#fff' : '#9E9E9E',
              fontSize: 18,
              fontWeight: 'bold',
              letterSpacing: 1
            }}>{t('siren.stop')}</Text>
          </TouchableOpacity>
        </View>

        {/* Feature chips */}
        <View style={styles.chips}>
          <Chip icon="volume-high-outline"     label={t('siren.loudAudio')}  active={active} color="#D32F2F" styles={styles} />
          <Chip icon="phone-portrait-outline"  label={t('siren.vibration')}   active={active} color="#1565C0" styles={styles} />
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimer}>
          <Ionicons name="information-circle-outline" size={16} color="#7B1FA2" />
          <Text style={styles.disclaimerText}>
            {t('siren.disclaimer')}
          </Text>
        </View>
      </View>
    </View>
  );
}

function Chip({ icon, label, active, color, styles }: { icon: string; label: string; active: boolean; color: string; styles: any }) {
  return (
    <View style={[
      styles.chip,
      active && { borderColor: color, backgroundColor: color + '14' },
    ]}>
      <Ionicons name={icon as any} size={16} color={active ? color : '#BDBDBD'} />
      <Text style={[styles.chipText, { color: active ? color : '#BDBDBD' }]}>{label}</Text>
    </View>
  );
}

const getStyles = (W: number) => StyleSheet.create({
  safe: { flex: 1, alignSelf: 'center', width: '100%', maxWidth: 600 },

  header: {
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
  headerTitle: {
    fontSize: W * 0.052,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 1,
  },

  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-evenly',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },

  status: {
    fontSize: W * 0.042,
    fontWeight: '800',
    letterSpacing: 2,
  },

  ringWrap: {
    width: W * 0.82,
    height: W * 0.82,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderWidth: 3,
  },
  btnWrap: {
    borderRadius: 999,
    elevation: 18,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.55,
    shadowRadius: 20,
  },
  btn: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  btnText: {
    color: '#fff',
    fontSize: W * 0.048,
    fontWeight: '900',
    letterSpacing: 3,
    includeFontPadding: false,
  },

  chips: {
    flexDirection: 'row',
    gap: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    backgroundColor: '#FAFAFA',
  },
  chipText: {
    fontSize: W * 0.028,
    fontWeight: '600',
  },

  disclaimer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#F3E5F5',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(106,27,154,0.15)',
    width: '100%',
  },
  disclaimerText: {
    flex: 1,
    fontSize: W * 0.03,
    color: '#4A148C',
    lineHeight: 18,
    fontWeight: '500',
  },
});
