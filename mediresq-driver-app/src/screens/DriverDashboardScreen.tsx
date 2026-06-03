import React, { useContext, useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Animated, Easing, Dimensions, ScrollView, Linking, Platform, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, PROVIDER_GOOGLE, Polyline } from 'react-native-maps';
import MapViewDirections from "react-native-maps-directions";
import * as Location from 'expo-location';
import { io, Socket } from 'socket.io-client';

import { DriverContext } from '../context/DriverContext';
import { ThemeContext, ThemeColors } from '../context/ThemeContext';
import { API_BASE_URL, acceptRide, updateRideStatus } from '../services/api';
import SwipeButton from '../components/SwipeButton';

const AmbulanceIcon = require('../../assets/map_ambulance_icon.png');
const HospitalIcon = require('../../assets/map_hospital_icon.png');
const PatientIcon = require('../../assets/map_patient_icon.png');

const { width, height } = Dimensions.get('window');

// Mock Data for UI
const DAILY_STATS = {
  rides: 4,
  earnings: '₹2,450',
  acceptance: '92%'
};

export default function DriverDashboardScreen({ navigation }: any) {
  const { driver, logout } = useContext(DriverContext);
  const { isDarkMode, colors } = useContext(ThemeContext);
  const styles = useStyles(colors, isDarkMode);
  
  const [socket, setSocket] = useState<Socket | null>(null);
  
  // States
  const [isOnline, setIsOnline] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lng: number, heading?: number} | null>(null);
  const mapRef = useRef<MapView>(null);
  
  // Real App States
  const [incomingRequest, setIncomingRequest] = useState<any>(null);
  const [activeRide, setActiveRide] = useState<any>(null);
  const [rideStage, setRideStage] = useState<'EN_ROUTE_PATIENT' | 'EN_ROUTE_HOSPITAL' | null>(null);

  // Debug State Overrides
  const [debugState, setDebugState] = useState<'NONE' | 'STATE_A' | 'STATE_B' | 'STATE_C'>('NONE');
  
  const [locationWatcher, setLocationWatcher] = useState<Location.LocationSubscription | null>(null);
  const [routeCoordinates, setRouteCoordinates] = useState<any[]>([]);
  const [googleMapsFailed, setGoogleMapsFailed] = useState(false);
  const currentLocationRef = useRef<any>(null);

  const fetchOSRMRoute = async (origin: any, destination: any) => {
    try {
      setRouteCoordinates([]);
      const url = `https://router.project-osrm.org/route/v1/driving/${origin.lng || origin.longitude},${origin.lat || origin.latitude};${destination.lng || destination.longitude},${destination.lat || destination.latitude}?overview=full&geometries=geojson`;
      const response = await fetch(url, {
        headers: { 'User-Agent': 'MediResQ/1.0 (contact@mediresq.com)' }
      });
      const data = await response.json();
      if (data.routes && data.routes.length > 0) {
        const coords = data.routes[0].geometry.coordinates.map((point: any) => ({
          latitude: point[1],
          longitude: point[0]
        }));
        
        const destLat = destination.lat || destination.latitude;
        const destLng = destination.lng || destination.longitude;
        if (destLat && destLng) {
           coords.push({ latitude: destLat, longitude: destLng });
        }
        
        setRouteCoordinates(coords);
        
        setTimeout(() => {
          mapRef.current?.fitToCoordinates(coords, {
            edgePadding: { top: 100, right: 50, bottom: 350, left: 50 },
            animated: true,
          });
        }, 500);
      }
    } catch (e) {
      console.warn("Failed to fetch OSRM route fallback:", e);
    }
  };
  const isOnlineRef = useRef(isOnline);
  const activeRideRef = useRef(activeRide);

  useEffect(() => {
    currentLocationRef.current = currentLocation;
  }, [currentLocation]);

  useEffect(() => {
    isOnlineRef.current = isOnline;
  }, [isOnline]);

  useEffect(() => {
    activeRideRef.current = activeRide;
  }, [activeRide]);

  // Animations
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const toggleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Initial Location
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        setCurrentLocation({ lat: loc.coords.latitude, lng: loc.coords.longitude, heading: loc.coords.heading || 0 });
      }
    })();
  }, []);

  useEffect(() => {
    // Animate custom toggle
    const toggle = Animated.timing(toggleAnim, {
      toValue: isOnline ? 1 : 0,
      duration: 250,
      useNativeDriver: false,
    });
    toggle.start();

    let loop: Animated.CompositeAnimation | null = null;
    if (isOnline) {
      loop = Animated.loop(
        Animated.timing(pulseAnim, { toValue: 1, duration: 2000, easing: Easing.out(Easing.ease), useNativeDriver: true })
      );
      loop.start();
    } else {
      pulseAnim.setValue(0);
    }

    return () => {
      toggle.stop();
      if (loop) loop.stop();
      pulseAnim.stopAnimation();
    };
  }, [isOnline]);

  useEffect(() => {
    const socketUrl = API_BASE_URL.replace('/api/v1', '');
    const newSocket = io(socketUrl);
    setSocket(newSocket);

    if (driver) {
      newSocket.on('connect', () => {
        newSocket.emit('register', { type: 'driver', id: driver.id });
      });
      // Emit immediately if already connected
      if (newSocket.connected) {
        newSocket.emit('register', { type: 'driver', id: driver.id });
      }
    }

    newSocket.on('new_emergency_request', (data) => {
      if (!activeRideRef.current && isOnlineRef.current) {
        setIncomingRequest(data);
      }
    });

    newSocket.on('destination_updated', (data) => {
        if (activeRideRef.current && activeRideRef.current.booking_id == data.booking_id) {
          Alert.alert("Destination Changed", "The user has updated the hospital destination.");
          setGoogleMapsFailed(false);
          setActiveRide((prev: any) => {
            if (!prev) return prev;
            return {
              ...prev, 
              destination_hospital_id: data.new_hospital.id,
              hospital_lat: data.new_hospital.latitude || data.new_hospital.location_lat,
              hospital_lng: data.new_hospital.longitude || data.new_hospital.location_lon
            };
          });
        }
    });

    return () => {
      if (locationWatcher) locationWatcher.remove();
      newSocket.disconnect();
    };
  }, [driver]); // Only reconnect if the driver identity changes

  const handleToggleOnline = () => {
    const newVal = !isOnline;
    setIsOnline(newVal);
    if(newVal && debugState === 'NONE') setDebugState('STATE_A');
    if(!newVal) setDebugState('NONE');
  };

  const handleAcceptSwipe = async () => {
    if (debugState === 'STATE_B') {
      setDebugState('STATE_C');
      setRideStage('EN_ROUTE_PATIENT');
      setActiveRide({
        ...incomingRequest,
        booking_id: incomingRequest.booking_id,
        user_id: incomingRequest.user_id,
        user_name: incomingRequest.user_name,
        pickup_lat: incomingRequest.pickup_lat,
        pickup_lng: incomingRequest.pickup_lng,
        destination_hospital_id: incomingRequest.destination_hospital_id,
        hospital_lat: incomingRequest.hospital_lat,
        hospital_lng: incomingRequest.hospital_lng
      });
      return;
    }

    if (!incomingRequest) return;
    try {
      await acceptRide(incomingRequest.booking_id);
      setGoogleMapsFailed(false);
      setRouteCoordinates([]);
      setActiveRide(incomingRequest);
      setRideStage('EN_ROUTE_PATIENT');
      setIncomingRequest(null);
      startLocationTracking(incomingRequest);
    } catch (e: any) {
      Alert.alert("Failed", e.message || "Could not accept ride.");
    }
  };

  const startLocationTracking = async (rideInfo: any) => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;

    const watcher = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, timeInterval: 2000, distanceInterval: 10 },
      (location) => {
        setCurrentLocation({ lat: location.coords.latitude, lng: location.coords.longitude, heading: location.coords.heading || 0 });
        if (socket) {
          socket.emit('driver_location_update', {
            booking_id: rideInfo.booking_id,
            user_id: rideInfo.user_id,
            lat: location.coords.latitude,
            lng: location.coords.longitude,
          });
        }
      }
    );
    setLocationWatcher(watcher);
  };



  const handlePatientPickedUp = async () => {
    if (activeRide) {
       try {
         await updateRideStatus(activeRide.booking_id, 'EN_ROUTE_TO_HOSPITAL');
       } catch (err) {
         console.warn("Failed to update status on server", err);
       }
    }
    setRideStage('EN_ROUTE_HOSPITAL');
  };

  const handleHospitalReached = async () => {
    if (activeRide) {
       try {
         await updateRideStatus(activeRide.booking_id, 'COMPLETED');
       } catch (err) {
         console.warn("Failed to update status on server", err);
       }
    }
    if (locationWatcher) locationWatcher.remove();
    setLocationWatcher(null);
    setActiveRide(null);
    setRideStage(null);
    if (debugState === 'STATE_C') setDebugState('STATE_A');
    Alert.alert("Ride Completed", "Earnings added to your daily total.");
  };

  const handleNavigate = () => {
    if (!activeRide) return;
    
    // Determine destination based on current stage
    let lat, lng, label;
    if (rideStage === 'EN_ROUTE_PATIENT') {
      lat = activeRide.pickup_lat;
      lng = activeRide.pickup_lng;
      label = "Patient Pickup";
    } else {
      lat = activeRide.hospital_lat || (activeRide.pickup_lat + 0.01);
      lng = activeRide.hospital_lng || (activeRide.pickup_lng + 0.01);
      label = "Destination Hospital";
    }

    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    Linking.canOpenURL(url).then(supported => {
      if (supported) {
        Linking.openURL(url);
      } else {
        Alert.alert("Error", "Could not open maps application.");
      }
    });
  };

  const centerMap = () => {
    if (currentLocation && mapRef.current) {
      let destLat = null;
      let destLng = null;
      
      if (activeRide) {
         if (rideStage === 'EN_ROUTE_PATIENT') {
            destLat = activeRide.pickup_lat;
            destLng = activeRide.pickup_lng;
         } else if (rideStage === 'EN_ROUTE_HOSPITAL') {
            destLat = activeRide.hospital_lat;
            destLng = activeRide.hospital_lng;
         }
      }

      if (destLat && destLng) {
        mapRef.current.fitToCoordinates([
          { latitude: currentLocation.lat, longitude: currentLocation.lng },
          { latitude: destLat, longitude: destLng }
        ], {
          edgePadding: { top: 100, right: 50, bottom: 400, left: 50 },
          animated: true,
        });
      } else {
        mapRef.current.animateToRegion({
          latitude: currentLocation.lat,
          longitude: currentLocation.lng,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }, 1000);
      }
    }
  };

  // Reset route state when ride stage changes so each stage gets fresh route
  useEffect(() => {
    if (rideStage) {
      setGoogleMapsFailed(false);
      setRouteCoordinates([]);
    }
  }, [rideStage]);

  // Auto-fetch OSRM route when Google Maps has failed and stage/ride/location changes
  useEffect(() => {
    if (!googleMapsFailed || !activeRide || !currentLocation) return;
    
    let destLat: number | null = null;
    let destLng: number | null = null;

    if (rideStage === 'EN_ROUTE_PATIENT') {
      destLat = activeRide.pickup_lat;
      destLng = activeRide.pickup_lng;
    } else if (rideStage === 'EN_ROUTE_HOSPITAL') {
      // Null-guard: if hospital coords missing, fallback to pickup + offset
      destLat = activeRide.hospital_lat || (activeRide.pickup_lat ? activeRide.pickup_lat + 0.01 : null);
      destLng = activeRide.hospital_lng || (activeRide.pickup_lng ? activeRide.pickup_lng + 0.01 : null);
    }

    if (destLat && destLng) {
      fetchOSRMRoute(
        { lat: currentLocation.lat, lng: currentLocation.lng },
        { lat: destLat, lng: destLng }
      );
    }
  }, [googleMapsFailed, rideStage, activeRide]);

  // Auto-center map when route coordinates change
  useEffect(() => {
    if (routeCoordinates.length > 0 || activeRide) {
      // Small timeout to allow map to render the polyline first
      setTimeout(() => {
         centerMap();
      }, 500);
    }
  }, [routeCoordinates, rideStage]);

  // Determine Active UI State
  const isStateB = incomingRequest || debugState === 'STATE_B';
  const isStateC = activeRide || debugState === 'STATE_C';
  const isStateA = !isStateB && !isStateC && (isOnline || debugState === 'STATE_A');

  const pulseScale = pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.8] });
  const pulseOpacity = pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0] });
  
  const toggleThumbTranslate = toggleAnim.interpolate({ inputRange: [0, 1], outputRange: [2, 26] });
  const toggleBgColor = toggleAnim.interpolate({ inputRange: [0, 1], outputRange: [colors.border, colors.primary] });

  if (!currentLocation) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text>Acquiring GPS Signal...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      
      {/* 1. Header (Clean Uber Style) */}
      <SafeAreaView style={styles.header} edges={['top']}>
        <View style={styles.headerContent}>
          <TouchableOpacity activeOpacity={0.8} onPress={() => navigation.navigate('Profile')} style={styles.headerLeft}>
            <View style={styles.avatarContainer}>
              {driver?.profileImage ? (
                <Image source={{ uri: driver.profileImage }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarPlaceholder}><Text style={styles.avatarText}>{driver?.name?.[0] || 'D'}</Text></View>
              )}
              <View style={[styles.onlineDot, { backgroundColor: isOnline ? colors.success : colors.textSecondary }]} />
            </View>
            <View>
              <Text style={styles.driverName}>{driver?.name || 'Driver'}</Text>
              <Text style={styles.ratingText}>View Profile ➔</Text>
            </View>
          </TouchableOpacity>
          
          <View style={styles.headerRight}>
            <TouchableOpacity activeOpacity={0.9} onPress={handleToggleOnline} style={styles.toggleContainer}>
              <Animated.View style={[styles.toggleTrack, { backgroundColor: toggleBgColor }]}>
                <Animated.View style={[styles.toggleThumb, { transform: [{ translateX: toggleThumbTranslate }] }]} />
              </Animated.View>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      {/* 2. Map Hero Section */}
      <View style={styles.mapContainer}>
        <MapView 
          ref={mapRef}
          style={StyleSheet.absoluteFillObject}
          provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
          mapPadding={{ top: 0, right: 0, bottom: 350, left: 0 }}
          userInterfaceStyle={isDarkMode ? 'dark' : 'light'}
          showsUserLocation={true}
          showsMyLocationButton={true}
          initialRegion={{
            latitude: currentLocation.lat,
            longitude: currentLocation.lng,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }}
        >
          {/* We rely on showsUserLocation for the driver dot, but keep a fallback just in case */}
          <Marker 
            coordinate={{ latitude: currentLocation.lat, longitude: currentLocation.lng }} 
            anchor={{x: 0.5, y: 0.5}}
            flat={true}
            rotation={currentLocation.heading || 0}
          >
            <Image source={AmbulanceIcon} style={{ width: 40, height: 40, resizeMode: 'contain' }} />
          </Marker>

          {activeRide && activeRide.pickup_lat && rideStage === 'EN_ROUTE_PATIENT' && (
            <Marker 
              coordinate={{ latitude: activeRide.pickup_lat, longitude: activeRide.pickup_lng }}
              anchor={{x: 0.5, y: 0.5}}
            >
              <Image source={PatientIcon} style={{ width: 40, height: 40, resizeMode: 'contain' }} />
            </Marker>
          )}

          {activeRide && activeRide.hospital_lat && rideStage === 'EN_ROUTE_HOSPITAL' && (
            <Marker 
              coordinate={{ 
                latitude: activeRide.hospital_lat || (activeRide.pickup_lat + 0.01), 
                longitude: activeRide.hospital_lng || (activeRide.pickup_lng + 0.01)
              }}
              anchor={{x: 0.5, y: 0.5}}
            >
              <Image source={HospitalIcon} style={{ width: 40, height: 40, resizeMode: 'contain' }} />
            </Marker>
          )}

          {/* Smooth Google Maps Directions Route to Patient */}
          {rideStage === 'EN_ROUTE_PATIENT' && activeRide && currentLocation && !googleMapsFailed && (
            <MapViewDirections
              key={`patient-${activeRide.pickup_lat}-${activeRide.pickup_lng}`}
              origin={{ latitude: currentLocation.lat, longitude: currentLocation.lng }}
              destination={{ latitude: activeRide.pickup_lat, longitude: activeRide.pickup_lng }}
              apikey={process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || ""}
              strokeWidth={5}
              strokeColor={isDarkMode ? '#60A5FA' : '#3B82F6'}
              optimizeWaypoints={true}
              onReady={(result) => {
                mapRef.current?.fitToCoordinates(result.coordinates, {
                  edgePadding: { top: 100, right: 50, bottom: 350, left: 50 },
                  animated: true,
                });
              }}
              onError={(err) => {
                console.warn("Google Maps Directions Error:", err);
                setGoogleMapsFailed(true);
                fetchOSRMRoute(
                  { lat: currentLocation.lat, lng: currentLocation.lng },
                  { lat: activeRide.pickup_lat, lng: activeRide.pickup_lng }
                );
              }}
            />
          )}

          {/* Smooth Google Maps Directions Route to Hospital */}
          {rideStage === 'EN_ROUTE_HOSPITAL' && activeRide && (activeRide.hospital_lat || activeRide.pickup_lat) && currentLocation && !googleMapsFailed && (
            <MapViewDirections
              key={`hospital-${activeRide.hospital_lat || 'fallback'}-${activeRide.hospital_lng || 'fallback'}-${rideStage}`}
              origin={{ latitude: currentLocation.lat, longitude: currentLocation.lng }}
              destination={{ 
                latitude: activeRide.hospital_lat || (activeRide.pickup_lat + 0.01), 
                longitude: activeRide.hospital_lng || (activeRide.pickup_lng + 0.01) 
              }}
              apikey={process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || ""}
              strokeWidth={5}
              strokeColor={isDarkMode ? '#60A5FA' : '#3B82F6'}
              optimizeWaypoints={true}
              onReady={(result) => {
                mapRef.current?.fitToCoordinates(result.coordinates, {
                  edgePadding: { top: 100, right: 50, bottom: 350, left: 50 },
                  animated: true,
                });
              }}
              onError={(err) => {
                console.warn("Google Maps Directions Error:", err);
                setGoogleMapsFailed(true);
                fetchOSRMRoute(
                  { lat: currentLocation.lat, lng: currentLocation.lng },
                  { 
                    lat: activeRide.hospital_lat || (activeRide.pickup_lat + 0.01), 
                    lng: activeRide.hospital_lng || (activeRide.pickup_lng + 0.01) 
                  }
                );
              }}
            />
          )}

          {googleMapsFailed && routeCoordinates.length > 0 && (
            <Polyline
              coordinates={routeCoordinates}
              strokeWidth={5}
              strokeColor={colors.primary}
              lineJoin="round"
              lineCap="round"
            />
          )}
        </MapView>
        
        <View style={styles.mapGradientOverlay} />

        <TouchableOpacity style={styles.recenterBtn} onPress={centerMap} activeOpacity={0.8}>
          <Text style={styles.recenterIcon}>🎯</Text>
        </TouchableOpacity>

        {/* Offline Overlay */}
        {!isOnline && !isStateB && !isStateC && (
          <View style={styles.offlineOverlay}>
            <View style={styles.offlinePill}>
              <View style={styles.offlineDot} />
              <Text style={styles.offlineText}>You're offline</Text>
            </View>
          </View>
        )}
      </View>

      {/* 3. Daily Stats Ribbon */}
      <View style={styles.statsRibbon}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{DAILY_STATS.rides}</Text>
          <Text style={styles.statLabel}>Rides</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{DAILY_STATS.earnings}</Text>
          <Text style={styles.statLabel}>Earnings</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{DAILY_STATS.acceptance}</Text>
          <Text style={styles.statLabel}>Acceptance</Text>
        </View>
      </View>

      {/* 4. Action Bottom Sheet (Wrapped in ScrollView to guarantee it never cuts off) */}
      <SafeAreaView edges={['bottom']} style={{ backgroundColor: colors.background, flexShrink: 1 }}>
        <ScrollView 
          contentContainerStyle={styles.bottomSheetContainer} 
          bounces={false} 
          showsVerticalScrollIndicator={false}
        >
          
          {/* STATE A: Idle */}
          {isStateA && (
            <View style={styles.stateAContainer}>
              <View style={styles.radarContainer}>
                <Animated.View style={[styles.pulseRing, { transform: [{ scale: pulseScale }], opacity: pulseOpacity }]} />
                <View style={styles.radarCenter} />
              </View>
              <Text style={styles.idleTitle}>Finding trips</Text>
              <Text style={styles.idleText}>You're online and ready to receive requests.</Text>
            </View>
          )}

          {/* STATE B: Incoming Request */}
          {isStateB && (
            <View style={styles.stateBContainer}>
              <View style={styles.emergencyHeader}>
                <Text style={styles.emergencyTitle}>EMERGENCY DISPATCH</Text>
                <Text style={styles.etaBadge}>6 MIN ETA</Text>
              </View>

              <View style={styles.requestInfoRow}>
                <View style={styles.requestInfoCol}>
                  <Text style={styles.infoVal}>3.2 KM</Text>
                  <Text style={styles.infoLabel}>DISTANCE</Text>
                </View>
                <View style={styles.requestInfoDivider} />
                <View style={styles.requestInfoCol}>
                  <Text style={[styles.infoVal, { color: colors.success }]}>₹1,200</Text>
                  <Text style={styles.infoLabel}>EST. FARE</Text>
                </View>
              </View>

              <View style={styles.typeContainer}>
                <Text style={styles.typeVal}>Requested: {incomingRequest?.ambulance_type || 'Unknown'}</Text>
              </View>

              <SwipeButton title="Slide to Accept" accentColor={colors.alert} onSwipeComplete={handleAcceptSwipe} />
              
              <TouchableOpacity onPress={() => { setIncomingRequest(null); setDebugState('STATE_A'); }} style={styles.declineBtn} activeOpacity={0.6}>
                <Text style={styles.declineText}>Decline</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* STATE C: Active Ride */}
          {isStateC && (
            <View style={styles.stateCContainer}>
              <View style={styles.activeRideHeader}>
                 <View>
                   <Text style={styles.activeLabel}>CURRENT TRIP</Text>
                   <Text style={styles.activeTitle}>Ref: #{activeRide?.booking_id || '99'}</Text>
                 </View>
                 <TouchableOpacity style={styles.navigateBtn} activeOpacity={0.8} onPress={handleNavigate}>
                   <Text style={styles.navigateText}>Navigate</Text>
                 </TouchableOpacity>
              </View>

              <View style={styles.detailRow}>
                <View style={styles.detailIconWrapper}><Text style={styles.detailIcon}>👤</Text></View>
                <View style={styles.detailTextCol}>
                  <Text style={styles.detailLabel}>Patient</Text>
                  <Text style={styles.detailVal}>{activeRide?.user_name || 'Patient'}</Text>
                </View>
              </View>
              
              <View style={styles.detailRow}>
                <View style={styles.detailIconWrapper}><Text style={styles.detailIcon}>🏥</Text></View>
                <View style={styles.detailTextCol}>
                  <Text style={styles.detailLabel}>Destination</Text>
                  <Text style={styles.detailVal}>{activeRide?.hospital_name || (activeRide?.destination_hospital_id ? 'City Hospital' : 'To be confirmed')}</Text>
                </View>
              </View>
              
              <View style={styles.swipeSpacer} />

              {rideStage === 'EN_ROUTE_PATIENT' ? (
                <SwipeButton key="pickup" title="Slide when Picked Up" accentColor={colors.accent} onSwipeComplete={handlePatientPickedUp} />
              ) : (
                <SwipeButton key="dropoff" title="Slide when Reached" accentColor={colors.success} onSwipeComplete={handleHospitalReached} />
              )}
            </View>
          )}

        </ScrollView>
      </SafeAreaView>

    </View>
  );
}

