import React, { useMemo, useState, memo } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SectionList, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { doctorsData, Doctor } from '../data/doctors';
import { getDoctorImage } from '../utils/doctorImage';
import { useNavigation } from '@react-navigation/native';

const DoctorCardItem = memo(({ item, onPress }: { item: Doctor, onPress: () => void }) => (
  <TouchableOpacity style={styles.cardContainer} activeOpacity={0.8} onPress={onPress}>
    <View style={styles.avatarContainer}>
      <Image source={getDoctorImage(item.name, item.id)} style={styles.avatarImage} />
    </View>
    <View style={styles.cardContent}>
      <Text style={styles.doctorName}>{item.name}</Text>
      <Text style={styles.specialization}>{item.specialization}</Text>
      <View style={styles.hospitalRow}>
        <Ionicons name="business" size={12} color={colors.textMuted} />
        <Text style={styles.hospitalName} numberOfLines={1}>{item.hospital}</Text>
      </View>
      <View style={styles.doctorMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="star" size={12} color={colors.warning} />
          <Text style={[styles.metaText, { color: colors.warning, fontWeight: 'bold' }]}>{item.rating}</Text>
        </View>
        <View style={styles.metaDot} />
        <Text style={styles.metaText}>{item.experience} yrs exp</Text>
        <View style={styles.metaDot} />
        <Text style={styles.metaText}>Age {item.age}</Text>
      </View>
    </View>
    <View style={styles.actionButton}>
      <Ionicons name="calendar-outline" size={20} color={colors.primary} />
    </View>
  </TouchableOpacity>
));

export default function DoctorsScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigation = useNavigation<any>();

  // Group doctors by hospital
  const groupedDoctors = useMemo(() => {
    const filtered = doctorsData.filter(d => 
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      d.specialization.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.hospital.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const grouped = filtered.reduce((acc, doctor) => {
      if (!acc[doctor.hospital]) {
        acc[doctor.hospital] = [];
      }
      acc[doctor.hospital].push(doctor);
      return acc;
    }, {} as Record<string, Doctor[]>);

    return Object.keys(grouped).map(hospital => ({
      title: hospital,
      data: grouped[hospital],
    }));
  }, [searchQuery]);

  const renderDoctorCard = ({ item }: { item: Doctor }) => (
    <DoctorCardItem 
      item={item} 
      onPress={() => navigation.navigate('DoctorDetails', { doctor: item })} 
    />
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Find a Doctor</Text>
      </View>
      
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={colors.textMuted} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search doctors, specialties, or hospitals..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor={colors.textMuted}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      <SectionList
        sections={groupedDoctors}
        keyExtractor={(item) => item.id}
        renderItem={renderDoctorCard}
        renderSectionHeader={({ section: { title } }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{title}</Text>
          </View>
        )}
        contentContainerStyle={styles.listContent}
        stickySectionHeadersEnabled={false}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        updateCellsBatchingPeriod={50}
        removeClippedSubviews={true}
      />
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
    paddingTop: 20,
    paddingBottom: 10,
    backgroundColor: colors.surface,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    height: 48,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    color: colors.text,
    fontSize: 16,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  sectionHeader: {
    marginTop: 16,
    marginBottom: 8,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primary,
  },
  cardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3.84,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  cardContent: {
    flex: 1,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  specialization: {
    fontSize: 14,
    color: colors.secondary,
    fontWeight: '500',
    marginBottom: 4,
  },
  hospitalRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hospitalName: {
    fontSize: 12,
    color: colors.textMuted,
    marginLeft: 4,
    flex: 1,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  doctorMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    color: colors.textMuted,
    marginLeft: 4,
  },
  metaDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginHorizontal: 8,
  },
});
