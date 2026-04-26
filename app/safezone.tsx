import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { WebView } from 'react-native-webview';

const THEME = {
  bg: '#EDE7F6',
  header: '#4A148C',
  accent: '#7B1FA2',
  text: '#212121',
  white: '#FFFFFF',
  safe: '#43A047',   // Green
  danger: '#E53935', // Red
};

export default function SafeZoneScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [loading, setLoading] = useState(true);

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
      setLoading(false);
    })();
  }, []);

  if (loading || !location) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={THEME.header} />
        <Text style={styles.loadingText}>Initializing Safe Map...</Text>
      </View>
    );
  }

  // Leaflet HTML/JS Template
  const mapHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <style>
        body { margin: 0; padding: 0; }
        #map { height: 100vh; width: 100vw; }
        
        .user-location-dot {
          width: 16px;
          height: 16px;
          background-color: #2196F3;
          border: 3px solid #fff;
          border-radius: 50%;
          box-shadow: 0 0 10px rgba(0,0,0,0.3);
        }
        .user-location-dot::after {
          content: '';
          position: absolute;
          top: -3px; left: -3px;
          width: 16px; height: 16px;
          border-radius: 50%;
          border: 3px solid #2196F3;
          animation: pulse 2s infinite;
        }
        @keyframes pulse {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(3); opacity: 0; }
        }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        const map = L.map('map').setView([${location.coords.latitude}, ${location.coords.longitude}], 15);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap'
        }).addTo(map);

        // Professional Blue Pulsing Dot for User Location
        const userIcon = L.divIcon({
          className: 'user-location-icon',
          html: '<div class="user-location-dot"></div>',
          iconSize: [22, 22],
          iconAnchor: [11, 11]
        });
        L.marker([${location.coords.latitude}, ${location.coords.longitude}], { icon: userIcon }).addTo(map);


        // Safe Zones (Green Circles)
        L.circle([${location.coords.latitude + 0.002}, ${location.coords.longitude + 0.002}], {
          color: '#43A047',
          fillColor: '#43A047',
          fillOpacity: 0.2,
          radius: 200
        }).addTo(map).bindPopup('Safe Zone: Police Station & Security');

        L.circle([${location.coords.latitude - 0.001}, ${location.coords.longitude - 0.003}], {
          color: '#43A047',
          fillColor: '#43A047',
          fillOpacity: 0.2,
          radius: 150
        }).addTo(map).bindPopup('Safe Zone: Hospital & Emergency Center');

        // Danger Zones (Red Circles)
        L.circle([${location.coords.latitude - 0.003}, ${location.coords.longitude + 0.001}], {
          color: '#E53935',
          fillColor: '#E53935',
          fillOpacity: 0.2,
          radius: 200
        }).addTo(map).bindPopup('Caution: High Incident Area');

        L.circle([${location.coords.latitude + 0.004}, ${location.coords.longitude - 0.001}], {
          color: '#E53935',
          fillColor: '#E53935',
          fillOpacity: 0.2,
          radius: 250
        }).addTo(map).bindPopup('Caution: Poorly Lit Zone');

        // Static Markers for Police/Hospitals
        const markers = [
          { lat: ${location.coords.latitude + 0.002}, lng: ${location.coords.longitude + 0.002}, title: 'Police Station' },
          { lat: ${location.coords.latitude - 0.001}, lng: ${location.coords.longitude - 0.003}, title: 'City Hospital' }
        ];

        markers.forEach(m => {
          L.marker([m.lat, m.lng]).addTo(map).bindPopup(m.title);
        });
      </script>
    </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      <StatusBar style="light" backgroundColor={THEME.header} />
      
      {/* Header */}
      <View style={[styles.headerBar, { paddingTop: insets.top + 14 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={THEME.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Safe Zones</Text>
        <View style={{ width: 24 }} />
      </View>

      <WebView 
        source={{ html: mapHtml }} 
        style={styles.map}
        javaScriptEnabled={true}
        domStorageEnabled={true}
      />

      {/* Legend */}
      <View style={[styles.legend, { bottom: insets.bottom + 20 }]}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: THEME.safe }]} />
          <Text style={styles.legendText}>Safe Zones (Police/Hospitals)</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: THEME.danger }]} />
          <Text style={styles.legendText}>Danger Zones (Caution Areas)</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.bg,
  },
  headerBar: {
    backgroundColor: THEME.header,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    elevation: 8,
  },
  backBtn: { padding: 4 },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME.white,
  },
  map: { flex: 1 },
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
    backgroundColor: 'rgba(255,255,255,0.9)',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.text,
  },
});