const useStyles = (colors: ThemeColors, isDarkMode: boolean) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  
  // Header
  header: {
    backgroundColor: colors.surface,
    zIndex: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  avatarContainer: { position: 'relative', marginRight: 16 },
  avatarPlaceholder: { width: 44, height: 44, borderRadius: 22, backgroundColor: isDarkMode ? 'rgba(255,255,255,0.1)' : '#F3F4F6', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  avatarImage: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.border },
  avatarText: { color: colors.text, fontSize: 18, fontWeight: '700' },
  onlineDot: { position: 'absolute', bottom: 2, right: 2, width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: colors.surface },
  driverName: { fontSize: 17, fontWeight: '700', color: colors.text, letterSpacing: -0.3 },
  ratingText: { fontSize: 13, color: colors.textSecondary, fontWeight: '500', marginTop: 2 },
  
  headerRight: { alignItems: 'flex-end', justifyContent: 'center' },
  toggleContainer: { width: 52, height: 28, justifyContent: 'center' },
  toggleTrack: { width: '100%', height: '100%', borderRadius: 14, padding: 2, justifyContent: 'center' },
  toggleThumb: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFF', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },

  // Map
  mapContainer: { flex: 1, width: '100%', position: 'relative', backgroundColor: isDarkMode ? '#1E293B' : '#E5E7EB' },
  mapGradientOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 30, backgroundColor: 'transparent' },
  markerContainer: { backgroundColor: colors.surface, padding: 6, borderRadius: 25, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 6, elevation: 4, borderWidth: 2, borderColor: colors.primary },
  markerEmoji: { fontSize: 22 },
  ambulanceMarker: {
    backgroundColor: '#E53E3E',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  hospitalMarker: {
    backgroundColor: colors.surface,
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: colors.accent,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  
  recenterBtn: { position: 'absolute', bottom: 45, right: 20, width: 48, height: 48, borderRadius: 24, backgroundColor: colors.surface, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: isDarkMode ? 0 : 0.1, shadowRadius: 8, elevation: 4 },
  recenterIcon: { fontSize: 20 },
  
  offlineOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: isDarkMode ? 'rgba(15, 23, 42, 0.7)' : 'rgba(255,255,255,0.7)', justifyContent: 'center', alignItems: 'center' },
  offlinePill: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.text, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 5 },
  offlineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.textSecondary, marginRight: 8 },
  offlineText: { fontSize: 15, fontWeight: '700', color: colors.background },

  // Stats Ribbon
  statsRibbon: { flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center', backgroundColor: colors.surface, marginHorizontal: 16, paddingVertical: 16, borderRadius: 12, marginTop: -35, zIndex: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4, borderWidth: 1, borderColor: colors.border },
  statCard: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 18, fontWeight: '800', color: colors.text },
  statLabel: { fontSize: 12, color: colors.textSecondary, fontWeight: '500', marginTop: 4 },
  statDivider: { width: 1, height: 36, backgroundColor: colors.border },

  // Bottom Sheet
  bottomSheetContainer: { backgroundColor: colors.background, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 24 },
  
  // STATE A
  stateAContainer: { alignItems: 'center', justifyContent: 'center', paddingBottom: 20 },
  radarContainer: { width: 120, height: 120, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  pulseRing: { position: 'absolute', width: 90, height: 90, borderRadius: 45, backgroundColor: 'rgba(37, 99, 235, 0.2)' },
  radarCenter: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.accent, shadowColor: colors.accent, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  idleTitle: { fontSize: 24, fontWeight: '700', color: colors.text, marginBottom: 8, letterSpacing: -0.5 },
  idleText: { fontSize: 15, color: colors.textSecondary, textAlign: 'center' },

  // STATE B
  stateBContainer: { backgroundColor: colors.surface, borderRadius: 12, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: isDarkMode ? 0 : 0.1, shadowRadius: 8, elevation: 6, borderWidth: 1, borderColor: colors.border },
  emergencyHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  emergencyTitle: { color: colors.alert, fontSize: 14, fontWeight: '800', letterSpacing: 0.5 },
  etaBadge: { backgroundColor: isDarkMode ? 'rgba(220, 38, 38, 0.2)' : '#FEE2E2', color: colors.alert, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, fontSize: 12, fontWeight: '800' },
  
  requestInfoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  requestInfoCol: { flex: 1 },
  requestInfoDivider: { width: 1, height: '100%', backgroundColor: colors.border, marginHorizontal: 16 },
  infoVal: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: 4 },
  infoLabel: { fontSize: 11, color: colors.textSecondary, fontWeight: '700', letterSpacing: 0.5 },
  
  typeContainer: { backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : '#F3F4F6', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12, marginBottom: 16 },
  typeVal: { fontSize: 15, color: colors.text, fontWeight: '600' },
  
  declineBtn: { marginTop: 8, alignItems: 'center', paddingVertical: 12 },
  declineText: { color: colors.textSecondary, fontSize: 15, fontWeight: '600' },

  // STATE C
  stateCContainer: { backgroundColor: colors.surface, borderRadius: 24, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: isDarkMode ? 0 : 0.05, shadowRadius: 12, elevation: 4, borderWidth: 1, borderColor: colors.border },
  activeRideHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  activeLabel: { fontSize: 11, fontWeight: '700', color: colors.textSecondary, letterSpacing: 0.5, marginBottom: 4 },
  activeTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  
  navigateBtn: { backgroundColor: colors.text, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20 },
  navigateText: { color: colors.background, fontWeight: '700', fontSize: 14 },
  
  detailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  detailIconWrapper: { width: 40, height: 40, borderRadius: 20, backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : '#F3F4F6', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  detailIcon: { fontSize: 18 },
  detailTextCol: { flex: 1 },
  detailLabel: { fontSize: 12, color: colors.textSecondary, fontWeight: '500', marginBottom: 2 },
  detailVal: { fontSize: 16, color: colors.text, fontWeight: '700' },
  
  swipeSpacer: { marginTop: 8 }
});
