import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Dimensions,
  Animated,
  Platform,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { colors } from "../theme/colors";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from "react-native-maps";
import * as Location from "expo-location";
import {
  createBooking,
  fetchDriverDetails,
  API_BASE_URL,
} from "../services/api";
import { useUser } from "../context/UserContext";
import { io, Socket } from "socket.io-client";

const { width, height } = Dimensions.get("window");

const getStateCode = (stateName: string) => {
  const stateMap: { [key: string]: string } = {
    "Andhra Pradesh": "AP",
    "Arunachal Pradesh": "AR",
    Assam: "AS",
    Bihar: "BR",
    Chhattisgarh: "CG",
    Goa: "GA",
    Gujarat: "GJ",
    Haryana: "HR",
    "Himachal Pradesh": "HP",
    Jharkhand: "JH",
    Karnataka: "KA",
    Kerala: "KL",
    "Madhya Pradesh": "MP",
    Maharashtra: "MH",
    Manipur: "MN",
    Meghalaya: "ML",
    Mizoram: "MZ",
    Nagaland: "NL",
    Odisha: "OD",
    Punjab: "PB",
    Rajasthan: "RJ",
    Sikkim: "SK",
    "Tamil Nadu": "TN",
    Telangana: "TS",
    Tripura: "TR",
    "Uttar Pradesh": "UP",
    Uttarakhand: "UK",
    "West Bengal": "WB",
    Delhi: "DL",
    Chandigarh: "CH",
    "Jammu and Kashmir": "JK",
    Ladakh: "LA",
  };
  return stateMap[stateName] || "WB"; // Defaulting to WB as project focuses on Kolkata initially
};

const getVehicleNumber = (stateCode: string) => {
  const RTO = Math.floor(Math.random() * 90) + 10;
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const series =
    chars.charAt(Math.floor(Math.random() * 26)) +
    chars.charAt(Math.floor(Math.random() * 26));
  const num = Math.floor(Math.random() * 9000) + 1000;
  return `${stateCode} ${RTO} ${series} ${num}`;
};

const getAmbulanceImage = (type: string) => {
  if (type?.includes('ICU')) {
    return require("../assets/ambulances/icu_generated.jpg");
  } else if (type?.includes('Neonatal')) {
    return require("../assets/ambulances/neonatal_generated.jpg");
  } else if (type?.includes('Body') || type === 'Dead Body') {
    return require("../assets/ambulances/hearse_generated.jpg");
  } else {
    return require("../assets/ambulances/bls_generated.jpg");
  }
};

