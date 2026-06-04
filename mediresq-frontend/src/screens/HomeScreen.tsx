import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, FlatList, ActivityIndicator, Image, TextInput, Keyboard, Modal, Dimensions, Platform, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useUser } from '../context/UserContext';
import { fetchTopDoctors, searchPlaces, getPlaceDetails } from '../services/api';
import type { PlaceSuggestion, PlaceDetails } from '../services/api';
import { doctorsData } from '../data/doctors';
import { getDoctorImage } from '../utils/doctorImage';
import * as Location from 'expo-location';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// ==========================================
// TypeScript Interfaces
// ==========================================

interface LatLng {
  latitude: number;
  longitude: number;
}

interface LocationSelection {
  placeId: string;
  name: string;
  address: string;
  coords: LatLng;
}

interface DoctorItem {
  id: string | number;
  name: string;
  specialization: string;
  rating?: number;
  hospital?: string;
}

// ==========================================
// LocationPickerSheet Component
// ==========================================

interface LocationPickerSheetProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (pickup: LocationSelection, dropoff: LocationSelection) => void;
  userGpsCoords: LatLng | null;
}

function LocationPickerSheet({ visible, onClose, onConfirm, userGpsCoords }: LocationPickerSheetProps) {
  // Pickup state
  const [pickupText, setPickupText] = useState('');
  const [pickupSelection, setPickupSelection] = useState<LocationSelection | null>(null);
  const [pickupSuggestions, setPickupSuggestions] = useState<PlaceSuggestion[]>([]);
  const [showPickupSuggestions, setShowPickupSuggestions] = useState(false);
  const [pickupLoading, setPickupLoading] = useState(false);

  // Dropoff state
  const [dropoffText, setDropoffText] = useState('');
  const [dropoffSelection, setDropoffSelection] = useState<LocationSelection | null>(null);
  const [dropoffSuggestions, setDropoffSuggestions] = useState<PlaceSuggestion[]>([]);
  const [showDropoffSuggestions, setShowDropoffSuggestions] = useState(false);
  const [dropoffLoading, setDropoffLoading] = useState(false);

  const [activeField, setActiveField] = useState<'pickup' | 'dropoff' | null>(null);
  const pickupSearchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dropoffSearchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reset state when modal opens
  useEffect(() => {
    if (visible) {
      setPickupText('');
      setPickupSelection(null);
      setPickupSuggestions([]);
      setShowPickupSuggestions(false);
      setDropoffText('');
      setDropoffSelection(null);
      setDropoffSuggestions([]);
      setShowDropoffSuggestions(false);
      setActiveField(null);
    }
  }, [visible]);

  // Debounced pickup search via backend Google Places proxy
  const searchPickupLocation = useCallback((text: string) => {
    if (pickupSearchTimer.current) clearTimeout(pickupSearchTimer.current);
    if (!text || text.length < 3) {
      setPickupSuggestions([]);
      setShowPickupSuggestions(false);
      return;
    }
    pickupSearchTimer.current = setTimeout(async () => {
      try {
        setPickupLoading(true);
        const lat = userGpsCoords?.latitude ?? 22.5726;
        const lng = userGpsCoords?.longitude ?? 88.3639;
        const results = await searchPlaces(text, lat, lng);
        setPickupSuggestions(results);
        setShowPickupSuggestions(results.length > 0);
      } catch (e) {
        console.warn('Pickup search error:', e);
      } finally {
        setPickupLoading(false);
      }
    }, 400);
  }, [userGpsCoords]);

  // Debounced dropoff search (hospital-only) via backend Google Places proxy
  const searchDropoffLocation = useCallback((text: string) => {
    if (dropoffSearchTimer.current) clearTimeout(dropoffSearchTimer.current);
    if (!text || text.length < 3) {
      setDropoffSuggestions([]);
      setShowDropoffSuggestions(false);
      return;
    }
    dropoffSearchTimer.current = setTimeout(async () => {
      try {
        setDropoffLoading(true);
        const lat = userGpsCoords?.latitude ?? 22.5726;
        const lng = userGpsCoords?.longitude ?? 88.3639;
        const results = await searchPlaces(text, lat, lng, 'hospital');
        setDropoffSuggestions(results);
        setShowDropoffSuggestions(results.length > 0);
      } catch (e) {
        console.warn('Dropoff search error:', e);
      } finally {
        setDropoffLoading(false);
      }
    }, 400);
  }, [userGpsCoords]);

  // Use current GPS location for pickup
  const handleUseCurrentLocation = async () => {
    try {
      setPickupLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPickupText('Location permission denied');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const coords: LatLng = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };

      // Reverse geocode to get address
      let addressText = 'Current Location';
      try {
        const geocode = await Location.reverseGeocodeAsync(coords);
        if (geocode && geocode.length > 0) {
          const addr = geocode[0];
          const parts = [addr.name, addr.street, addr.city].filter(Boolean);
          addressText = parts.join(', ') || 'Current Location';
        }
      } catch {
        // Keep default
      }

      setPickupText(addressText);
      setPickupSelection({
        placeId: 'current_location',
        name: addressText,
        address: addressText,
        coords,
      });
      setShowPickupSuggestions(false);
    } catch (e) {
      console.warn('Location error:', e);
      setPickupText('Could not get location');
    } finally {
      setPickupLoading(false);
    }
  };

  // Select a pickup suggestion → resolve to coordinates
  const handleSelectPickup = async (item: PlaceSuggestion) => {
    setPickupText(item.name);
    setShowPickupSuggestions(false);
    Keyboard.dismiss();

    // If coordinates are embedded (Nominatim fallback), use directly
    if (item.latitude != null && item.longitude != null) {
      setPickupSelection({
        placeId: item.placeId,
        name: item.name,
        address: item.address,
        coords: { latitude: item.latitude, longitude: item.longitude },
      });
      return;
    }

    // Otherwise resolve coordinates via Place Details (Google Places)
    const details = await getPlaceDetails(item.placeId);
    if (details) {
      setPickupSelection({
        placeId: details.placeId,
        name: details.name,
        address: details.address,
        coords: { latitude: details.latitude, longitude: details.longitude },
      });
    }
  };

  // Select a dropoff suggestion → resolve to coordinates
  const handleSelectDropoff = async (item: PlaceSuggestion) => {
    setDropoffText(item.name);
    setShowDropoffSuggestions(false);
    Keyboard.dismiss();

    // If coordinates are embedded (Nominatim fallback), use directly
    if (item.latitude != null && item.longitude != null) {
      setDropoffSelection({
        placeId: item.placeId,
        name: item.name,
        address: item.address,
        coords: { latitude: item.latitude, longitude: item.longitude },
      });
      return;
    }

    // Otherwise resolve coordinates via Place Details (Google Places)
    const details = await getPlaceDetails(item.placeId);
    if (details) {
      setDropoffSelection({
        placeId: details.placeId,
        name: details.name,
        address: details.address,
        coords: { latitude: details.latitude, longitude: details.longitude },
      });
    }
  };

  const canConfirm = pickupSelection !== null && dropoffSelection !== null;

  const handleConfirmPress = () => {
    if (pickupSelection && dropoffSelection) {
      onConfirm(pickupSelection, dropoffSelection);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={sheetStyles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          {/* Header */}
          <View style={sheetStyles.header}>
            <TouchableOpacity onPress={onClose} style={sheetStyles.closeBtn}>
              <Ionicons name="close" size={26} color={colors.text} />
            </TouchableOpacity>
            <Text style={sheetStyles.headerTitle}>Set Locations</Text>
            <View style={{ width: 40 }} />
          </View>

          <ScrollView
            style={sheetStyles.scrollBody}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Pickup Section */}
            <View style={sheetStyles.fieldSection}>
              <View style={sheetStyles.fieldLabelRow}>
                <View style={sheetStyles.dotGreen} />
                <Text style={sheetStyles.fieldLabel}>Pickup Location</Text>
              </View>
              <View style={sheetStyles.inputRow}>
                <TextInput
                  style={sheetStyles.input}
                  placeholder="Search pickup location..."
                  placeholderTextColor={colors.textMuted}
                  value={pickupText}
                  onChangeText={(text) => {
                    setPickupText(text);
                    setPickupSelection(null);
                    setActiveField('pickup');
                    searchPickupLocation(text);
                  }}
                  onFocus={() => setActiveField('pickup')}
                />
                <TouchableOpacity
                  style={sheetStyles.locateBtn}
                  onPress={handleUseCurrentLocation}
                  activeOpacity={0.7}
                >
                  {pickupLoading ? (
                    <ActivityIndicator size="small" color={colors.primary} />
                  ) : (
                    <Ionicons name="locate" size={20} color={colors.primary} />
                  )}
                </TouchableOpacity>
              </View>
              {pickupSelection && (
                <View style={sheetStyles.selectedBadge}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                  <Text style={sheetStyles.selectedText} numberOfLines={1}>{pickupSelection.name}</Text>
                </View>
              )}
            </View>

            {/* Pickup Suggestions */}
            {showPickupSuggestions && activeField === 'pickup' && pickupSuggestions.length > 0 && (
              <View style={sheetStyles.suggestionsBox}>
                {pickupSuggestions.map((item) => (
                  <TouchableOpacity
                    key={item.placeId}
                    style={sheetStyles.suggestionRow}
                    onPress={() => handleSelectPickup(item)}
                  >
                    <Ionicons name="location-outline" size={18} color={colors.textMuted} style={{ marginRight: 12 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={sheetStyles.suggestionName} numberOfLines={1}>{item.name}</Text>
                      <Text style={sheetStyles.suggestionAddr} numberOfLines={1}>{item.address}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Connector Line */}
            <View style={sheetStyles.connectorLine}>
              <View style={sheetStyles.connectorDash} />
            </View>

            {/* Dropoff Section */}
            <View style={sheetStyles.fieldSection}>
              <View style={sheetStyles.fieldLabelRow}>
                <View style={sheetStyles.dotRed} />
                <Text style={sheetStyles.fieldLabel}>Drop-off Hospital</Text>
              </View>
              <View style={sheetStyles.inputRow}>
                <TextInput
                  style={sheetStyles.input}
                  placeholder="Search hospitals near you..."
                  placeholderTextColor={colors.textMuted}
                  value={dropoffText}
                  onChangeText={(text) => {
                    setDropoffText(text);
                    setDropoffSelection(null);
                    setActiveField('dropoff');
                    searchDropoffLocation(text);
                  }}
                  onFocus={() => setActiveField('dropoff')}
                />
                {dropoffLoading && (
                  <ActivityIndicator size="small" color={colors.primary} style={{ marginRight: 8 }} />
                )}
                {dropoffSelection && (
                  <Ionicons name="checkmark-circle" size={20} color={colors.success} style={{ marginRight: 8 }} />
                )}
              </View>
              {dropoffSelection && (
                <View style={sheetStyles.selectedBadge}>
                  <Ionicons name="medical" size={14} color={colors.danger} />
                  <Text style={sheetStyles.selectedText} numberOfLines={1}>{dropoffSelection.name}</Text>
                </View>
              )}
            </View>

            {/* Dropoff Suggestions */}
            {showDropoffSuggestions && activeField === 'dropoff' && dropoffSuggestions.length > 0 && (
              <View style={sheetStyles.suggestionsBox}>
                {dropoffSuggestions.map((item) => (
                  <TouchableOpacity
                    key={item.placeId}
                    style={sheetStyles.suggestionRow}
                    onPress={() => handleSelectDropoff(item)}
                  >
                    <Ionicons name="business-outline" size={18} color={colors.primary} style={{ marginRight: 12 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={sheetStyles.suggestionName} numberOfLines={1}>{item.name}</Text>
                      <Text style={sheetStyles.suggestionAddr} numberOfLines={1}>{item.address}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Spacer for keyboard */}
            <View style={{ height: 100 }} />
          </ScrollView>

          {/* Confirm Button */}
          <View style={sheetStyles.footer}>
            <TouchableOpacity
              style={[sheetStyles.confirmBtn, !canConfirm && sheetStyles.confirmBtnDisabled]}
              disabled={!canConfirm}
              onPress={handleConfirmPress}
              activeOpacity={0.8}
            >
              <Ionicons name="medical" size={20} color={colors.surface} style={{ marginRight: 8 }} />
              <Text style={sheetStyles.confirmBtnText}>
                {canConfirm ? 'Confirm & Proceed' : 'Select Both Locations'}
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

// ==========================================
// HomeScreen Component
// ==========================================

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const { profile, activeEmergency, upcomingAppointments } = useUser();
  const [topDoctors, setTopDoctors] = useState<DoctorItem[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  // Location sheet visibility
  const [showLocationSheet, setShowLocationSheet] = useState(false);

  // User's GPS coordinates (fetched once on mount for biasing)
  const [userGpsCoords, setUserGpsCoords] = useState<LatLng | null>(null);

  // Fetch user GPS on mount for SOS fallback and search biasing
  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          setUserGpsCoords({
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
          });
        }
      } catch (e) {
        console.warn('GPS fetch on mount failed:', e);
      }
    })();
  }, []);

  useEffect(() => {
    const loadTopDoctors = async () => {
      try {
        const docs = await fetchTopDoctors();
        if (docs && docs.length > 0) {
          setTopDoctors(docs);
        } else {
          // Fallback to local data if backend fails or returns empty
          const localTopDocs = [...doctorsData]
            .sort((a, b) => (b.rating || 0) - (a.rating || 0))
            .slice(0, 10);
          setTopDoctors(localTopDocs);
        }
      } catch (err) {
        console.error("Failed to load top doctors:", err);
        const localTopDocs = [...doctorsData]
          .sort((a, b) => (b.rating || 0) - (a.rating || 0))
          .slice(0, 10);
        setTopDoctors(localTopDocs);
      } finally {
        setLoadingDoctors(false);
      }
    };

    loadTopDoctors();
  }, []);

  // Called when user confirms both locations in the sheet
  const handleLocationConfirm = (pickup: LocationSelection, dropoff: LocationSelection) => {
    setShowLocationSheet(false);
    navigation.navigate('Triage', {
      pickupLocation: pickup.coords,
      dropoffHospital: {
        id: dropoff.placeId,
        name: dropoff.name,
        latitude: dropoff.coords.latitude,
        longitude: dropoff.coords.longitude,
      },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {profile?.name?.split(' ')[0] || 'Guest'}</Text>
            <Text style={styles.subtitle}>How are you feeling today?</Text>
          </View>
          <TouchableOpacity style={styles.profileIcon} onPress={() => navigation.navigate('Profile')}>
            {profile?.profile_image ? (
              <Image source={{ uri: profile.profile_image }} style={styles.headerAvatar} />
            ) : (
              <Ionicons name="person-circle" size={40} color={colors.primary} />
            )}
          </TouchableOpacity>
        </View>

        {/* SOS Button Area */}
        <View style={styles.sosContainer}>
          <TouchableOpacity
            style={styles.sosOuterCircle}
            onPress={() => navigation.navigate('Triage', {
              pickupLocation: userGpsCoords,
              dropoffHospital: null,
            })}
            activeOpacity={0.7}
          >
            <View style={styles.sosInnerCircle}>
              <Text style={styles.sosText}>SOS</Text>
              <Text style={styles.sosSubText}>Press & Hold</Text>
            </View>
          </TouchableOpacity>
          <Text style={styles.sosHelpText}>In case of medical emergency</Text>
        </View>

        {/* Quick Actions Grid */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionGrid}>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => setShowLocationSheet(true)}
            >
              <View style={[styles.iconBox, { backgroundColor: colors.dangerLight }]}>
                <Ionicons name="medical" size={28} color={colors.danger} />
              </View>
              <Text style={styles.actionText}>Book{"\n"}Ambulance</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => navigation.navigate('Hospitals')}
            >
              <View style={[styles.iconBox, { backgroundColor: colors.primaryLight }]}>
                <Ionicons name="business" size={28} color={colors.primary} />
              </View>
              <Text style={styles.actionText}>Find{"\n"}Hospital</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => navigation.navigate('SymptomChecker')}
            >
              <View style={[styles.iconBox, { backgroundColor: '#E8F5E9' }]}>
                <Ionicons name="body" size={28} color={colors.success} />
              </View>
              <Text style={styles.actionText}>Symptom{"\n"}Checker</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => navigation.navigate('EmergencyGuidanceChat')}
            >
              <View style={[styles.iconBox, { backgroundColor: '#E3F2FD' }]}>
                <Ionicons name="chatbubbles" size={28} color={colors.primary} />
              </View>
              <Text style={styles.actionText}>AI First-Aid{"\n"}Chatbot</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Upcoming Appointments */}
        {upcomingAppointments && upcomingAppointments.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Upcoming Appointments</Text>
            </View>
            {upcomingAppointments.map((appt: any) => (
              <TouchableOpacity 
                key={appt.id} 
                style={styles.appointmentCard}
                onPress={() => navigation.navigate('AppointmentDetailsModal', { appointment: appt })}
              >
                <View style={styles.appointmentDateBox}>
                  <Text style={styles.appointmentDateMonth}>{appt.date.split(' ')[2]}</Text>
                  <Text style={styles.appointmentDateDay}>{appt.date.split(' ')[1]}</Text>
                </View>
                <View style={styles.appointmentInfo}>
                  <Text style={styles.appointmentDoctorName}>Dr. {appt.doctor.name}</Text>
                  <Text style={styles.appointmentSpecialty}>{appt.doctor.specialization}</Text>
                  <View style={styles.appointmentTimeRow}>
                    <Ionicons name="time-outline" size={14} color={colors.primary} />
                    <Text style={styles.appointmentTime}>{appt.time}</Text>
                  </View>
                </View>
                <View style={styles.appointmentAction}>
                  <Ionicons name="videocam" size={18} color={colors.surface} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Top Specialists Carousel */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Top Specialists</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          {loadingDoctors ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={topDoctors}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.doctorCard}
                  activeOpacity={0.9}
                  onPress={() => navigation.navigate('DoctorDetails', { doctor: item })}
                >
                  <View style={styles.premiumImageContainer}>
                    <Image
                      source={getDoctorImage(item.name, String(item.id))}
                      style={styles.premiumAvatar}
                    />
                    <View style={styles.premiumRatingBadge}>
                      <Ionicons name="star" size={10} color="#FFF" />
                      <Text style={styles.premiumRatingText}>{item.rating?.toFixed(1)}</Text>
                    </View>
                  </View>

                  <View style={styles.premiumCardContent}>
                    <Text style={styles.premiumDoctorName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.premiumSpecialty} numberOfLines={1}>{item.specialization}</Text>

                    <View style={styles.premiumMetaRow}>
                      <View style={styles.premiumMetaItem}>
                        <Ionicons name="business" size={12} color={colors.primary} />
                        <Text style={styles.premiumMetaText} numberOfLines={1}>
                          {item.hospital?.split(' ')[0] || 'Hospital'}
                        </Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              )}
              contentContainerStyle={{ paddingRight: 20 }}
            />
          )}
        </View>

        {/* Active Emergency Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Active Emergency</Text>
          {activeEmergency ? (
            <TouchableOpacity
              style={styles.activeEmergencyCard}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('LiveMap', {
                hospital: activeEmergency.hospital,
                bookingId: activeEmergency.bookingId,
                driverId: activeEmergency.driverId
              })}
            >
              <View style={styles.activeEmergencyIconBox}>
                <Ionicons name="warning" size={28} color={colors.surface} />
              </View>
              <View style={styles.activeEmergencyContent}>
                <Text style={styles.activeEmergencyTitle}>{activeEmergency.status}</Text>
                <Text style={styles.activeEmergencySubtitle}>
                  {activeEmergency.ambulanceType} Ambulance • {activeEmergency.driverName}
                </Text>
                <Text style={styles.activeEmergencyDest} numberOfLines={1}>
                  To: {activeEmergency.hospital?.name || 'Nearest Hospital'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color={colors.danger} />
            </TouchableOpacity>
          ) : (
            <View style={styles.emptyStateCard}>
              <Ionicons name="checkmark-circle-outline" size={32} color={colors.textMuted} />
              <Text style={styles.emptyStateText}>No active emergencies</Text>
            </View>
          )}
        </View>

      </ScrollView>

      {/* Location Picker Bottom Sheet Modal */}
      <LocationPickerSheet
        visible={showLocationSheet}
        onClose={() => setShowLocationSheet(false)}
        onConfirm={handleLocationConfirm}
        userGpsCoords={userGpsCoords}
      />

    </SafeAreaView>
  );
}

// ==========================================
// HomeScreen Styles
// ==========================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 5,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 40,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 4,
  },
  profileIcon: {
    padding: 2,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  sosContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  sosOuterCircle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: colors.dangerLight,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.danger,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  sosInnerCircle: {
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sosText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: colors.surface,
  },
  sosSubText: {
    fontSize: 14,
    color: colors.surface,
    fontWeight: '600',
    marginTop: 4,
  },
  sosHelpText: {
    marginTop: 16,
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '500',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeAllText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  actionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  actionCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    width: '48%',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  emptyStateCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    marginTop: 12,
    color: colors.textMuted,
    fontSize: 14,
  },
  appointmentCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  appointmentDateBox: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  appointmentDateMonth: {
    fontSize: 10,
    fontWeight: 'bold',
    color: colors.primary,
    textTransform: 'uppercase',
  },
  appointmentDateDay: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
  },
  appointmentInfo: {
    flex: 1,
  },
  appointmentDoctorName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 2,
  },
  appointmentSpecialty: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 6,
  },
  appointmentTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  appointmentTime: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
    marginLeft: 4,
  },
  appointmentAction: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeEmergencyCard: {
    backgroundColor: '#FFF0F0',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFD6D6',
    shadowColor: colors.danger,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  activeEmergencyIconBox: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    shadowColor: colors.danger,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
  },
  activeEmergencyContent: {
    flex: 1,
  },
  activeEmergencyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.danger,
    marginBottom: 4,
  },
  activeEmergencySubtitle: {
    fontSize: 13,
    color: colors.text,
    fontWeight: '600',
    marginBottom: 2,
  },
  activeEmergencyDest: {
    fontSize: 12,
    color: colors.textMuted,
  },
  doctorCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    marginRight: 16,
    width: 160,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    overflow: 'hidden',
  },
  premiumImageContainer: {
    width: '100%',
    height: 120,
    position: 'relative',
    backgroundColor: '#E3F2FD',
  },
  premiumAvatar: {
    width: '100%',
    height: '100%',
  },
  premiumRatingBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  premiumRatingText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#FFF',
    marginLeft: 4,
  },
  premiumCardContent: {
    padding: 12,
  },
  premiumDoctorName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  premiumSpecialty: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
    marginBottom: 8,
  },
  premiumMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
  },
  premiumMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  premiumMetaText: {
    fontSize: 11,
    color: colors.textMuted,
    marginLeft: 4,
    fontWeight: '500',
    flex: 1,
  },
  floatingMicContainer: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    alignItems: 'center',
  },
  floatingMic: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  floatingMicActive: {
    backgroundColor: colors.danger,
    transform: [{ scale: 1.1 }],
  },
  recordingIndicator: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 8,
  },
  recordingText: {
    color: colors.surface,
    fontSize: 12,
    fontWeight: 'bold',
  },
});

