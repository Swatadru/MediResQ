import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator, Dimensions, ScrollView, Platform } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';

const { width, height } = Dimensions.get('window');

const AMBULANCE_TYPES = [
  { id: 'BLS', name: 'Basic Life Support (BLS)', image: require('../assets/ambulances/bls.jpg'), desc: 'For stable patients requiring basic monitoring', basePrice: 500, perKmRate: 20 },
  { id: 'ICU', name: 'Advanced Life Support (ICU)', image: require('../assets/ambulances/icu.jpg'), desc: 'Fully equipped for critical emergencies', basePrice: 1000, perKmRate: 40 },
  { id: 'Neonatal', name: 'Neonatal Ambulance', image: require('../assets/ambulances/neonatal.jpg'), desc: 'Specialized for newborn transport', basePrice: 1200, perKmRate: 50 },
  { id: 'Dead Body', name: 'Dead Body Transport', image: require('../assets/ambulances/hearse.jpg'), desc: 'Respectful and compliant transportation', basePrice: 800, perKmRate: 30 }
];

export default function AmbulanceSelectionModal() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const hospital = route.params?.hospital;
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);

  const [userLocation, setUserLocation] = useState<any>(null);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [routeCoordinates, setRouteCoordinates] = useState<{latitude: number, longitude: number}[]>([]);

  useEffect(() => {
    (async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setLoading(false);
          return;
        }

        let location = await Location.getCurrentPositionAsync({});
        setUserLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
      } catch (error) {
        console.warn(error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (userLocation && hospital && hospital.latitude && hospital.longitude) {
      // Fetch real road route using OSRM
      const fetchRoute = async () => {
        try {
          const url = `http://router.project-osrm.org/route/v1/driving/${userLocation.longitude},${userLocation.latitude};${hospital.longitude},${hospital.latitude}?geometries=geojson`;
          const response = await fetch(url);
          const data = await response.json();
          if (data.routes && data.routes.length > 0) {
            const coords = data.routes[0].geometry.coordinates.map((coord: any[]) => ({
              latitude: coord[1],
              longitude: coord[0]
            }));
            setRouteCoordinates(coords);
          }
        } catch (err) {
          console.warn("Failed to fetch route", err);
          // Fallback to straight line
          setRouteCoordinates([
            { latitude: userLocation.latitude, longitude: userLocation.longitude },
            { latitude: hospital.latitude, longitude: hospital.longitude }
          ]);
        }
      };

      fetchRoute();

      // Small timeout to ensure map is fully rendered before fitting
      setTimeout(() => {
        mapRef.current?.fitToCoordinates(
          [
            { latitude: userLocation.latitude, longitude: userLocation.longitude },
            { latitude: hospital.latitude, longitude: hospital.longitude }
          ],
          {
            edgePadding: { top: 100, right: 50, bottom: height * 0.45, left: 50 },
            animated: true,
          }
        );
      }, 500);
    }
  }, [userLocation, hospital]);

  const handleConfirm = () => {
    if (selectedType) {
      // Replace instead of navigate to dismiss the selection map
      navigation.replace('DriverProfileModal', { ambulanceType: selectedType, hospital });
    }
  };

  const calculatePrice = (type: any) => {
    if (hospital && hospital.distance) {
      const distance = parseFloat(hospital.distance);
      const total = type.basePrice + Math.round(distance * type.perKmRate);
      return `₹${total}`;
    }
    return `₹${type.basePrice} + ₹${type.perKmRate}/km`;
  };
  return (
    <View style={styles.container}>
      {/* Map View */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        mapPadding={{ top: 0, right: 0, bottom: height * 0.48, left: 0 }}
        initialRegion={{
          latitude: hospital?.latitude || 22.5726,
          longitude: hospital?.longitude || 88.3639,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        }}
        showsUserLocation={true}
        showsMyLocationButton={false}
      >
        {/* User Marker (if showsUserLocation is not enough or custom is needed) */}
        {userLocation && (
          <Marker coordinate={userLocation} title="Pickup Location">
            <View style={styles.pickupMarker}>
              <View style={styles.pickupMarkerDot} />
            </View>
          </Marker>
        )}

        {/* Hospital Marker */}
        {hospital && hospital.latitude && hospital.longitude && (
          <Marker 
            coordinate={{ latitude: hospital.latitude, longitude: hospital.longitude }}
            title={hospital.name}
          >
            <View style={styles.dropoffMarker}>
              <Ionicons name="medical" size={14} color="#FFF" />
            </View>
          </Marker>
        )}

        {/* Route Polyline */}
        {routeCoordinates.length > 0 && (
          <Polyline
            coordinates={routeCoordinates}
            strokeColor={colors.primary}
            strokeWidth={3}
            lineDashPattern={[2, 4]} // Small dotted line
          />
        )}
      </MapView>

      {/* Back Button */}
      <TouchableOpacity 
        style={[styles.backButton, { top: Math.max(insets.top, 20) }]} 
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back" size={24} color={colors.text} />
      </TouchableOpacity>

      {/* Loading Overlay */}
      {loading && !userLocation && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Locating you...</Text>
        </View>
      )}

      {/* Bottom Sheet Overlay */}
      <View style={styles.bottomSheet}>
        <View style={styles.dragHandle} />
        <Text style={styles.sheetTitle}>Choose a ride</Text>
        
        <ScrollView style={styles.rideList} showsVerticalScrollIndicator={false}>
          {AMBULANCE_TYPES.map(type => {
            const isSelected = selectedType === type.id;
            return (
              <TouchableOpacity 
                key={type.id} 
                style={[styles.typeCard, isSelected && styles.typeCardSelected]}
                onPress={() => setSelectedType(type.id)}
                activeOpacity={0.7}
              >
                <View style={styles.imageContainer}>
                  <Image source={type.image} style={styles.ambulanceImage} resizeMode="cover" />
                </View>
                <View style={styles.typeInfo}>
                  <Text style={[styles.typeName, isSelected && { color: colors.primary }]}>{type.name}</Text>
                  <Text style={styles.typeDesc} numberOfLines={1}>{type.desc}</Text>
                </View>
                <View style={styles.priceContainer}>
                  <Text style={styles.priceText}>{calculatePrice(type)}</Text>
                  <Text style={styles.etaText}>2 mins</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.confirmContainer}>
          <TouchableOpacity 
            style={[styles.confirmButton, !selectedType && styles.confirmButtonDisabled]}
            disabled={!selectedType}
            onPress={handleConfirm}
          >
            <Text style={styles.confirmButtonText}>
              {selectedType ? 'Confirm Ambulance' : 'Select an Ambulance'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  pickupMarker: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 122, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickupMarkerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#007AFF',
    borderWidth: 1,
    borderColor: '#FFF',
  },
  dropoffMarker: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  backButton: {
    position: 'absolute',
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  loadingText: {
    marginTop: 10,
    color: colors.text,
    fontWeight: '600',
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 20,
    height: height * 0.48, // Covers roughly bottom half
  },
  dragHandle: {
    width: 40,
    height: 5,
    backgroundColor: colors.border,
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: 12,
  },
  rideList: {
    flex: 1,
  },
  typeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  typeCardSelected: {
    backgroundColor: 'rgba(52, 199, 89, 0.05)',
    borderColor: colors.primary,
  },
  imageContainer: {
    width: 65,
    height: 50,
    marginRight: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ambulanceImage: {
    width: '100%',
    height: '100%',
  },
  typeInfo: {
    flex: 1,
  },
  typeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  typeDesc: {
    fontSize: 12,
    color: colors.textMuted,
  },
  priceContainer: {
    alignItems: 'flex-end',
    marginLeft: 10,
  },
  priceText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  etaText: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  confirmContainer: {
    padding: 20,
    paddingBottom: 30, // Extra padding for safety area
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  confirmButton: {
    backgroundColor: colors.text, // Often black in Uber
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 12,
  },
  confirmButtonDisabled: {
    backgroundColor: colors.border,
  },
  confirmButtonText: {
    fontSize: 18,
    color: colors.surface,
    fontWeight: 'bold',
  },
});
