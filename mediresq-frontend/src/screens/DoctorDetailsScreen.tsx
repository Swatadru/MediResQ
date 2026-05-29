import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { getDoctorImage } from '../utils/doctorImage';

const { width } = Dimensions.get('window');

export default function DoctorDetailsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { doctor } = route.params;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header & Image Profile Section */}
        <View style={styles.headerProfileContainer}>
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.favoriteButton}>
              <Ionicons name="heart-outline" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.imageContainer}>
            <Image 
              source={getDoctorImage(doctor.name, doctor.id)} 
              style={styles.profileImage} 
            />
          </View>
        </View>

        {/* Doctor Info Card */}
        <View style={styles.infoCard}>
          <Text style={styles.doctorName}>{doctor.name}</Text>
          <Text style={styles.doctorSpecialty}>{doctor.specialization}</Text>
          <Text style={styles.hospitalName}>
            <Ionicons name="business" size={14} color={colors.primary} /> {doctor.hospital}
          </Text>

          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <View style={styles.statIconContainer}>
                <Ionicons name="people" size={20} color={colors.primary} />
              </View>
              <Text style={styles.statValue}>1k+</Text>
              <Text style={styles.statLabel}>Patients</Text>
            </View>
            <View style={styles.statBox}>
              <View style={[styles.statIconContainer, { backgroundColor: '#FFF9C4' }]}>
                <Ionicons name="star" size={20} color="#F57F17" />
              </View>
              <Text style={styles.statValue}>{doctor.rating || '4.8'}</Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
            <View style={styles.statBox}>
              <View style={[styles.statIconContainer, { backgroundColor: '#E8F5E9' }]}>
                <Ionicons name="briefcase" size={20} color={colors.success} />
              </View>
              <Text style={styles.statValue}>{doctor.experience || 10}+ yrs</Text>
              <Text style={styles.statLabel}>Experience</Text>
            </View>
          </View>

          {/* About Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About Doctor</Text>
            <Text style={styles.aboutText}>
              {doctor.name} is a highly experienced {doctor.specialization} currently practicing at {doctor.hospital}. 
              With over {doctor.experience || 10} years of extensive medical experience, they have built a reputation for providing compassionate, evidence-based care to patients.
            </Text>
          </View>

          {/* Working Hours */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Working Hours</Text>
            <View style={styles.hoursRow}>
              <Text style={styles.hoursDay}>Mon - Sat</Text>
              <Text style={styles.hoursTime}>09:00 AM - 05:00 PM</Text>
            </View>
          </View>

          {/* Consultation Fee */}
          <View style={styles.feeContainer}>
            <Text style={styles.feeLabel}>Consultation Fee</Text>
            <Text style={styles.feeValue}>₹{doctor.fees || 800}</Text>
          </View>
        </View>

      </ScrollView>

      {/* Floating Book Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity 
          style={styles.bookButton} 
          onPress={() => navigation.navigate('AppointmentBookingModal', { doctor })}
        >
          <Text style={styles.bookButtonText}>Book Appointment</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  headerProfileContainer: {
    backgroundColor: '#E3F2FD',
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    paddingBottom: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  topBar: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  backButton: {
    backgroundColor: 'rgba(255,255,255,0.7)',
    padding: 8,
    borderRadius: 12,
  },
  favoriteButton: {
    backgroundColor: 'rgba(255,255,255,0.7)',
    padding: 8,
    borderRadius: 12,
  },
  imageContainer: {
    marginTop: 10,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: colors.surface,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 70,
  },
  infoCard: {
    padding: 24,
    marginTop: 10,
  },
  doctorName: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center',
  },
  doctorSpecialty: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 6,
  },
  hospitalName: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 30,
    marginBottom: 10,
  },
  statBox: {
    backgroundColor: colors.surface,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 20,
    alignItems: 'center',
    width: (width - 70) / 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  section: {
    marginTop: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
  },
  aboutText: {
    fontSize: 14,
    color: colors.textMuted,
    lineHeight: 22,
  },
  hoursRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 1,
  },
  hoursDay: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  hoursTime: {
    fontSize: 15,
    color: colors.primary,
    fontWeight: 'bold',
  },
  feeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 30,
    backgroundColor: colors.surface,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E3F2FD',
  },
  feeLabel: {
    fontSize: 16,
    color: colors.textMuted,
    fontWeight: '500',
  },
  feeValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    backgroundColor: colors.surface,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: 30, // For home indicator on iOS
  },
  bookButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  bookButtonText: {
    color: colors.surface,
    fontSize: 18,
    fontWeight: 'bold',
  },
});
