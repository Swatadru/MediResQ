import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../theme/colors";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useNavigation } from "@react-navigation/native";
import { KOLKATA_HOSPITALS } from "../data/kolkataHospitals";

const FILTERS = ["Nearest", "Available Beds", "Highest Rated", "Cashless"];

export default function HospitalListScreen() {
  const navigation = useNavigation<any>();
  const [activeFilter, setActiveFilter] = useState("Nearest");
  const [searchQuery, setSearchQuery] = useState("");
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [defaultHospitals, setDefaultHospitals] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [userState, setUserState] = useState("Maharashtra"); // Cache user's state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Ref for debouncing search
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    loadDefaultHospitals();
  }, []);

  const loadDefaultHospitals = async () => {
    try {
      setLoading(true);
      setError(null);

      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Location permission is required.");
        setLoading(false);
        return;
      }

      let location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const lat = location.coords.latitude;
      const lon = location.coords.longitude;

      let geocode = await Location.reverseGeocodeAsync({
        latitude: lat,
        longitude: lon,
      });
      if (geocode && geocode.length > 0) {
        const region = geocode[0].region || "West Bengal";
        const city = geocode[0].city || geocode[0].subregion || "Kolkata";
        setUserState(`${city}, ${region}`);
      }

      // Fetch nearby default hospitals (15km radius) to increase local cache size
      // Increased to 15000m to capture more hospitals for the real-time local search.
      const query = `[out:json][timeout:25];(nwr["amenity"="hospital"](around:15000,${lat},${lon});nwr["amenity"="clinic"](around:15000,${lat},${lon});nwr["healthcare"="nursing_home"](around:15000,${lat},${lon}););out center;`;
      const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Accept: "application/json",
          "User-Agent": "MediResQ-App/1.0",
        },
      });

      if (!response.ok) throw new Error(`Server returned ${response.status}`);
      const data = await response.json();

      const formattedHospitals = data.elements
        .filter((el: any) => el.tags && el.tags.name)
        .map((el: any, index: number) => {
          const hLat = parseFloat(el.lat || el.center?.lat);
          const hLon = parseFloat(el.lon || el.center?.lon);
          const dLat = (hLat - lat) * 111;
          const dLon = (hLon - lon) * 111 * Math.cos(lat * (Math.PI / 180));
          const distKm = Math.sqrt(dLat * dLat + dLon * dLon);

          return {
            id: el.id || index.toString(),
            name: el.tags.name,
            latitude: hLat,
            longitude: hLon,
            available_icu: Math.floor(Math.random() * 15),
            available_oxygen: Math.floor(Math.random() * 20),
            available_general: Math.floor(Math.random() * 50),
            distance: distKm.toFixed(1),
            facilities: [
              "Emergency",
              "24/7",
              el.tags.amenity === "clinic" ? "Clinic" : "Hospital",
            ],
          };
        })
        .sort(
          (a: any, b: any) => parseFloat(a.distance) - parseFloat(b.distance),
        )
        .slice(0, 200); // Increased local cache limit to 200

      const kolkataData = KOLKATA_HOSPITALS.map((h: any) => {
        const dLat = (h.latitude - lat) * 111;
        const dLon =
          (h.longitude - lon) * 111 * Math.cos(lat * (Math.PI / 180));
        const distKm = Math.sqrt(dLat * dLat + dLon * dLon);
        return {
          ...h,
          distance: distKm.toFixed(1),
          available_oxygen:
            h.available_oxygen ?? Math.floor(Math.random() * 20),
          available_general:
            h.available_general ?? Math.floor(Math.random() * 50),
        };
      });
      const allHospitals = [...kolkataData, ...formattedHospitals].sort(
        (a: any, b: any) => parseFloat(a.distance) - parseFloat(b.distance),
      );

      setDefaultHospitals(allHospitals);
      setHospitals(allHospitals.slice(0, 20));
    } catch (err: any) {
      setError(`Failed to load: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const performLiveSearch = async (text: string) => {
    try {
      setLoading(true);
      setError(null);

      let location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const userLat = location.coords.latitude;
      const userLon = location.coords.longitude;

      // Use Nominatim API for fuzzy search constrained to the user's state
      // This reliably catches names like "RG Kar" or "Narayana" regardless of strict OSM tagging
      // Increase limit to 40 so we have enough results to filter through
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(text)}, ${encodeURIComponent(userState)}&format=json&limit=40`;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Accept: "application/json",
          "User-Agent": "MediResQ-App/1.0",
        },
      });

      if (!response.ok) throw new Error("Search API failed");
      const rawData = await response.json();

      // Strict frontend filtering to ensure Nominatim doesn't return restaurants, hotels, or roads
      const validTypes = [
        "hospital",
        "clinic",
        "nursing_home",
        "doctors",
        "dentist",
        "pharmacy",
      ];

      const data = rawData.filter((el: any) => {
        // el.class can be 'amenity' (which includes restaurants) or 'healthcare'.
        // We only want it if class is explicitly 'healthcare', OR if the type is a specific medical type.
        const isHealthcare =
          el.class === "healthcare" || validTypes.includes(el.type);

        const hasMedicalName =
          el.display_name.toLowerCase().includes("hospital") ||
          el.display_name.toLowerCase().includes("clinic") ||
          el.display_name.toLowerCase().includes("medical") ||
          el.display_name.toLowerCase().includes("nursing");

        return isHealthcare || hasMedicalName;
      });

      const formattedHospitals = data
        .map((el: any, index: number) => {
          const hLat = parseFloat(el.lat);
          const hLon = parseFloat(el.lon);
          const dLat = (hLat - userLat) * 111;
          const dLon =
            (hLon - userLon) * 111 * Math.cos(userLat * (Math.PI / 180));
          const distKm = Math.sqrt(dLat * dLat + dLon * dLon);
          const namePart = el.name ? el.name : el.display_name.split(",")[0];

          return {
            id: el.place_id ? el.place_id.toString() : index.toString(),
            name: namePart,
            latitude: hLat,
            longitude: hLon,
            available_icu: Math.floor(Math.random() * 15),
            available_oxygen: Math.floor(Math.random() * 20),
            available_general: Math.floor(Math.random() * 50),
            distance: distKm.toFixed(1),
            facilities: [
              "Search Result",
              el.type === "hospital" ? "Hospital" : "Facility",
            ],
          };
        })
        .sort(
          (a: any, b: any) => parseFloat(a.distance) - parseFloat(b.distance),
        );

      const kolkataMatches = KOLKATA_HOSPITALS.filter((h: any) =>
        h.name.toLowerCase().includes(text.toLowerCase()),
      ).map((h: any) => {
        const dLat = (h.latitude - userLat) * 111;
        const dLon =
          (h.longitude - userLon) * 111 * Math.cos(userLat * (Math.PI / 180));
        const distKm = Math.sqrt(dLat * dLat + dLon * dLon);
        return {
          ...h,
          distance: distKm.toFixed(1),
          available_oxygen:
            h.available_oxygen ?? Math.floor(Math.random() * 20),
          available_general:
            h.available_general ?? Math.floor(Math.random() * 50),
        };
      });

      const allSearchHospitals = [
        ...kolkataMatches,
        ...formattedHospitals,
      ].sort(
        (a: any, b: any) => parseFloat(a.distance) - parseFloat(b.distance),
      );

      if (allSearchHospitals.length === 0) {
        setError(`No facilities found in ${userState} matching "${text}".`);
        setHospitals([]);
      } else {
        setHospitals(allSearchHospitals);
      }
    } catch (err: any) {
      setError(`Search failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (text: string) => {
    setSearchQuery(text);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (text.trim() === "") {
      setShowSuggestions(false);
      setHospitals(defaultHospitals.slice(0, 20));
      return;
    }

    // Fast local search for instant suggestions
    const localMatches = defaultHospitals.filter((h) =>
      h.name.toLowerCase().includes(text.toLowerCase()),
    );

    setSuggestions(localMatches.slice(0, 6)); // Top 6 suggestions
    setShowSuggestions(true);

    // Instantly update main list with local matches for a snappy feel
    setHospitals(localMatches);

    // If local search yields nothing, automatically fallback to a network search
    // after 1000ms of no typing. This prevents rate limits while still finding missing hospitals.
    if (localMatches.length === 0 && text.length > 2) {
      searchTimeoutRef.current = setTimeout(() => {
        performLiveSearch(text);
        setShowSuggestions(false);
      }, 1000);
    }
  };

  const renderHospitalCard = ({ item }: any) => {
    const tags = Array.isArray(item.facilities) ? item.facilities : [];

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.8}
        onPress={async () => {
          try {
            // Attempt to refine the OpenStreetMap coordinate with Google's native geocoder
            const exactCoords = await Location.geocodeAsync(
              `${item.name}, ${userState}`,
            );
            if (exactCoords && exactCoords.length > 0) {
              item.latitude = exactCoords[0].latitude;
              item.longitude = exactCoords[0].longitude;
            }
          } catch (e) {
            console.log("Geocode refinement failed for", item.name);
          }
          navigation.navigate("HospitalDetailsScreen", { hospital: item });
        }}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.hospitalName}>{item.name}</Text>
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={14} color={colors.warning} />
            <Text style={styles.ratingText}>4.5</Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.infoRow}>
            <Ionicons name="location" size={16} color={colors.primary} />
            <Text style={styles.infoText}>{item.distance} km away</Text>
          </View>
          <View style={styles.bedInfoContainer}>
            <View
              style={[
                styles.bedBadge,
                item.available_icu > 0
                  ? styles.bedBadgeAvailable
                  : styles.bedBadgeUnavailable,
              ]}
            >
              <Text
                style={[
                  styles.bedBadgeText,
                  item.available_icu > 0
                    ? styles.bedTextAvailable
                    : styles.bedTextUnavailable,
                ]}
              >
                ICU: {item.available_icu || 0}
              </Text>
            </View>
            <View
              style={[
                styles.bedBadge,
                item.available_oxygen > 0
                  ? styles.bedBadgeAvailable
                  : styles.bedBadgeUnavailable,
              ]}
            >
              <Text
                style={[
                  styles.bedBadgeText,
                  item.available_oxygen > 0
                    ? styles.bedTextAvailable
                    : styles.bedTextUnavailable,
                ]}
              >
                O2: {item.available_oxygen || 0}
              </Text>
            </View>
            <View
              style={[
                styles.bedBadge,
                item.available_general > 0
                  ? styles.bedBadgeAvailable
                  : styles.bedBadgeUnavailable,
              ]}
            >
              <Text
                style={[
                  styles.bedBadgeText,
                  item.available_general > 0
                    ? styles.bedTextAvailable
                    : styles.bedTextUnavailable,
                ]}
              >
                Gen: {item.available_general || 0}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.tagsContainer}>
          {tags.map((tag: string, index: number) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>

        <View style={styles.bookButton}>
          <Text style={styles.bookButtonText}>View Facility Details</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {searchQuery ? "Search Results" : "Nearby Hospitals"}
        </Text>
        <Text style={styles.subtitle}>
          {loading
            ? "Fetching region data..."
            : `Found ${hospitals.length} facilities`}
        </Text>
      </View>

      <View style={{ zIndex: 10, elevation: 10 }}>
        <View style={styles.searchContainer}>
          <Ionicons
            name="search"
            size={20}
            color={colors.textMuted}
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search any hospital in your region..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={handleSearch}
            onFocus={() => {
              if (searchQuery.trim() !== "") setShowSuggestions(true);
            }}
            returnKeyType="search"
            onSubmitEditing={() => {
              setShowSuggestions(false);
              performLiveSearch(searchQuery);
            }}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                setSearchQuery("");
                setShowSuggestions(false);
                setHospitals(defaultHospitals.slice(0, 20));
                if (searchTimeoutRef.current)
                  clearTimeout(searchTimeoutRef.current);
              }}
            >
              <Ionicons
                name="close-circle"
                size={20}
                color={colors.textMuted}
              />
            </TouchableOpacity>
          )}
        </View>

        {showSuggestions && suggestions.length > 0 && (
          <View style={styles.suggestionsContainer}>
            {suggestions.map((item, index) => (
              <TouchableOpacity
                key={item.id || index}
                style={[
                  styles.suggestionItem,
                  index === suggestions.length - 1 && { borderBottomWidth: 0 },
                ]}
                onPress={() => {
                  setSearchQuery(item.name);
                  setShowSuggestions(false);
                  setHospitals([item]);
                  if (searchTimeoutRef.current)
                    clearTimeout(searchTimeoutRef.current);
                }}
              >
                <Ionicons
                  name="location-outline"
                  size={18}
                  color={colors.textMuted}
                />
                <Text style={styles.suggestionText} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.suggestionDist}>{item.distance} km</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersScroll}
        >
          {FILTERS.map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterChip,
                activeFilter === filter && styles.filterChipActive,
              ]}
              onPress={() => setActiveFilter(filter)}
            >
              <Text
                style={[
                  styles.filterText,
                  activeFilter === filter && styles.filterTextActive,
                ]}
              >
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Content Area */}
      {loading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Fetching live data...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerContent}>
          <Ionicons name="alert-circle" size={48} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={loadDefaultHospitals}
          >
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={hospitals}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderHospitalCard}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.centerContent}>
              <Text style={styles.loadingText}>No hospitals found.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 5,
    paddingBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 4,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    marginHorizontal: 20,
    marginTop: 5,
    marginBottom: 15,
    paddingHorizontal: 15,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
  },
  filtersContainer: {
    height: 50,
    marginBottom: 10,
  },
  filtersScroll: {
    paddingHorizontal: 15,
    alignItems: "center",
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginHorizontal: 5,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.textMuted,
    fontWeight: "500",
    fontSize: 13,
  },
  filterTextActive: {
    color: colors.surface,
  },
  listContainer: {
    padding: 20,
    paddingTop: 0,
    paddingBottom: 40,
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    color: colors.textMuted,
    fontSize: 16,
  },
  errorText: {
    marginTop: 10,
    color: colors.danger,
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: colors.surface,
    fontWeight: "bold",
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  hospitalName: {
    fontSize: 18,
    fontWeight: "bold",
    color: colors.text,
    flex: 1,
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF9C4",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 10,
  },
  ratingText: {
    fontWeight: "bold",
    fontSize: 12,
    color: "#F57F17",
    marginLeft: 4,
  },
  cardBody: {
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  infoText: {
    marginLeft: 8,
    fontSize: 14,
    color: colors.textMuted,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 16,
  },
  bedInfoContainer: {
    flexDirection: "row",
    marginTop: 8,
    marginBottom: 4,
    gap: 8,
  },
  bedBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  bedBadgeAvailable: {
    backgroundColor: "#E8F5E9",
    borderColor: "#81C784",
  },
  bedBadgeUnavailable: {
    backgroundColor: "#FFEBEE",
    borderColor: "#E57373",
  },
  bedBadgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  bedTextAvailable: {
    color: "#2E7D32",
  },
  bedTextUnavailable: {
    color: "#C62828",
  },
  tag: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: "600",
  },
  bookButton: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  bookButtonText: {
    color: colors.surface,
    fontWeight: "bold",
    fontSize: 14,
  },
  suggestionsContainer: {
    position: "absolute",
    top: 60,
    left: 20,
    right: 20,
    backgroundColor: colors.surface,
    borderRadius: 12,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    maxHeight: 250,
  },
  suggestionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  suggestionText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: colors.text,
  },
  suggestionDist: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: "500",
  },
});
