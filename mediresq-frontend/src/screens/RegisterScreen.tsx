import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Platform, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { registerUser } from '../services/api';
import { useUser } from '../context/UserContext';

export default function RegisterScreen() {
  const navigation = useNavigation<any>();
  const { login } = useUser();
  
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    blood_group: '',
    allergies: '',
    conditions: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleRegister = async () => {
    if (!form.name || !form.phone || !form.password) {
      setErrorMsg("Name, Phone, and Password are required.");
      return;
    }
    
    setErrorMsg('');
    setLoading(true);
    try {
      const userData = {
        name: form.name,
        phone: form.phone,
        password: form.password,
        emergency_contact: '',
        blood_group: form.blood_group,
        medical_history: {
          allergies: form.allergies.split(',').map(s => s.trim()),
          conditions: form.conditions
        }
      };
      
      const registeredUser = await registerUser(userData);
      await login(registeredUser.profile, registeredUser.token);
      // Navigation is handled automatically by AppNavigator reacting to profile change
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color={colors.text} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Create Account</Text>
            <View style={{ width: 24 }} />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Basic Information</Text>
            
            <View style={styles.inputContainer}>
              <Ionicons name="person-outline" size={20} color={colors.textMuted} style={styles.icon} />
              <TextInput style={styles.input} placeholder="Full Name" placeholderTextColor={colors.textMuted} value={form.name} onChangeText={text => setForm({...form, name: text})} />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="call-outline" size={20} color={colors.textMuted} style={styles.icon} />
              <TextInput style={styles.input} placeholder="Phone Number" keyboardType="phone-pad" placeholderTextColor={colors.textMuted} value={form.phone} onChangeText={text => setForm({...form, phone: text})} />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={20} color={colors.textMuted} style={styles.icon} />
              <TextInput style={styles.input} placeholder="Email Address" keyboardType="email-address" placeholderTextColor={colors.textMuted} value={form.email} onChangeText={text => setForm({...form, email: text})} autoCapitalize="none" />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color={colors.textMuted} style={styles.icon} />
              <TextInput style={styles.input} placeholder="Password" secureTextEntry placeholderTextColor={colors.textMuted} value={form.password} onChangeText={text => setForm({...form, password: text})} />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Emergency Medical History</Text>
            <Text style={styles.sectionSubtitle}>This information helps paramedics assist you faster.</Text>
            
            <View style={styles.inputContainer}>
              <Ionicons name="water-outline" size={20} color={colors.danger} style={styles.icon} />
              <TextInput style={styles.input} placeholder="Blood Group (e.g., O+, A-)" placeholderTextColor={colors.textMuted} value={form.blood_group} onChangeText={text => setForm({...form, blood_group: text})} />
            </View>

            <View style={[styles.inputContainer, styles.textAreaContainer]}>
              <Ionicons name="warning-outline" size={20} color={colors.warning} style={styles.iconTop} />
              <TextInput 
                style={[styles.input, styles.textArea]} 
                placeholder="Allergies (e.g., Penicillin, Peanuts)" 
                placeholderTextColor={colors.textMuted}
                value={form.allergies}
                onChangeText={text => setForm({...form, allergies: text})}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={[styles.inputContainer, styles.textAreaContainer]}>
              <Ionicons name="medkit-outline" size={20} color={colors.primary} style={styles.iconTop} />
              <TextInput 
                style={[styles.input, styles.textArea]} 
                placeholder="Pre-existing Conditions (e.g., Asthma, Diabetes)" 
                placeholderTextColor={colors.textMuted}
                value={form.conditions}
                onChangeText={text => setForm({...form, conditions: text})}
                multiline
                numberOfLines={3}
              />
            </View>
          </View>

          {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

          <TouchableOpacity style={styles.registerButton} onPress={handleRegister} disabled={loading}>
            <Text style={styles.registerButtonText}>{loading ? 'Creating...' : 'Complete Registration'}</Text>
          </TouchableOpacity>

        </ScrollView>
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
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    marginBottom: 16,
    paddingHorizontal: 16,
    height: 56,
  },
  textAreaContainer: {
    height: 100,
    alignItems: 'flex-start',
    paddingTop: 16,
  },
  icon: {
    marginRight: 12,
  },
  iconTop: {
    marginRight: 12,
    marginTop: 2,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
  },
  textArea: {
    textAlignVertical: 'top',
    height: 70,
  },
  registerButton: {
    backgroundColor: colors.primary,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  registerButtonText: {
    color: colors.surface,
    fontSize: 18,
    fontWeight: 'bold',
  },
  errorText: {
    color: colors.danger,
    marginBottom: 16,
    textAlign: 'center',
    fontSize: 14,
  },
});
