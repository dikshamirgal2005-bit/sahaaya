import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Linking,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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

const HELPLINES = [
  { name: "Women's Helpline", number: '1091', color: '#C2185B', desc: 'Centralized helpline for women in distress.' },
  { name: 'Police',           number: '100',  color: '#1565C0', desc: 'Emergency police assistance.' },
  { name: 'Emergency',        number: '112',  color: '#D32F2F', desc: 'All-in-one emergency response number.' },
  { name: 'Childline',        number: '1098', color: '#7B1FA2', desc: '24-hour emergency phone service for children.' },
  { name: 'Ambulance',        number: '102',  color: '#2E7D32', desc: 'Medical emergency services.' },
  { name: 'Fire Station',     number: '101',  color: '#E65100', desc: 'Fire and rescue services.' },
];

export default function HelplinesScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const W = Math.min(width, 600);
  const styles = React.useMemo(() => getStyles(W), [W]);

  const callNumber = (num: string) => {
    Linking.openURL(`tel:${num}`);
  };

  return (
    <View style={styles.safe}>
      <StatusBar style="light" backgroundColor={THEME.header} />
      
      {/* Header */}
      <View style={[styles.headerBar, { paddingTop: insets.top + 14 }]}>
        <Text style={styles.headerTitle}>Emergency Helplines</Text>
      </View>

      <ScrollView 
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(500).delay(50)}>
          <View style={styles.infoBox}>
            <Ionicons name="information-circle" size={24} color={THEME.accent} />
            <Text style={styles.infoText}>
              Tap on any card to instantly dial the official helpline number.
            </Text>
          </View>
        </Animated.View>

        {HELPLINES.map((h, i) => (
          <Animated.View 
            key={i} 
            entering={FadeInDown.duration(500).delay(100 + i * 100)}
          >
            <TouchableOpacity 
              style={styles.card} 
              activeOpacity={0.8}
              onPress={() => callNumber(h.number)}
            >
              <View style={[styles.iconBox, { backgroundColor: h.color + '15' }]}>
                <Ionicons name="call" size={24} color={h.color} />
              </View>
              <View style={styles.cardBody}>
                <Text style={styles.cardName}>{h.name}</Text>
                <Text style={styles.cardDesc}>{h.desc}</Text>
                <Text style={[styles.cardNum, { color: h.color }]}>{h.number}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#CCC" />
            </TouchableOpacity>
          </Animated.View>
        ))}

        <View style={{ height: 40 }} />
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
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingBottom: 18,
    elevation: 8,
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
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3E5F5',
    padding: 16,
    borderRadius: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(123, 31, 162, 0.1)',
  },
  infoText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 13,
    color: THEME.accent,
    fontWeight: '600',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.card,
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: THEME.border,
    elevation: 2,
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 18,
  },
  cardBody: {
    flex: 1,
  },
  cardName: {
    fontSize: 16,
    fontWeight: '800',
    color: THEME.text,
    marginBottom: 2,
  },
  cardDesc: {
    fontSize: 12,
    color: THEME.subtext,
    marginBottom: 4,
  },
  cardNum: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1,
  },
});
