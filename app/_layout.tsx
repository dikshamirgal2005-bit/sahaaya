import { DefaultTheme, DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import '@/constants/i18n';
import 'react-native-reanimated';
import { useColorScheme } from 'react-native';
import { Colors } from '@/constants/theme';
import { BatteryProvider, useBatteryOptimization } from '@/hooks/BatteryContext';

// Extend React Navigation's default themes with Sahaaya brand colors
const SahaayaLight = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary:    Colors.light.tint,
    background: Colors.light.bg,
    card:       Colors.light.tabBar,
    text:       Colors.light.textPrimary,
    border:     Colors.light.border,
  },
};

const SahaayaDark = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary:    Colors.dark.tint,
    background: Colors.dark.bg,
    card:       Colors.dark.tabBar,
    text:       Colors.dark.textPrimary,
    border:     Colors.dark.border,
  },
};

function RootLayoutContent() {
  const colorScheme = useColorScheme();
  const { isBatterySaverEnabled } = useBatteryOptimization();
  
  // Force dark mode if battery saver is enabled
  const isDark = isBatterySaverEnabled || colorScheme === 'dark';

  return (
    <ThemeProvider value={isDark ? SahaayaDark : SahaayaLight}>
      <Stack>
        <Stack.Screen name="index"  options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="profile" options={{ headerShown: false }} />
        <Stack.Screen name="contacts" options={{ headerShown: false }} />
        <Stack.Screen name="resources" options={{ headerShown: false }} />
        <Stack.Screen name="safezone" options={{ headerShown: false }} />
        <Stack.Screen name="vault" options={{ headerShown: false }} />
        <Stack.Screen name="stealth_record" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="modal"  options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <BatteryProvider>
      <RootLayoutContent />
    </BatteryProvider>
  );
}

