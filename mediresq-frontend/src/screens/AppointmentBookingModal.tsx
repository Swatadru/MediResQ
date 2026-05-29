import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { getDoctorImage } from '../utils/doctorImage';
import { useUser } from '../context/UserContext';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const generateDates = () => {
  const dates = [];
  const today = new Date();
  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i + 1); // Start from tomorrow
    dates.push({
      fullDate: `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`,
      dayName: DAYS[d.getDay()],
      dayNumber: d.getDate(),
      monthName: MONTHS[d.getMonth()],
      id: i.toString()
    });
  }
  return dates;
};

const ALL_SLOTS = ['09:00 AM', '10:00 AM', '11:30 AM', '01:00 PM', '02:00 PM', '03:30 PM', '05:00 PM', '06:30 PM'];

export default function AppointmentBookingModal() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const doctor = route.params?.doctor;
  const { addAppointment } = useUser();

  const [dates] = useState(generateDates());
  const [selectedDate, setSelectedDate] = useState(dates[0]);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Dynamic slots based on the selected date to simulate availability
  const availableSlots = ALL_SLOTS.filter((_, i) => (i + selectedDate.dayNumber) % 3 !== 0);

  const handleBook = () => {
    if (!selectedTime) return;
    
    setIsBooking(true);
    // Simulate network delay for booking payment & confirmation
    setTimeout(() => {
      addAppointment({
        id: Math.random().toString(),
        doctor: doctor,
        date: selectedDate.fullDate,
        time: selectedTime,
        status: 'Confirmed'
      });
      setIsBooking(false);
      setIsSuccess(true);
    }, 2000);
  };

  if (isSuccess) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.6)' }]}>
        <View style={styles.successModal}>
          <View style={styles.successIconBox}>
            <Ionicons name="checkmark-circle" size={80} color={colors.success} />
          </View>
          <Text style={styles.successTitle}>Booking Confirmed!</Text>
          <Text style={styles.successDesc}>
            Your appointment with {doctor?.name} is confirmed for {selectedDate.fullDate} at {selectedTime}.
          </Text>
          
          <TouchableOpacity 
            style={styles.doneButton}
            onPress={() => navigation.navigate('Main')}
          >
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.modalContent}>
        <View style={styles.dragHandle} />
        
        <View style={styles.header}>
          <Text style={styles.title}>Book Appointment</Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="close-circle" size={28} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Doctor Summary */}
          <View style={styles.doctorCard}>
            <Image 
              source={getDoctorImage(doctor?.name || '', doctor?.id || '')} 
              style={styles.doctorImage} 
            />
            <View style={styles.doctorInfo}>
              <Text style={styles.doctorName}>{doctor?.name}</Text>
              <Text style={styles.doctorSpecialty}>{doctor?.specialization}</Text>
              <Text style={styles.hospitalName}>
                <Ionicons name="business" size={12} color={colors.primary} /> {doctor?.hospital}
              </Text>
            </View>
          </View>

          {/* Date Selection */}
          <Text style={styles.sectionTitle}>Select Schedule</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            contentContainerStyle={styles.datesScroll}
          >
            {dates.map((dateObj) => (
              <TouchableOpacity 
                key={dateObj.id} 
                style={[
                  styles.dateCard,
                  selectedDate.id === dateObj.id && styles.dateCardSelected
                ]}
                onPress={() => {
                  setSelectedDate(dateObj);
                  setSelectedTime(null); // Reset time when date changes
                }}
              >
                <Text style={[
                  styles.dateMonth,
                  selectedDate.id === dateObj.id && styles.dateTextSelected
                ]}>{dateObj.monthName}</Text>
                <Text style={[
                  styles.dateDayNumber,
                  selectedDate.id === dateObj.id && styles.dateTextSelected
                ]}>{dateObj.dayNumber}</Text>
                <Text style={[
                  styles.dateDayName,
                  selectedDate.id === dateObj.id && styles.dateTextSelected
                ]}>{dateObj.dayName}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Time Slots */}
          <Text style={styles.sectionTitle}>Available Slots</Text>
          <View style={styles.slotsGrid}>
            {availableSlots.map((slot, index) => (
              <TouchableOpacity 
                key={index} 
                style={[
                  styles.slotCard, 
                  selectedTime === slot && styles.slotCardSelected
                ]}
                onPress={() => setSelectedTime(slot)}
              >
                <Text style={[
                  styles.slotText,
                  selectedTime === slot && styles.slotTextSelected
                ]}>{slot}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Pricing Details */}
          <View style={styles.receiptContainer}>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>Consultation Fee</Text>
              <Text style={styles.receiptValue}>₹{doctor?.fees || 800}</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={styles.receiptLabel}>Platform Fee</Text>
              <Text style={styles.receiptValue}>₹20</Text>
            </View>
            <View style={[styles.receiptRow, styles.receiptTotalRow]}>
              <Text style={styles.receiptTotalLabel}>Total Payable</Text>
              <Text style={styles.receiptTotalValue}>₹{(parseInt(doctor?.fees || 800) + 20)}</Text>
            </View>
          </View>
        </ScrollView>

        <TouchableOpacity 
          style={[
            styles.bookButton, 
            (!selectedTime || isBooking) && styles.bookButtonDisabled
          ]}
          disabled={!selectedTime || isBooking}
          onPress={handleBook}
        >
          {isBooking ? (
            <ActivityIndicator color={colors.surface} />
          ) : (
            <Text style={styles.bookButtonText}>Pay & Book Appointment</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 24,
    minHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 20,
  },
  dragHandle: {
    width: 40,
    height: 5,
    backgroundColor: colors.border,
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
  },
  doctorCard: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    marginBottom: 24,
    alignItems: 'center',
  },
  doctorImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  doctorInfo: {
    flex: 1,
  },
  doctorName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  doctorSpecialty: {
    fontSize: 14,
    color: colors.primary,
    marginTop: 2,
  },
  hospitalName: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
  },
  dateMonth: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 4,
  },
  dateDayNumber: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  dateDayName: {
    fontSize: 12,
    color: colors.textMuted,
  },
  dateTextSelected: {
    color: colors.surface,
  },
  datesScroll: {
    paddingBottom: 24,
    paddingRight: 20,
  },
  dateCard: {
    width: 70,
    height: 90,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  dateCardSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  slotCard: {
    width: '31%',
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  slotCardSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  slotText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  slotTextSelected: {
    color: colors.surface,
  },
  receiptContainer: {
    backgroundColor: '#F8F9FA',
    padding: 20,
    borderRadius: 16,
    marginBottom: 30,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  receiptLabel: {
    fontSize: 14,
    color: colors.textMuted,
  },
  receiptValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  receiptTotalRow: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginBottom: 0,
  },
  receiptTotalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  receiptTotalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.success,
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
  bookButtonDisabled: {
    backgroundColor: colors.border,
    shadowOpacity: 0,
  },
  bookButtonText: {
    color: colors.surface,
    fontSize: 18,
    fontWeight: 'bold',
  },
  successModal: {
    backgroundColor: colors.surface,
    margin: 24,
    padding: 30,
    borderRadius: 24,
    alignItems: 'center',
  },
  successIconBox: {
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
  },
  successDesc: {
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 30,
  },
  doneButton: {
    backgroundColor: colors.primary,
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  doneButtonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
