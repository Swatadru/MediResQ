import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { fetchHospitalDoctors } from '../services/api';
import { doctorsData } from '../data/doctors';
import MapView, { Marker } from 'react-native-maps';

export default function HospitalDetailsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { hospital } = route.params;

  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const dbHospitalId = (hospital.id && hospital.id.length < 5) ? hospital.id : 1;
        const data = await fetchHospitalDoctors(dbHospitalId);
        
        if (data && data.length > 0) {
          setDoctors(data);
        } else {
          // Fallback
          const localDoctors = doctorsData.filter(d => {
            const dHosp = d.hospital.toLowerCase();
            const pName = hospital.name.toLowerCase();
            return dHosp.includes(pName) || pName.includes(dHosp);
          });
          setDoctors(localDoctors);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadDoctors();
  }, [hospital.id, hospital.name]);

  const renderDoctorCard = ({ item }: { item: any }) => (
    <View style={styles.doctorCard}>
      <View style={styles.doctorAvatar}>
        <Ionicons name="person" size={24} color={colors.primaryLight} />
      </View>
      <View style={styles.doctorInfo}>
        <Text style={styles.doctorName}>{item.name}</Text>
        <Text style={styles.doctorSpecialty}>{item.specialization}</Text>
        <View style={styles.doctorMeta}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="star" size={12} color={colors.warning} />
            <Text style={{ fontSize: 12, color: colors.warning, fontWeight: 'bold', marginLeft: 4 }}>{item.rating || '4.5'}</Text>
          </View>
          <Text style={styles.doctorExperience}>{item.experience || '10+'} yrs exp</Text>
          <Text style={styles.doctorFees}>₹{item.fees || '800'}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Facility Details</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Map Preview */}
        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            initialRegion={{
              latitude: hospital.latitude || 22.5726,
              longitude: hospital.longitude || 88.3639,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
            scrollEnabled={false}
            zoomEnabled={false}
          >
            {hospital.latitude && hospital.longitude && (
              <Marker
                coordinate={{ latitude: hospital.latitude, longitude: hospital.longitude }}
                title={hospital.name}
              />
            )}
          </MapView>
        </View>

        {/* Hospital Info */}
        <View style={styles.hospitalInfoCard}>
          <Text style={styles.hospitalName}>{hospital.name}</Text>
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={16} color={colors.warning} />
            <Text style={styles.ratingText}>4.8 Rating</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="location" size={16} color={colors.primary} />
            <Text style={styles.infoText}>{hospital.distance} km away</Text>
          </View>

          <View style={styles.bedInfoContainer}>
            <View style={[styles.bedBadge, hospital.available_icu > 0 ? styles.bedBadgeAvailable : styles.bedBadgeUnavailable]}>
              <Text style={[styles.bedBadgeText, hospital.available_icu > 0 ? styles.bedTextAvailable : styles.bedTextUnavailable]}>
                ICU Beds: {hospital.available_icu || 0}
              </Text>
            </View>
            <View style={[styles.bedBadge, hospital.available_oxygen > 0 ? styles.bedBadgeAvailable : styles.bedBadgeUnavailable]}>
              <Text style={[styles.bedBadgeText, hospital.available_oxygen > 0 ? styles.bedTextAvailable : styles.bedTextUnavailable]}>
                Oxygen Beds: {hospital.available_oxygen || 0}
              </Text>
            </View>
            <View style={[styles.bedBadge, hospital.available_general > 0 ? styles.bedBadgeAvailable : styles.bedBadgeUnavailable]}>
              <Text style={[styles.bedBadgeText, hospital.available_general > 0 ? styles.bedTextAvailable : styles.bedTextUnavailable]}>
                General Beds: {hospital.available_general || 0}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.bookingButton, hospital.available_icu === 0 && styles.bookingButtonDisabled]}
            disabled={hospital.available_icu === 0}
            onPress={() => navigation.navigate('AmbulanceSelectionModal', { hospital })}
          >
            <Ionicons name="medkit" size={20} color={colors.surface} style={{ marginRight: 8 }} />
            <Text style={styles.bookingButtonText}>
              {hospital.available_icu > 0 ? 'Emergency Booking' : 'Currently Unavailable'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Available Doctors */}
        <View style={styles.doctorsSection}>
          <Text style={styles.sectionTitle}>Available Doctors at this Facility</Text>

          {loading ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />
          ) : doctors.length === 0 ? (
            <View style={styles.emptyDoctors}>
              <Text style={styles.emptyDoctorsText}>No doctors currently listed for this facility.</Text>
            </View>
          ) : (
            <FlatList
              data={doctors}
              keyExtractor={(item) => item.id.toString()}
              renderItem={renderDoctorCard}
              scrollEnabled={false} // Since we're inside a ScrollView
            />
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  mapContainer: {
    height: 180,
    width: '100%',
    backgroundColor: '#E3F2FD',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  hospitalInfoCard: {
    backgroundColor: colors.surface,
    marginHorizontal: 20,
    marginTop: -20,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  hospitalName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  ratingText: {
    marginLeft: 4,
    color: colors.warning,
    fontWeight: 'bold',
    fontSize: 14,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    marginLeft: 8,
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: '500',
  },
  bedInfoContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    marginBottom: 12,
    gap: 8,
  },
  bedBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  bedBadgeAvailable: {
    backgroundColor: '#E8F5E9',
    borderColor: '#81C784',
  },
  bedBadgeUnavailable: {
    backgroundColor: '#FFEBEE',
    borderColor: '#E57373',
  },
  bedBadgeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  bedTextAvailable: {
    color: '#2E7D32',
  },
  bedTextUnavailable: {
    color: '#C62828',
  },
  bookingButton: {
    flexDirection: 'row',
    backgroundColor: colors.danger,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  bookingButtonDisabled: {
    backgroundColor: colors.border,
  },
  bookingButtonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: 'bold',
  },
  doctorsSection: {
    marginTop: 30,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },
  emptyDoctors: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
  },
  emptyDoctorsText: {
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  doctorCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
    alignItems: 'center',
  },
  doctorAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  doctorInfo: {
    flex: 1,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  doctorSpecialty: {
    fontSize: 14,
    color: colors.secondary,
    marginTop: 2,
  },
  doctorMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  doctorExperience: {
    fontSize: 12,
    color: colors.textMuted,
  },
  doctorFees: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.primary,
  },
});