export default function DriverProfileModal() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { profile, setActiveEmergency } = useUser();
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView>(null);

  const ambulanceType = route.params?.ambulanceType || "BLS";

  const [hospital, setHospital] = useState(route.params?.hospital);
  const [loading, setLoading] = useState(true);
  const [driver, setDriver] = useState<any>(null);
  const [booking, setBooking] = useState<any>(null);
  const [userLocation, setUserLocation] = useState<any>(null);
  const [driverLocation, setDriverLocation] = useState<any>(null);
  const [routeCoordinates, setRouteCoordinates] = useState<
    { latitude: number; longitude: number }[]
  >([]);
  const [socket, setSocket] = useState<Socket | null>(null);

  const pulseAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (loading) {
      Animated.loop(
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ).start();

      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
      ).start();
    }
  }, [loading, pulseAnim, rotateAnim]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  useEffect(() => {
    let newSocket: Socket | null = null;
    let location: any = null;

    const initBooking = async () => {
      try {
        // 1. Get User Location
        try {
          let { status } = await Location.requestForegroundPermissionsAsync();
          if (status === "granted") {
            location = await Location.getCurrentPositionAsync({});
          } else {
            location = { coords: { latitude: 22.5726, longitude: 88.3639 } }; // Default Kolkata
          }
        } catch (e) {
          location = { coords: { latitude: 22.5726, longitude: 88.3639 } };
        }

        setUserLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });

        // 2. Connect WebSocket
        const socketUrl = API_BASE_URL.replace("/api/v1", "");
        newSocket = io(socketUrl);
        setSocket(newSocket);

        newSocket.emit("register", { type: "user", id: profile?.id || 1 });

        // 3. Listen for driver confirmation
        newSocket.on("ride_confirmed", (data) => {
          setBooking({ booking_id: data.booking_id });

          // Enhance driver with additional UI defaults if missing
          const driverData = data.driver;

          const finalDriver = {
            ...driverData,
            name: driverData.name || "Emergency Driver",
            avatarUrl:
              driverData.profile_image ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(driverData.name || "Emergency Driver")}&background=1A365D&color=fff&size=150&bold=true`,
            rating: (4.5 + Math.random() * 0.5).toFixed(1),
            experience_years:
              driverData.experience_years || Math.floor(Math.random() * 10) + 2,
            vehicle_no:
              driverData.vehicle_number || "WB 04 F 1234",
          };

          setDriver(finalDriver);

          // Place driver near user initially for the map
          if (location && location.coords) {
            setDriverLocation({
              latitude: location.coords.latitude - 0.005,
              longitude: location.coords.longitude + 0.005,
            });
          }

          setLoading(false); // Stop radar instantly!
        });

        // Calculate a consistent hospital fallback if none is provided
        const finalHospitalLat =
          hospital?.latitude || location.coords.latitude - 0.004;
        const finalHospitalLng =
          hospital?.longitude || location.coords.longitude + 0.004;

        // 4. Create the Booking Request
        const bookingData = {
          user_id: profile?.id || 1,
          destination_hospital_id: hospital?.id || null,
          hospital_lat: finalHospitalLat,
          hospital_lng: finalHospitalLng,
          hospital_name: hospital?.name || "Nearest Hospital",
          ambulance_type: ambulanceType,
          pickup_lat: location.coords.latitude,
          pickup_lng: location.coords.longitude, // API uses pickup_lng
        };

        try {
          const bookingResponse = await createBooking(bookingData);
          if (bookingResponse && bookingResponse.id) {
            setBooking({ booking_id: bookingResponse.id });
          }
        } catch (err) {
          console.error("Failed to create booking", err);
          // Don't continue if booking creation failed
          setLoading(false);
          return;
        }

        // Update local state so handleConfirmBooking passes consistent data
        if (!hospital) {
          setHospital({
            id: "mock-hospital",
            name: "Nearest Hospital",
            latitude: finalHospitalLat,
            longitude: finalHospitalLng,
          });
        }
      } catch (e) {
        console.error("Booking Error:", e);
      }
    };

    initBooking();

    return () => {
      if (newSocket) newSocket.disconnect();
    };
  }, []);

  const handleConfirmBooking = () => {
    // Set active emergency
    setActiveEmergency({
      bookingId: booking?.booking_id || "mock-123",
      driverId: driver?.id || 1,
      driverName: driver?.name,
      hospital: hospital,
      ambulanceType: ambulanceType,
      status: "Ambulance Dispatched",
      timestamp: new Date().toISOString(),
    });

    // Navigate to LiveMapScreen as the "next page"
    navigation.navigate("LiveMap", {
      hospital,
      bookingId: booking?.booking_id,
      driverId: driver?.id,
      driver: driver,
    });
  };

  useEffect(() => {
    if (!loading && userLocation && driverLocation) {
      const fetchRoute = async () => {
        try {
          const url = `http://router.project-osrm.org/route/v1/driving/${driverLocation.longitude},${driverLocation.latitude};${userLocation.longitude},${userLocation.latitude}?geometries=geojson`;
          const response = await fetch(url);
          const data = await response.json();
          if (data.routes && data.routes.length > 0) {
            const coords = data.routes[0].geometry.coordinates.map(
              (coord: any[]) => ({
                latitude: coord[1],
                longitude: coord[0],
              }),
            );
            setRouteCoordinates(coords);
          }
        } catch (err) {
          console.warn("Failed to fetch route", err);
          setRouteCoordinates([driverLocation, userLocation]);
        }
      };

      fetchRoute();

      setTimeout(() => {
        mapRef.current?.fitToCoordinates([userLocation, driverLocation], {
          edgePadding: { top: 100, right: 50, bottom: height * 0.45, left: 50 },
          animated: true,
        });
      }, 500);
    }
  }, [loading, userLocation, driverLocation]);

  // Handled by state via OSRM fetch now

  return (
    <View style={styles.container}>
      {/* Map View */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        mapPadding={{ top: 0, right: 0, bottom: height * 0.45, left: 0 }}
        initialRegion={{
          latitude: userLocation?.latitude || 22.5726,
          longitude: userLocation?.longitude || 88.3639,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        showsUserLocation={false}
      >
        {userLocation && (
          <Marker coordinate={userLocation} title="Pickup Location">
            <View style={styles.pickupMarker}>
              <View style={styles.pickupMarkerDot} />
            </View>
          </Marker>
        )}

        {driverLocation && (
          <Marker coordinate={driverLocation} title="Ambulance">
            <View style={styles.ambulanceMarker}>
              <Ionicons name="medical" size={16} color={colors.surface} />
            </View>
          </Marker>
        )}

        {routeCoordinates.length > 0 && !loading && (
          <Polyline
            coordinates={routeCoordinates}
            strokeColor={colors.primary}
            strokeWidth={4}
            lineDashPattern={[2, 4]} // Small dotted line
          />
        )}
      </MapView>

      {loading ? (
        <View style={styles.loadingOverlayPremium}>
          <View style={styles.radarContainer}>
            <Animated.View
              style={[
                styles.radarPulse,
                {
                  transform: [
                    {
                      scale: pulseAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.5, 3.5],
                      }),
                    },
                  ],
                  opacity: pulseAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.5, 0],
                  }),
                },
              ]}
            />
            <Animated.View
              style={[
                styles.radarPulse,
                {
                  transform: [
                    {
                      scale: pulseAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.2, 2.0],
                      }),
                    },
                  ],
                  opacity: pulseAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.7, 0],
                  }),
                },
              ]}
            />

            <View style={styles.radarCenter}>
              <Animated.View style={{ transform: [{ rotate: spin }] }}>
                <MaterialCommunityIcons name="radar" size={48} color="#FFF" />
              </Animated.View>
            </View>
          </View>
          <Text style={styles.findingText}>Scanning area...</Text>
          <Text style={styles.findingSubtext}>
            Locating the nearest available rescue units on the map.
          </Text>
        </View>
      ) : (
        <>
          {/* Back/Close Button */}
          <TouchableOpacity
            style={[styles.closeButton, { top: Math.max(insets.top, 20) }]}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>

          {/* Driver Info Bottom Sheet */}
          <View style={styles.bottomSheet}>
            <View style={styles.dragHandle} />

            <View style={styles.sheetHeader}>
              <Text style={styles.title}>ETA: 8 mins</Text>
              <View style={styles.statusBadge}>
                <View style={styles.statusDot} />
                <Text style={styles.statusText}>Ready to Dispatch</Text>
              </View>
            </View>

            <View style={styles.driverProfileCard}>
              <View style={styles.driverAvatarContainer}>
                <Image
                  source={{
                    uri:
                      driver?.avatarUrl ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(driver?.name || "Driver")}&background=1A365D&color=fff&size=150&bold=true`,
                  }}
                  style={styles.driverAvatar}
                />
                <View style={styles.ratingBadge}>
                  <Text style={styles.ratingText}>{driver?.rating}</Text>
                  <Ionicons name="star" size={10} color={colors.surface} />
                </View>
              </View>

              <View style={styles.driverInfo}>
                <View style={styles.driverNameRow}>
                  <Text style={styles.driverName}>{driver?.name}</Text>
                  <MaterialCommunityIcons
                    name="check-decagram"
                    size={18}
                    color={colors.primary}
                    style={styles.verifiedIcon}
                  />
                </View>

                <View style={styles.expRow}>
                  <Ionicons
                    name="ribbon-outline"
                    size={14}
                    color={colors.textMuted}
                  />
                  <Text style={styles.driverExp}>
                    {driver?.experience_years} Years Experience
                  </Text>
                </View>

                <View style={styles.vehiclePill}>
                  <Ionicons
                    name="medkit"
                    size={12}
                    color={colors.success}
                    style={{ marginRight: 6 }}
                  />
                  <Text style={styles.vehiclePillText}>
                    {ambulanceType} Ambulance
                  </Text>
                </View>
              </View>

              <View style={styles.ambulanceImageWrapper}>
                <Image
                  source={getAmbulanceImage(ambulanceType)}
                  style={styles.ambulanceRightImage}
                  resizeMode="contain"
                />
              </View>
            </View>

            <View style={styles.licensePlateContainer}>
              <View style={styles.indContainer}>
                <Text style={styles.indText}>IND</Text>
              </View>
              <Text style={styles.licensePlateText}>{driver?.vehicle_no}</Text>
            </View>

            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, styles.confirmBookingButton]}
                onPress={handleConfirmBooking}
              >
                <Text style={styles.confirmBookingText}>Confirm Booking</Text>
              </TouchableOpacity>
            </View>
          </View>
        </>
      )}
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
  loadingOverlayPremium: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.85)", // Semi-transparent glass over map
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  radarContainer: {
    width: 200,
    height: 200,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 40,
  },
  radarPulse: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary,
  },
  radarCenter: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 12,
    borderWidth: 4,
    borderColor: "rgba(255,255,255,0.9)",
  },
  findingText: {
    fontSize: 28,
    fontWeight: "900",
    color: "#111827",
    textAlign: "center",
    letterSpacing: -0.5,
    marginBottom: 12,
  },
  findingSubtext: {
    fontSize: 16,
    color: "#374151",
    textAlign: "center",
    fontWeight: "600",
    paddingHorizontal: 40,
    lineHeight: 24,
  },
  pickupMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(0, 122, 255, 0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  pickupMarkerDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#007AFF",
    borderWidth: 2,
    borderColor: "#FFF",
  },
  ambulanceMarker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#FFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  closeButton: {
    position: "absolute",
    left: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  bottomSheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 24,
    paddingBottom: 34, // Safe area padding
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 20,
  },
  dragHandle: {
    width: 40,
    height: 5,
    backgroundColor: colors.border,
    borderRadius: 3,
    alignSelf: "center",
    marginBottom: 20,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
    paddingHorizontal: 2,
  },
  title: {
    fontSize: 26,
    fontWeight: "900",
    color: "#111827",
    letterSpacing: -0.5,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#10B981", // Emerald green
    marginRight: 6,
  },
  statusText: {
    color: "#374151",
    fontWeight: "700",
    fontSize: 13,
  },
  driverProfileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 24,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#F0F0F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 6,
  },
  driverAvatarContainer: {
    position: "relative",
    marginRight: 16,
  },
  driverAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 3,
    borderColor: "#F8F9FA",
    backgroundColor: "#F0F0F0",
  },
  ratingBadge: {
    position: "absolute",
    bottom: -8,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111827", // Dark, professional badge
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#FFF",
  },
  ratingText: {
    color: "#FFF",
    fontWeight: "800",
    fontSize: 11,
    marginRight: 4,
  },
  driverInfo: {
    flex: 1,
    justifyContent: "center",
  },
  driverNameRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  driverName: {
    fontSize: 19,
    fontWeight: "800",
    color: colors.text,
  },
  verifiedIcon: {
    marginLeft: 4,
  },
  expRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  driverExp: {
    fontSize: 13,
    color: colors.textMuted,
    marginLeft: 4,
    fontWeight: "500",
  },
  vehiclePill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4", // Very light green
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#DCFCE7", // Light green border
  },
  vehiclePillText: {
    color: "#166534", // Dark professional green
    fontSize: 12,
    fontWeight: "800",
  },
  ambulanceImageWrapper: {
    width: 80,
    height: 60,
    marginLeft: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  ambulanceRightImage: {
    width: "100%",
    height: "100%",
  },
  licensePlateContainer: {
    flexDirection: "row",
    alignSelf: "center",
    backgroundColor: "#FFCC00",
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: "#222",
    overflow: "hidden",
    marginBottom: 28,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  indContainer: {
    backgroundColor: "#003399",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 8,
    borderRightWidth: 1.5,
    borderRightColor: "#222",
  },
  indText: {
    color: "#FFF",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 1,
  },
  licensePlateText: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 20,
    fontWeight: "900",
    color: "#111",
    letterSpacing: 2,
    fontFamily: "monospace",
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 8,
  },
  actionButton: {
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  confirmBookingButton: {
    flex: 1,
    backgroundColor: colors.text, // Black premium button
  },
  confirmBookingText: {
    color: colors.surface,
    fontSize: 18,
    fontWeight: "bold",
  },
});
