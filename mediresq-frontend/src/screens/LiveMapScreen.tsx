import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Dimensions,
  Alert,
  FlatList,
  TextInput,
  ActivityIndicator,
  Image,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from "react-native-maps";
import MapViewDirections from "react-native-maps-directions";
import * as Location from "expo-location";
import { colors } from "../theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useUser } from "../context/UserContext";
import { io } from "socket.io-client";
import {
  fetchDriverDetails,
  updateBookingDestination,
  API_BASE_URL,
  fetchHospitals,
} from "../services/api";
import { KOLKATA_HOSPITALS } from "../data/kolkataHospitals";
import { useStripe } from "@stripe/stripe-react-native";
import { createPaymentIntent } from "../services/api";

const { width, height } = Dimensions.get("window");

// Aspect ratio for map deltas
const ASPECT_RATIO = width / height;
const LATITUDE_DELTA = 0.0922;
const LONGITUDE_DELTA = LATITUDE_DELTA * ASPECT_RATIO;

export default function LiveMapScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { profile, setActiveEmergency } = useUser();
  const mapRef = useRef<MapView>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [patientLocation, setPatientLocation] = useState<any>(null);
  const [ambulanceLocation, setAmbulanceLocation] = useState<any>(null);
  const [hospitalLocation, setHospitalLocation] = useState<any>(null);
  const [bookingStatus, setBookingStatus] = useState<
    "ACCEPTED" | "EN_ROUTE_TO_HOSPITAL" | "COMPLETED"
  >("ACCEPTED");
  const [routeCoordinates, setRouteCoordinates] = useState<any[]>([]);
  const patientLocRef = useRef<any>(null);
  const ambulanceLocRef = useRef<any>(null);
  const [totalDuration, setTotalDuration] = useState(0);

  useEffect(() => {
    patientLocRef.current = patientLocation;
  }, [patientLocation]);

  useEffect(() => {
    ambulanceLocRef.current = ambulanceLocation;
  }, [ambulanceLocation]);

  const GOOGLE_MAPS_APIKEY =
    process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || "YOUR_API_KEY";

  const [driver, setDriver] = useState<any>(null);
  const [showHospitalsModal, setShowHospitalsModal] = useState(false);
  const [hospitalsList, setHospitalsList] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [userState, setUserState] = useState("Maharashtra");
  const [loadingSearch, setLoadingSearch] = useState(false);

  const [showPayment, setShowPayment] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [distanceRemaining, setDistanceRemaining] = useState(0);
  const { initPaymentSheet, presentPaymentSheet } = useStripe();

  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // The dynamically passed hospital from HospitalListScreen
  const targetHospital = route.params?.hospital;
  const bookingId = route.params?.bookingId;
  const driverId = route.params?.driverId;
  const passedDriver = route.params?.driver;

  const handleRouteReady = (result: any) => {
    setTotalDuration(result.duration);
    setDistanceRemaining(result.distance);

    // Adjust map to show the new route smoothly without jerking
    mapRef.current?.fitToCoordinates(result.coordinates, {
      edgePadding: { top: 100, right: 50, bottom: 350, left: 50 },
      animated: true,
    });
  };

  // MapViewDirections handles routing automatically, so we don't need the manual effect trigger
  // Just keeping the effect for semantic completeness if needed later

  const performLiveSearch = async (text: string) => {
    try {
      setLoadingSearch(true);
      if (!patientLocation) return;
      const userLat = patientLocation.latitude;
      const userLon = patientLocation.longitude;

      // Always prepare local fallback matches first
      let kolkataMatches = [];
      if (!text || text.trim() === "") {
        kolkataMatches = KOLKATA_HOSPITALS.map((h: any) => ({
          ...h,
          location_lat: h.latitude,
          location_lon: h.longitude,
        }));
      } else {
        kolkataMatches = KOLKATA_HOSPITALS.filter((h: any) =>
          h.name.toLowerCase().includes(text.toLowerCase()),
        ).map((h: any) => ({
          ...h,
          location_lat: h.latitude,
          location_lon: h.longitude,
        }));
      }

      let formattedHospitals = [];

      try {
        let url = "";
        if (!text || text.trim() === "") {
          const query = `[out:json][timeout:25];(nwr["amenity"="hospital"](around:15000,${userLat},${userLon});nwr["amenity"="clinic"](around:15000,${userLat},${userLon}););out center;`;
          url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;
        } else {
          url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(text)}&format=json&limit=40&viewbox=${userLon - 0.2},${userLat + 0.2},${userLon + 0.2},${userLat - 0.2}&bounded=1`;
        }

        const response = await fetch(url, {
          method: "GET",
          headers: {
            Accept: "application/json",
            "User-Agent": "MediResQ-App/1.0",
          },
        });

        if (response.ok) {
          const data = await response.json();
          if (!text || text.trim() === "") {
            formattedHospitals = data.elements
              .filter((el: any) => el.tags && el.tags.name)
              .map((el: any, index: number) => {
                const hLat = parseFloat(el.lat || el.center?.lat);
                const hLon = parseFloat(el.lon || el.center?.lon);
                return {
                  id: el.id || index.toString(),
                  name: el.tags.name,
                  latitude: hLat,
                  longitude: hLon,
                  location_lat: hLat,
                  location_lon: hLon,
                  facilities: ["Emergency", "24/7"],
                };
              })
              .slice(0, 50);
          } else {
            const validTypes = [
              "hospital",
              "clinic",
              "nursing_home",
              "doctors",
            ];
            const filteredData = data.filter((el: any) => {
              const isHealthcare =
                el.class === "healthcare" || validTypes.includes(el.type);
              const hasMedicalName =
                el.display_name.toLowerCase().includes("hospital") ||
                el.display_name.toLowerCase().includes("clinic") ||
                el.display_name.toLowerCase().includes("medical");
              return isHealthcare || hasMedicalName;
            });

            formattedHospitals = filteredData
              .map((el: any, index: number) => {
                const hLat = parseFloat(el.lat);
                const hLon = parseFloat(el.lon);
                const nameParts = el.display_name.split(",");
                const namePart =
                  nameParts[0].length < 5 && nameParts.length > 1
                    ? `${nameParts[0]}, ${nameParts[1]}`
                    : nameParts[0];

                return {
                  id: el.place_id || index.toString(),
                  name: namePart,
                  latitude: hLat,
                  longitude: hLon,
                  location_lat: hLat,
                  location_lon: hLon,
                  facilities: ["Emergency", el.type],
                };
              })
              .slice(0, 50);
          }
        } else {
          console.log(`Search API HTTP Error: ${response.status}`);
        }
      } catch (apiErr) {
        console.log("Search API Network Error:", apiErr);
      }

      // Merge matches, prioritizing local mocks to ensure list is never empty
      const finalHospitals = [...kolkataMatches, ...formattedHospitals].slice(
        0,
        50,
      );
      setHospitalsList(finalHospitals);
    } catch (err: any) {
      console.log("General Search Error", err.message);
    } finally {
      setLoadingSearch(false);
    }
  };

  useEffect(() => {
    if (showHospitalsModal) {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = setTimeout(() => {
        performLiveSearch(searchQuery);
      }, 500);
    }
  }, [searchQuery, showHospitalsModal]);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission to access location was denied");
        setHasPermission(false);
        return;
      }
      setHasPermission(true);

      // Force high accuracy to get the actual GPS lock, not a cached cell tower location
      let location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });

      const userLat = location.coords.latitude;
      const userLng = location.coords.longitude;

      // Extract accurate state/city from high accuracy location
      try {
        let geocode = await Location.reverseGeocodeAsync({
          latitude: userLat,
          longitude: userLng,
        });
        if (geocode && geocode.length > 0) {
          const region = geocode[0].region || "West Bengal";
          const city = geocode[0].city || geocode[0].subregion || "Kolkata";
          setUserState(`${city}, ${region}`);
        }
      } catch (e) {
        console.log("Reverse geocode failed", e);
      }

      setPatientLocation({
        latitude: userLat,
        longitude: userLng,
      });

      // Use specific hospital coordinates if passed, otherwise fallback to mock
      const finalHospitalLat = targetHospital?.latitude || userLat - 0.004;
      const finalHospitalLng = targetHospital?.longitude || userLng + 0.004;

      // Start ambulance at the hospital (driving to the patient)
      const mockAmbulanceLat = finalHospitalLat;
      const mockAmbulanceLng = finalHospitalLng;

      setAmbulanceLocation({
        latitude: mockAmbulanceLat,
        longitude: mockAmbulanceLng,
      });
      setHospitalLocation({
        latitude: finalHospitalLat,
        longitude: finalHospitalLng,
      });

      // Instead of fake route fetch, MapViewDirections does it
      setTimeout(() => {
        if (mapRef.current) {
          mapRef.current.fitToCoordinates(
            [
              { latitude: userLat, longitude: userLng },
              { latitude: mockAmbulanceLat, longitude: mockAmbulanceLng },
              { latitude: finalHospitalLat, longitude: finalHospitalLng },
            ],
            {
              edgePadding: { top: 100, right: 50, bottom: 350, left: 50 },
              animated: true,
            },
          );
        }
      }, 1000);
    })();

    if (passedDriver) {
      setDriver(passedDriver);
    } else if (driverId) {
      fetchDriverDetails(driverId).then(setDriver).catch(console.error);
    }

    // Setup Socket
    const socketUrl = API_BASE_URL.replace("/api/v1", "");
    const socket = io(socketUrl);

    // Register user to socket
    if (profile) {
      socket.on("connect", () => {
        socket.emit("register", { type: "user", id: profile.id || 1 });
      });
      if (socket.connected) {
        socket.emit("register", { type: "user", id: profile.id || 1 });
      }
    }

    socket.on("destination_changed", (data) => {
      if (data.booking_id == bookingId) {
        Alert.alert(
          "Destination Updated",
          `Routing to ${data.new_hospital.name}`,
        );
        const newHospitalLoc = {
          latitude: data.new_hospital.location_lat,
          longitude: data.new_hospital.location_lon,
        };
        setHospitalLocation(newHospitalLoc);
      }
    });

    // Listen for actual driver location updates (Real World Implementation)
    socket.on("driver_location_update", (data) => {
      if (data.booking_id == bookingId) {
        setAmbulanceLocation({ latitude: data.lat, longitude: data.lng });
      }
    });

    // Listen for booking status changes
    socket.on("booking_status_change", (data) => {
      if (data.booking_id == bookingId) {
        setBookingStatus(data.status); // e.g. EN_ROUTE_TO_HOSPITAL, COMPLETED
        if (data.status === "COMPLETED") {
          // Trigger payment flow
          setShowPayment(true);
        } else if (data.status === "EN_ROUTE_TO_HOSPITAL") {
          // Snap ambulance to patient location to guarantee the new route draws from here to the hospital
          if (patientLocRef.current) {
            setAmbulanceLocation(patientLocRef.current);
          }
          Alert.alert(
            "Ambulance Arrived",
            "Driver is here! Proceeding to the hospital.",
          );
        }
      }
    });

    socket.on("ride_confirmed", (data) => {
      if (data.booking_id == bookingId) {
        setDriver(data.driver);
        setBookingStatus("ACCEPTED");
        Alert.alert("Ride Accepted", `${data.driver.name} is on the way.`);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handlePayment = async () => {
    try {
      setPaymentLoading(true);

      // Calculate distance properly, but for now we fallback to standard if 0
      const distKm = distanceRemaining > 0 ? distanceRemaining : 5.0;
      // Need ambulance type. We can default to BLS if not passed in route, or ideally passed.
      const ambType = route.params?.ambulanceType || "BLS";

      const response = await createPaymentIntent(bookingId, distKm, ambType);

      if (response.error) {
        Alert.alert("Payment Error", response.error);
        setPaymentLoading(false);
        return;
      }

      const { clientSecret, amount } = response;
      setPaymentAmount(amount);

      const initSheet = await initPaymentSheet({
        merchantDisplayName: "MediResQ",
        paymentIntentClientSecret: clientSecret,
        defaultBillingDetails: {
          name: profile?.name || "User",
        },
      });

      if (initSheet.error) {
        Alert.alert("Payment Error", initSheet.error.message);
        setPaymentLoading(false);
        return;
      }

      const presentSheet = await presentPaymentSheet();
      if (presentSheet.error) {
        Alert.alert("Payment Error", presentSheet.error.message);
        setPaymentLoading(false);
      } else {
        Alert.alert(
          "Payment Successful",
          "Your ride has been paid for. Stay safe!",
        );
        setShowPayment(false);
        setActiveEmergency(null);
        navigation.navigate("Main");
      }
    } catch (e: any) {
      Alert.alert("Payment Error", e.message || "Something went wrong.");
      setPaymentLoading(false);
    }
  };

  const handleChangeDestination = async (hosp: any) => {
    setShowHospitalsModal(false);
    if (!bookingId) return;
    try {
      // Attempt to refine the OpenStreetMap coordinate with Google's native geocoder
      // using the highly accurate userState (e.g. "Kolkata, West Bengal")
      try {
        const exactCoords = await Location.geocodeAsync(
          `${hosp.name}, ${userState}`,
        );
        if (exactCoords && exactCoords.length > 0) {
          hosp.latitude = exactCoords[0].latitude;
          hosp.longitude = exactCoords[0].longitude;
        }
      } catch (e) {
        console.log("Geocode refinement failed for", hosp.name);
      }

      // Pass the complete hosp object so the backend can emit it dynamically
      await updateBookingDestination(bookingId, hosp.id, hosp);

      // Optimistic UI Update: instantly apply the new destination coordinates
      const newHospitalLoc = {
        latitude: hosp.latitude || hosp.location_lat,
        longitude: hosp.longitude || hosp.location_lon,
      };
      setHospitalLocation(newHospitalLoc);
      Alert.alert("Destination Updated", `Routing to ${hosp.name}`);
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Could not change destination");
    }
  };

  if (hasPermission === false) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <Text>Location permission required.</Text>
      </View>
    );
  }

  // Show loading state until location is fetched
  if (!patientLocation || !ambulanceLocation || !hospitalLocation) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <Text>Acquiring GPS Signal...</Text>
      </View>
    );
  }

  const isEnRouteToHospital = bookingStatus === "EN_ROUTE_TO_HOSPITAL";
  let etaDisplay =
    totalDuration > 0 ? `${Math.ceil(totalDuration)} mins` : "10 mins (Est.)";
  if (bookingStatus === "COMPLETED") {
    etaDisplay = "Arrived at Hospital";
  }

  const centerMap = () => {
    if (mapRef.current) {
      if (
        ambulanceLocation &&
        (bookingStatus === "ACCEPTED" ||
          bookingStatus === "EN_ROUTE_TO_HOSPITAL")
      ) {
        const dest =
          bookingStatus === "EN_ROUTE_TO_HOSPITAL"
            ? hospitalLocation
            : patientLocation;
        if (dest) {
          mapRef.current.fitToCoordinates([ambulanceLocation, dest], {
            edgePadding: { top: 100, right: 50, bottom: 350, left: 50 },
            animated: true,
          });
        }
      } else if (patientLocation) {
        mapRef.current.animateToRegion(
          {
            latitude: patientLocation.latitude,
            longitude: patientLocation.longitude,
            latitudeDelta: LATITUDE_DELTA,
            longitudeDelta: LONGITUDE_DELTA,
          },
          1000,
        );
      }
    }
  };

  return (
    <View style={styles.container}>
      {/* Map View */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={Platform.OS === "android" ? PROVIDER_GOOGLE : undefined}
        mapPadding={{ top: 0, right: 0, bottom: height * 0.35, left: 0 }}
        showsUserLocation={true}
        showsMyLocationButton={false}
        initialRegion={{
          ...patientLocation,
          latitudeDelta: LATITUDE_DELTA,
          longitudeDelta: LONGITUDE_DELTA,
        }}
      >
        {/* We rely on showsUserLocation for the patient dot, but keep a fallback just in case */}
        <Marker coordinate={patientLocation} title="You">
          <View style={styles.patientMarker}>
            <View style={styles.patientMarkerInner} />
          </View>
        </Marker>

        {/* Ambulance Marker */}
        <Marker coordinate={ambulanceLocation} title="Ambulance">
          <View style={styles.ambulanceMarker}>
            <Ionicons name="car" size={20} color={colors.surface} />
          </View>
        </Marker>

        {/* Hospital Marker */}
        <Marker coordinate={hospitalLocation} title="Hospital">
          <View style={styles.hospitalMarker}>
            <Ionicons name="business" size={20} color={colors.surface} />
          </View>
        </Marker>

        {/* Smooth Google Maps Directions Route */}
        {bookingStatus === "ACCEPTED" &&
        ambulanceLocation &&
        patientLocation ? (
          <MapViewDirections
            origin={ambulanceLocation}
            destination={patientLocation}
            apikey={process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || ""}
            strokeWidth={5}
            strokeColor={colors.primary}
            onReady={handleRouteReady}
            optimizeWaypoints={true}
          />
        ) : null}

        {bookingStatus === "EN_ROUTE_TO_HOSPITAL" &&
        ambulanceLocation &&
        hospitalLocation ? (
          <MapViewDirections
            origin={ambulanceLocation}
            destination={hospitalLocation}
            apikey={process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || ""}
            strokeWidth={5}
            strokeColor={colors.primary}
            onReady={handleRouteReady}
            optimizeWaypoints={true}
          />
        ) : null}
      </MapView>

      {/* Back Button Overlay */}
      <SafeAreaView style={styles.headerContainer} pointerEvents="box-none">
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
      </SafeAreaView>

      {/* Bottom Tracking Overlay */}
      <View
        style={[
          styles.bottomOverlay,
          { paddingBottom: Math.max(insets.bottom + 12, 24) },
        ]}
      >
        <TouchableOpacity
          style={styles.recenterBtn}
          onPress={centerMap}
          activeOpacity={0.8}
        >
          <View style={styles.recenterInner}>
            <Ionicons name="compass" size={30} color={colors.primary} />
          </View>
        </TouchableOpacity>

        <View style={styles.etaContainer}>
          <Text style={styles.etaTitle}>Estimated Arrival</Text>
          <Text style={styles.etaTime}>{etaDisplay}</Text>
        </View>

        <View style={styles.driverInfo}>
          <View style={styles.driverAvatar}>
            <Image
              source={{
                uri:
                  driver?.profile_image ||
                  driver?.avatarUrl ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(driver?.name || "Driver")}&background=1A365D&color=fff&size=150&bold=true`,
              }}
              style={{ width: "100%", height: "100%", borderRadius: 24 }}
            />
          </View>
          <View style={styles.driverDetails}>
            <Text style={styles.driverName}>
              {driver?.name || "Loading..."}
            </Text>
            <Text style={styles.driverStatus}>
              {isEnRouteToHospital
                ? "On the way to Hospital"
                : "On the way to Pickup"}
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 4,
                marginTop: 4,
              }}
            >
              <Ionicons
                name="star"
                size={12}
                color={colors.warning}
                style={{ marginRight: 4 }}
              />
              <Text style={styles.driverStatus}>
                {driver?.rating ? Number(driver.rating).toFixed(1) : "4.9"} •{" "}
                {driver?.experience_years || 5} Yrs Exp
              </Text>
            </View>
            <Text style={styles.driverLangs}>
              Speaks: {driver?.languages_known?.join(", ") || "English, Hindi"}
            </Text>
            <View style={[styles.plateBadge, { marginTop: 4 }]}>
              <Text style={styles.plateText}>
                {driver?.vehicle_no || "MH 12 AB 1234"}
              </Text>
            </View>
          </View>
          <TouchableOpacity style={styles.callButton}>
            <Ionicons name="call" size={20} color={colors.surface} />
          </TouchableOpacity>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.actionBtn, { flex: 1, marginRight: 8 }]}
            onPress={() => setShowHospitalsModal(true)}
          >
            <Ionicons
              name="business-outline"
              size={20}
              color={colors.primary}
            />
            <Text style={styles.actionBtnText}>Change Hospital</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, { flex: 1 }]}
            onPress={() =>
              Alert.alert("Share Link", "Tracking link copied to clipboard!")
            }
          >
            <Ionicons
              name="share-social-outline"
              size={20}
              color={colors.primary}
            />
            <Text style={styles.actionBtnText}>Share Status</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Change Hospital Modal Overlay */}
      {showHospitalsModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Change Destination</Text>

            <View style={styles.searchContainer}>
              <Ionicons name="search" size={20} color={colors.textMuted} />
              <TextInput
                style={styles.searchInput}
                placeholder={`Search hospitals in ${userState}...`}
                placeholderTextColor={colors.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            {loadingSearch ? (
              <ActivityIndicator
                size="large"
                color={colors.primary}
                style={{ marginVertical: 20 }}
              />
            ) : (
              <FlatList
                data={hospitalsList}
                keyExtractor={(item: any, index: number) =>
                  `${item.id}_${index}`
                }
                renderItem={({ item }: { item: any }) => {
                  let facilitiesList: string[] = [];
                  try {
                    facilitiesList =
                      typeof item.facilities === "string"
                        ? JSON.parse(item.facilities)
                        : item.facilities || [];
                  } catch (e) {}

                  return (
                    <TouchableOpacity
                      style={styles.hospItem}
                      onPress={() => handleChangeDestination(item)}
                    >
                      <Text style={styles.hospName}>{item.name}</Text>
                      <Text style={styles.hospAddress}>
                        {facilitiesList.slice(0, 2).join(", ")}
                      </Text>
                    </TouchableOpacity>
                  );
                }}
              />
            )}
            <TouchableOpacity
              style={styles.closeModalBtn}
              onPress={() => setShowHospitalsModal(false)}
            >
              <Text style={styles.closeModalText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Payment Overlay */}
      {showPayment && (
        <View style={styles.paymentOverlay}>
          <View style={styles.paymentCard}>
            <View style={styles.paymentHeader}>
              <Ionicons
                name="checkmark-circle"
                size={48}
                color={colors.success}
              />
              <Text style={styles.paymentTitle}>Trip Completed!</Text>
              <Text style={styles.paymentSubtitle}>
                You have successfully reached the destination.
              </Text>
            </View>

            <View style={styles.paymentFareBox}>
              <Text style={styles.paymentFareLabel}>Total Fare to Pay</Text>
              <Text style={styles.paymentFareValue}>
                {paymentAmount > 0 ? `₹${paymentAmount}` : "Calculating..."}
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.payButton, paymentLoading && { opacity: 0.7 }]}
              onPress={handlePayment}
              disabled={paymentLoading}
            >
              {paymentLoading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.payButtonText}>Pay Now</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.skipPayBtn}
              onPress={() => {
                setShowPayment(false);
                setActiveEmergency(null);
                navigation.navigate("Main");
              }}
            >
              <Text style={styles.skipPayText}>Pay Later (Cash)</Text>
            </TouchableOpacity>
          </View>
        </View>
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
  headerContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  backButton: {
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
    elevation: 3,
  },
  patientMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(33, 150, 243, 0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  patientMarkerInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#2196F3",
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
  hospitalMarker: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#0288D1", // Professional Medical Blue instead of Red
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
  recenterBtn: {
    position: "absolute",
    top: -76, // 56px height + 20px gap from the white box
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
  },
  recenterInner: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.7)", // Semi-transparent glass effect
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.5)",
  },
  bottomOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 15,
  },
  etaContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 20,
  },
  etaTitle: {
    fontSize: 16,
    color: colors.textMuted,
    fontWeight: "500",
  },
  etaTime: {
    fontSize: 28,
    fontWeight: "bold",
    color: colors.primary,
  },
  driverInfo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.background,
    padding: 16,
    borderRadius: 16,
    marginBottom: 20,
  },
  driverAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E3F2FD",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  driverDetails: {
    flex: 1,
  },
  paymentOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
  },
  paymentCard: {
    width: width * 0.85,
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  paymentHeader: {
    alignItems: "center",
    marginBottom: 20,
  },
  paymentTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
    marginTop: 12,
    marginBottom: 4,
  },
  paymentSubtitle: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: "center",
  },
  paymentFareBox: {
    width: "100%",
    backgroundColor: colors.background,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  paymentFareLabel: {
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: 4,
  },
  paymentFareValue: {
    fontSize: 32,
    fontWeight: "800",
    color: colors.text,
  },
  payButton: {
    width: "100%",
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  payButtonDisabled: {
    backgroundColor: colors.border,
  },
  payButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
  },
  skipPayBtn: {
    paddingVertical: 12,
  },
  skipPayText: {
    color: colors.textMuted,
    fontSize: 15,
    fontWeight: "600",
  },
  driverName: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 4,
  },
  driverStatus: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 4,
  },
  plateBadge: {
    backgroundColor: "#EEEEEE",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  plateText: {
    fontSize: 12,
    fontWeight: "bold",
    color: colors.text,
  },
  callButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.success,
    justifyContent: "center",
    alignItems: "center",
  },
  shareButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
  },
  shareText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
    marginLeft: 8,
  },
  driverLangs: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    backgroundColor: "#F5F5F5",
    borderRadius: 12,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
    marginLeft: 6,
  },
  modalOverlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 24,
    width: "85%",
    maxHeight: "80%",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: colors.text,
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    height: 40,
    marginLeft: 8,
    color: colors.text,
  },
  hospItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  hospName: {
    fontSize: 16,
    fontWeight: "bold",
    color: colors.text,
  },
  hospAddress: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },
  closeModalBtn: {
    marginTop: 16,
    paddingVertical: 12,
    alignItems: "center",
  },
  closeModalText: {
    fontSize: 16,
    color: colors.danger,
    fontWeight: "bold",
  },
});
