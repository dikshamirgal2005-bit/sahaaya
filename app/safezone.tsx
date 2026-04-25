import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import MapView, { Marker, Circle, PROVIDER_GOOGLE } from 'react-native-maps';

const THEME = {
  bg: '#EDE7F6',
  header: '#4A148C',
  accent: '#7B1FA2',
  text: '#212121',
  white: '#FFFFFF',
  safe: '#43A047',   // Green
  danger: '#E53935', // Red
  border: 'rgba(74,20,140,0.1)',
};

interface Zone {
  id: string;
  type: 'safe' | 'danger';
  latitude: number;
  longitude: number;
  title: string;
  description: string;
}

export default function SafeZoneScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const W = Math.min(width, 600);
  const styles = React.useMemo(() => getStyles(W), [W]);

  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [loading, setLoading] = useState(true);
  const [zones, setZones] = useState<Zone[]>([]);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required to show the safe zone map.');
        setLoading(false);
        return;
      }

      let userLocation = await Location.getCurrentPositionAsync({});
      setLocation(userLocation);
      
      // Mock Data: Generate some safe/danger zones near the user
      const lat = userLocation.coords.latitude;
      const lng = userLocation.coords.longitude;

      setZones([
        {
          id: '1',
          type: 'safe',
          latitude: lat + 0.002,
          longitude: lng + 0.002,
          title: 'Safe Zone: Police Station',
          description: 'Verified safe location with 24/7 security.',
        },
        {
          id: '2',
          type: 'danger',
          latitude: lat - 0.003,
          longitude: lng + 0.001,
          title: 'Caution: Poorly Lit Area',
          description: 'High incident reports in this area after sunset.',
        },
        {
          id: '3',
          type: 'safe',
          latitude: lat + 0.001,
          longitude: lng - 0.003,
          title: 'Safe Zone: Women Shelter',
          description: 'A dedicated safe space for women in distress.',
        },
        {
          id: '4',
          type: 'danger',
          latitude: lat + 0.004,
          longitude: lng - 0.001,
          title: 'Caution: Construction Site',
          description: 'Uninhabited area, avoid walking alone here.',
        },
      ]);

      setLoading(false);
    })();
  }, []);

  if (loading || !location) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={THEME.header} />
        <Text style={styles.loadingText}>Initializing Live Map...</Text>
      </View>
    );
  }

  return (
    <View style={styles.safe}>
      <StatusBar style="light" backgroundColor={THEME.header} />
      
      {/* Header */}
      <View style={[styles.headerBar, { paddingTop: insets.top + 14 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={THEME.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Safe Zones</Text>
        <TouchableOpacity onPress={() => Alert.alert('Legend', 'Green: Safe Zones\nRed: Caution Areas')}>
          <Ionicons name="information-circle-outline" size={24} color={THEME.white} />
        </TouchableOpacity>
      </View>

      <MapView
        style={styles.map}
        initialRegion={{
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.015,
          longitudeDelta: 0.015,
        }}
        showsUserLocation={true}
        showsMyLocationButton={true}
      >
        {zones.map(zone => (
          <React.Fragment key={zone.id}>
            <Marker
              coordinate={{ latitude: zone.latitude, longitude: zone.longitude }}
              title={zone.title}
              description={zone.description}
              pinColor={zone.type === 'safe' ? THEME.safe : THEME.danger}
            />
            <Circle
              center={{ latitude: zone.latitude, longitude: zone.longitude }}
              radius={100}
              fillColor={zone.type === 'safe' ? 'rgba(67, 160, 71, 0.2)' : 'rgba(229, 57, 53, 0.2)'}
              strokeColor={zone.type === 'safe' ? THEME.safe : THEME.danger}
              strokeWidth={1}
            />
          </React.Fragment>
        ))}
      </MapView>

      {/* Legend Overlay */}
      <View style={[styles.legend, { bottom: insets.bottom + 20 }]}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: THEME.safe }]} />
          <Text style={styles.legendText}>Safe Zones</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: THEME.danger }]} />
          <Text style={styles.legendText}>Caution Areas</Text>
        </View>
      </View>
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
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME.white,
  },
  map: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.bg,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: THEME.header,
    fontWeight: '600',
  },
  legend: {
    position: 'absolute',
    left: 20,
    backgroundColor: 'rgba(255,255,255,0.95)',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.text,
  },
});