// ==========================================
// LocationPickerSheet Styles
// ==========================================

const sheetStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  scrollBody: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  fieldSection: {
    marginBottom: 8,
  },
  fieldLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  fieldLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginLeft: 10,
  },
  dotGreen: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.success,
    borderWidth: 3,
    borderColor: '#E8F5E9',
  },
  dotRed: {
    width: 14,
    height: 14,
    borderRadius: 4,
    backgroundColor: colors.danger,
    borderWidth: 3,
    borderColor: colors.dangerLight,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: 14,
    height: 52,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    fontWeight: '500',
  },
  locateBtn: {
    padding: 6,
    marginLeft: 4,
  },
  selectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 8,
  },
  selectedText: {
    fontSize: 13,
    color: colors.text,
    fontWeight: '600',
    marginLeft: 6,
    flex: 1,
  },
  connectorLine: {
    alignItems: 'center',
    paddingVertical: 2,
    marginLeft: 6,
  },
  connectorDash: {
    width: 2,
    height: 28,
    backgroundColor: colors.border,
  },
  suggestionsBox: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  suggestionName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  suggestionAddr: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  footer: {
    padding: 20,
    paddingBottom: 30,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  confirmBtn: {
    backgroundColor: colors.danger,
    height: 56,
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.danger,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  confirmBtnDisabled: {
    backgroundColor: colors.border,
    shadowOpacity: 0,
    elevation: 0,
  },
  confirmBtnText: {
    color: colors.surface,
    fontSize: 17,
    fontWeight: 'bold',
  },
});
