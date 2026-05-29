import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, FlatList, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useUser } from '../context/UserContext';
import { fetchTopDoctors } from '../services/api';
import { doctorsData } from '../data/doctors';
import { getDoctorImage } from '../utils/doctorImage';

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const { profile, activeEmergency, upcomingAppointments } = useUser();
  const [topDoctors, setTopDoctors] = useState<any[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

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
            onPress={() => navigation.navigate('Triage')}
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
              onPress={() => navigation.navigate('AmbulanceSelectionModal')}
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
                      source={getDoctorImage(item.name, item.id)}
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

    </SafeAreaView>
  );
}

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
  }
});
