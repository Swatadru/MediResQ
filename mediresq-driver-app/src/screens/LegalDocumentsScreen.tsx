import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext, ThemeColors } from '../context/ThemeContext';

export default function LegalDocumentsScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { isDarkMode, colors } = useContext(ThemeContext);
  const styles = useStyles(colors, isDarkMode);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={[styles.headerTop, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity 
          style={styles.closeBtn} 
          activeOpacity={0.8}
          onPress={() => navigation.goBack()}
        >
          <View style={styles.glassCircle}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </View>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Legal Documents</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.documentCard}>
          <Text style={styles.docTitle}>Terms of Service</Text>
          <Text style={styles.docText}>
            Last updated: May 2026{'\n\n'}
            1. Acceptance of Terms: By accessing and using the MediResQ Driver platform, you agree to comply with all rules and regulations of emergency medical transport.{'\n\n'}
            2. Service Obligations: As a registered driver, you are expected to maintain your vehicle to ALS standards and remain on-call during your designated shifts. Failure to do so may result in account suspension.{'\n\n'}
            3. Privacy & HIPAA: Patient data handling is strictly regulated under HIPAA guidelines. Drivers must not share, photograph, or record any patient information outside of the official MediResQ application.{'\n\n'}
            4. Compensation: Fares are calculated dynamically based on distance, time, and medical severity priority. Payments are disbursed weekly.
          </Text>
        </View>

        <View style={styles.documentCard}>
          <Text style={styles.docTitle}>Privacy Policy</Text>
          <Text style={styles.docText}>
            Last updated: Jan 2026{'\n\n'}
            We collect location data to track ambulance ETA and route you effectively. This location data is shared with the hospital hub and the requesting user strictly during an active emergency request.{'\n\n'}
            Background location may be accessed to keep your status "Online" in the hub dashboard.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const useStyles = (colors: ThemeColors, isDarkMode: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background, 
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: 0.5,
  },
  closeBtn: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  glassCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.glassBackground,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 60,
  },
  documentCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDarkMode ? 0 : 0.02,
    shadowRadius: 8,
    elevation: isDarkMode ? 0 : 2,
  },
  docTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 16,
  },
  docText: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 24,
  },
});
