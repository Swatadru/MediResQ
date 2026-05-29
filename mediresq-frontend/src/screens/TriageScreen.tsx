import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Platform, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

const CRITICAL_TAGS = ['Chest Pain', 'Unconscious', 'Severe Bleeding', 'Breathing Difficulty', 'Stroke Symptoms', 'Head Injury'];
const AMBULANCE_TYPES = ['BLS', 'ICU', 'Dead Body'];

export default function TriageScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const [symptoms, setSymptoms] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [ambulanceType, setAmbulanceType] = useState('BLS');

  useEffect(() => {
    if (route.params?.parsedSymptom) {
      setSymptoms(route.params.parsedSymptom);
      
      const text = route.params.parsedSymptom.toLowerCase();
      const matchedTags: string[] = [];
      if (text.includes('chest pain') || text.includes('heart')) matchedTags.push('Chest Pain');
      if (text.includes('bleed') || text.includes('blood')) matchedTags.push('Severe Bleeding');
      if (text.includes('breath') || text.includes('choking')) matchedTags.push('Breathing Difficulty');
      if (text.includes('unconscious') || text.includes('passed out')) matchedTags.push('Unconscious');
      
      if (matchedTags.length > 0) {
        setSelectedTags(prev => {
          const newTags = new Set([...prev, ...matchedTags]);
          return Array.from(newTags);
        });
      }
    }
  }, [route.params?.parsedSymptom]);

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleDispatch = () => {
    // Navigate to DriverProfileModal to mock dispatch with the selected type
    navigation.navigate('DriverProfileModal', { ambulanceType });
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="close" size={28} color={colors.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Emergency Triage</Text>
            <View style={{ width: 28 }} />
          </View>

          <View style={styles.warningBox}>
            <Ionicons name="warning" size={24} color={colors.warning} />
            <Text style={styles.warningText}>
              If this is a life-threatening emergency, our system will automatically upgrade your priority.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ambulance Type</Text>
            <View style={styles.ambulanceTypeContainer}>
              {AMBULANCE_TYPES.map(type => {
                const isSelected = ambulanceType === type;
                return (
                  <TouchableOpacity 
                    key={type}
                    style={[styles.typeCard, isSelected && styles.typeCardSelected]}
                    onPress={() => setAmbulanceType(type)}
                  >
                    <Ionicons 
                      name={type === 'ICU' ? 'medkit' : type === 'Dead Body' ? 'snow' : 'car'} 
                      size={24} 
                      color={isSelected ? colors.surface : colors.primary} 
                    />
                    <Text style={[styles.typeText, isSelected && styles.typeTextSelected]}>{type}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Select Critical Symptoms</Text>
            <View style={styles.tagsContainer}>
              {CRITICAL_TAGS.map(tag => {
                const isSelected = selectedTags.includes(tag);
                return (
                  <TouchableOpacity 
                    key={tag} 
                    style={[styles.tag, isSelected && styles.tagSelected]}
                    onPress={() => toggleTag(tag)}
                  >
                    <Text style={[styles.tagText, isSelected && styles.tagTextSelected]}>{tag}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Describe Symptoms</Text>
            <View style={styles.textAreaContainer}>
              <TextInput 
                style={styles.textArea} 
                placeholder="E.g., Sharp pain in left arm, dizzy..." 
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={6}
                value={symptoms}
                onChangeText={setSymptoms}
              />
            </View>
          </View>

        </ScrollView>
        
        <View style={styles.footer}>
          <TouchableOpacity style={styles.dispatchButton} onPress={handleDispatch}>
            <Ionicons name="medical" size={20} color={colors.surface} style={{ marginRight: 8 }} />
            <Text style={styles.dispatchButtonText}>Dispatch Ambulance</Text>
          </TouchableOpacity>
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 5,
    paddingBottom: 100, // Space for footer
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary, // Changed from danger to primary
  },
  warningBox: {
    flexDirection: 'row',
    backgroundColor: '#FFF9C4',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    alignItems: 'center',
  },
  warningText: {
    flex: 1,
    marginLeft: 12,
    color: '#F57F17',
    fontWeight: '600',
    fontSize: 14,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 16,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tagSelected: {
    backgroundColor: colors.danger,
    borderColor: colors.danger,
    shadowColor: colors.danger,
    shadowOpacity: 0.2,
  },
  tagText: {
    color: colors.text,
    fontWeight: '500',
  },
  tagTextSelected: {
    color: colors.surface,
    fontWeight: 'bold',
  },
  ambulanceTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  typeCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  typeCardSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOpacity: 0.2,
  },
  typeText: {
    marginTop: 8,
    color: colors.text,
    fontWeight: '600',
    fontSize: 12,
    textAlign: 'center',
  },
  typeTextSelected: {
    color: colors.surface,
  },
  textAreaContainer: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    height: 150,
  },
  textArea: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
    textAlignVertical: 'top',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  dispatchButton: {
    backgroundColor: colors.danger,
    height: 56,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.danger,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  dispatchButtonText: {
    color: colors.surface,
    fontSize: 18,
    fontWeight: 'bold',
  },
});
