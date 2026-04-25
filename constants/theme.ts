/**
 * Sahaaya Design System — Full Theme Tokens
 * Primary Brand: #6A1B9A | Light: #9C4DCC | Extra Light: #EDE7F6
 */

import { Platform } from 'react-native';

// ─── Brand ───────────────────────────────────────────────────────────────────

export const Brand = {
  primary:    '#6A1B9A',
  light:      '#9C4DCC',
  extraLight: '#EDE7F6',
};

// ─── Light Mode ──────────────────────────────────────────────────────────────

const light = {
  // Backgrounds
  bg:        '#F5F3FA',
  card:      '#FFFFFF',
  header:    '#6A1B9A',
  // Text
  textPrimary:   '#1F1F1F',
  textSecondary: '#6B6B6B',
  textOnPurple:  '#FFFFFF',
  // SOS
  sos:      '#E53935',
  sosPress: '#C62828',
  sosGlow:  'rgba(229,57,53,0.25)',
  // Icons (Quick Actions)
  iconPurple: '#7B1FA2',
  iconBlue:   '#1976D2',
  iconGreen:  '#2E7D32',
  iconOrange: '#EF6C00',
  // Backgrounds for icon circles
  bgPurple: '#F3E5F5',
  bgBlue:   '#E3F2FD',
  bgGreen:  '#E8F5E9',
  bgOrange: '#FFF3E0',
  bgRed:    '#FFEBEE',
  bgTeal:   '#E0F2F1',
  // Misc
  border:   'rgba(106,27,154,0.12)',
  divider:  'rgba(106,27,154,0.15)',
  tabBar:   '#FFFFFF',
  tint:     '#6A1B9A',
  tabIconDefault:  '#9E9E9E',
  tabIconSelected: '#6A1B9A',
  // Compat
  text:       '#1F1F1F',
  background: '#F5F3FA',
  icon:       '#6B6B6B',
};

// ─── Dark Mode ───────────────────────────────────────────────────────────────

const dark = {
  // Backgrounds
  bg:        '#121212',
  card:      '#1E1E1E',
  header:    '#4A148C',
  // Text
  textPrimary:   '#FFFFFF',
  textSecondary: '#B0B0B0',
  textOnPurple:  '#FFFFFF',
  // SOS
  sos:      '#FF5252',
  sosPress: '#E53935',
  sosGlow:  'rgba(255,82,82,0.3)',
  // Icons (slightly brighter for dark bg)
  iconPurple: '#BB86FC',
  iconBlue:   '#64B5F6',
  iconGreen:  '#81C784',
  iconOrange: '#FFB74D',
  // Backgrounds for icon circles
  bgPurple: 'rgba(187,134,252,0.15)',
  bgBlue:   'rgba(100,181,246,0.15)',
  bgGreen:  'rgba(129,199,132,0.15)',
  bgOrange: 'rgba(255,183,77,0.15)',
  bgRed:    'rgba(255,82,82,0.15)',
  bgTeal:   'rgba(100,255,218,0.12)',
  // Misc
  border:   'rgba(187,134,252,0.15)',
  divider:  'rgba(187,134,252,0.2)',
  tabBar:   '#1E1E1E',
  tint:     '#BB86FC',
  tabIconDefault:  '#B0B0B0',
  tabIconSelected: '#BB86FC',
  // Compat
  text:       '#FFFFFF',
  background: '#121212',
  icon:       '#B0B0B0',
};

export const Colors = { light, dark };

export type AppTheme = typeof light;

// ─── Fonts ───────────────────────────────────────────────────────────────────

export const Fonts = Platform.select({
  ios: {
    sans:    'system-ui',
    serif:   'ui-serif',
    rounded: 'ui-rounded',
    mono:    'ui-monospace',
  },
  default: {
    sans:    'normal',
    serif:   'serif',
    rounded: 'normal',
    mono:    'monospace',
  },
  web: {
    sans:    "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif:   "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono:    "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
