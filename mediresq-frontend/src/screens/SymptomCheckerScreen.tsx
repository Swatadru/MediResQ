import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Platform, KeyboardAvoidingView, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { analyzeSymptoms } from '../services/api';
import Markdown from 'react-native-markdown-display';

const COMMON_SYMPTOMS = [
  { id: 'fever', label: 'Fever', icon: 'thermometer-outline' as any },
  { id: 'cough', label: 'Cough', icon: 'medical-outline' as any },
  { id: 'headache', label: 'Headache', icon: 'pulse-outline' as any },
  { id: 'nausea', label: 'Nausea', icon: 'water-outline' as any },
  { id: 'fatigue', label: 'Fatigue', icon: 'body-outline' as any },
  { id: 'pain', label: 'Pain', icon: 'flash-outline' as any },
];

export default function SymptomCheckerScreen() {
  const navigation = useNavigation<any>();
  const [symptoms, setSymptoms] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiRecommendation, setAiRecommendation] = useState<string | null>(null);

  const toggleTag = (tagId: string) => {
    if (selectedTags.includes(tagId)) {
      setSelectedTags(selectedTags.filter(t => t !== tagId));
    } else {
      setSelectedTags([...selectedTags, tagId]);
    }
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setAiRecommendation(null);
    
    try {
      const response = await analyzeSymptoms(selectedTags, symptoms);
      setAiRecommendation(response.reply);
    } catch (error) {
      console.error(error);
      setAiRecommendation("Sorry, I could not analyze your symptoms at this time. Please make sure the backend is running and GEMINI_API_KEY is configured.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <View style={styles.headerTitleContainer}>
              <Ionicons name="sparkles" size={18} color={colors.primary} style={{ marginRight: 6 }} />
              <Text style={styles.headerTitle}>AI Symptom Checker</Text>
            </View>
            <View style={{ width: 40 }} />
          </View>

          <View style={styles.infoBanner}>
            <View style={styles.infoIconContainer}>
              <Ionicons name="information" size={20} color={colors.primary} />
            </View>
            <Text style={styles.infoText}>
              Describe how you're feeling, and our AI will recommend the appropriate level of care and nearby facilities.
            </Text>
          </View>

          {aiRecommendation ? (
            <View style={styles.resultContainer}>
              <View style={styles.resultHeader}>
                <Ionicons name="checkmark-circle" size={32} color={colors.success} />
                <Text style={styles.resultTitle}>Analysis Complete</Text>
              </View>
              <View style={styles.resultCard}>
                <Markdown
                  style={{
                    body: { fontSize: 16, color: '#2E7D32', lineHeight: 24 },
                    strong: { fontWeight: 'bold' },
                  }}
                >
                  {aiRecommendation}
                </Markdown>
              </View>
              
              <TouchableOpacity 
                style={styles.secondaryButton} 
                onPress={() => {
                  setAiRecommendation(null);
                  setSelectedTags([]);
                  setSymptoms('');
                }}
              >
                <Text style={styles.secondaryButtonText}>Start New Analysis</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>What are you experiencing?</Text>
                <Text style={styles.sectionSubtitle}>Select all that apply</Text>
                
                <View style={styles.gridContainer}>
                  {COMMON_SYMPTOMS.map(item => {
                    const isSelected = selectedTags.includes(item.id);
                    return (
                      <TouchableOpacity 
                        key={item.id} 
                        style={[styles.symptomCard, isSelected && styles.symptomCardSelected]}
                        onPress={() => toggleTag(item.id)}
                        activeOpacity={0.7}
                      >
                        <View style={[styles.iconWrapper, isSelected && styles.iconWrapperSelected]}>
                          <Ionicons 
                            name={item.icon} 
                            size={24} 
                            color={isSelected ? colors.surface : colors.primary} 
                          />
                        </View>
                        <Text style={[styles.symptomLabel, isSelected && styles.symptomLabelSelected]}>
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Tell us more</Text>
                <Text style={styles.sectionSubtitle}>Please provide any additional details</Text>
                
                <View style={styles.textAreaContainer}>
                  <TextInput 
                    style={styles.textArea} 
                    placeholder="I've been feeling dizzy since this morning and have a sharp pain in my lower back..." 
                    placeholderTextColor={colors.border}
                    multiline
                    numberOfLines={6}
                    value={symptoms}
                    onChangeText={setSymptoms}
                    textAlignVertical="top"
                  />
                </View>
              </View>
            </>
          )}

        </ScrollView>
        
        <View style={styles.footer}>
          {aiRecommendation ? (
            <TouchableOpacity 
              style={styles.analyzeButton} 
              onPress={() => navigation.navigate('Main', { screen: 'Hospitals' })}
            >
              <Text style={styles.analyzeButtonText}>Find Nearby Clinics</Text>
              <Ionicons name="location" size={20} color={colors.surface} style={{ marginLeft: 8 }} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity 
              style={[styles.analyzeButton, (selectedTags.length === 0 && symptoms.trim() === '') && styles.analyzeButtonDisabled]} 
              onPress={handleAnalyze}
              disabled={selectedTags.length === 0 && symptoms.trim() === ''}
            >
              {isAnalyzing ? (
                <Text style={styles.analyzeButtonText}>Analyzing Symptoms...</Text>
              ) : (
                <>
                  <Text style={styles.analyzeButtonText}>Analyze & Find Care</Text>
                  <Ionicons name="arrow-forward" size={20} color={colors.surface} style={{ marginLeft: 8 }} />
                </>
              )}
            </TouchableOpacity>
          )}
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC', // Sleek clinical light blue/gray background
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 120, // Extra space for floating footer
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
    backgroundColor: colors.surface,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  infoBanner: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 30,
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  infoText: {
    flex: 1,
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: 16,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  symptomCard: {
    width: '31%',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  symptomCardSelected: {
    borderColor: colors.primary,
    backgroundColor: '#F0F9FF',
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconWrapperSelected: {
    backgroundColor: colors.primary,
  },
  symptomLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  symptomLabelSelected: {
    color: colors.primary,
  },
  textAreaContainer: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    height: 140,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  textArea: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent', // Transparent to allow gradient/floating effect
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 34 : 24, // Safe area padding
  },
  analyzeButton: {
    backgroundColor: colors.primary,
    height: 60,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
  analyzeButtonDisabled: {
    backgroundColor: colors.textMuted,
    shadowOpacity: 0,
    elevation: 0,
  },
  analyzeButtonText: {
    color: colors.surface,
    fontSize: 18,
    fontWeight: 'bold',
  },
  resultContainer: {
    marginTop: 10,
    alignItems: 'center',
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  resultTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.success,
    marginLeft: 10,
  },
  resultCard: {
    backgroundColor: '#E8F5E9',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    borderWidth: 1,
    borderColor: '#C8E6C9',
    marginBottom: 24,
  },
  resultText: {
    fontSize: 16,
    color: '#2E7D32',
    lineHeight: 24,
  },
  secondaryButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  secondaryButtonText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 15,
  }
});
