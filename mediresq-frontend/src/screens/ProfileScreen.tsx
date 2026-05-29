import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, KeyboardAvoidingView, Platform, Alert, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useUser } from '../context/UserContext';
import { updateProfile, fetchProfile } from '../services/api';

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { profile, setProfile, logout } = useUser();

  const [editForm, setEditForm] = useState<any>({});

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setIsLoading(true);
    try {
      const data = await fetchProfile();
      setProfile(data);
      setEditForm({
        ...data,
        allergies: data?.medical_history?.allergies?.join(', ') || '',
        conditions: data?.medical_history?.conditions || ''
      });
    } catch (error) {
      console.log("Could not fetch profile", error);
      // Fallback to context profile if fetch fails
      setEditForm({
        ...(profile || {}),
        allergies: profile?.medical_history?.allergies?.join(', ') || '',
        conditions: profile?.medical_history?.conditions || ''
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePickImage = async () => {
    if (!isEditing) return;

    let permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert('Permission needed', 'You need to allow camera roll permissions to change your profile picture.');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setEditForm({ ...editForm, profile_image: `data:image/jpeg;base64,${result.assets[0].base64}` });
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const submitData = {
        ...editForm,
        medical_history: {
          allergies: editForm.allergies ? editForm.allergies.split(',').map((s: string) => s.trim()) : [],
          conditions: editForm.conditions
        }
      };
      const updatedProfile = await updateProfile(submitData);
      setProfile({ ...profile, ...updatedProfile });
      setIsEditing(false);
      Alert.alert('Success', 'Profile saved to database successfully!');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditForm({ 
        ...(profile || {}),
        allergies: profile?.medical_history?.allergies?.join(', ') || '',
        conditions: profile?.medical_history?.conditions || ''
    });
    setIsEditing(false);
  };

  const handleLogout = () => {
    Alert.alert(
      "Log Out",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Log Out", 
          style: "destructive",
          onPress: async () => {
            await logout();
          }
        }
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: 12, color: colors.primary, fontWeight: '600' }}>Loading Profile...</Text>
      </View>
    );
  }

  if (!profile && !isLoading) return null;

  const renderField = (label: string, icon: keyof typeof Ionicons.glyphMap, value: string, fieldKey: string, multiline: boolean = false) => {
    return (
      <View style={styles.fieldContainer}>
        <View style={styles.fieldLabelContainer}>
          <Ionicons name={icon} size={16} color={colors.secondary} style={styles.fieldIcon} />
          <Text style={styles.fieldLabel}>{label}</Text>
        </View>
        
        {isEditing ? (
          <TextInput
            style={[styles.input, multiline && styles.textArea]}
            value={editForm[fieldKey] || ''}
            onChangeText={(text) => setEditForm({ ...editForm, [fieldKey]: text })}
            multiline={multiline}
            placeholder={`Enter ${label}`}
            placeholderTextColor={colors.border}
          />
        ) : (
          <Text style={styles.fieldValue}>{value || 'Not provided'}</Text>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        
        {/* Curved Top Background */}
        <View style={styles.topBackground}>
          <SafeAreaView edges={['top']} style={styles.safeHeader}>
            <View style={styles.header}>
              <Text style={styles.headerTitle}>My Profile</Text>
              {isEditing ? (
                <TouchableOpacity onPress={handleCancel} style={styles.cancelButton}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity onPress={() => setIsEditing(true)} style={styles.editButton}>
                  <Ionicons name="pencil" size={16} color={colors.primary} />
                  <Text style={styles.editText}>Edit</Text>
                </TouchableOpacity>
              )}
            </View>
          </SafeAreaView>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          {/* Avatar Section */}
          <View style={styles.avatarSection}>
            <TouchableOpacity 
              style={styles.avatarContainer}
              onPress={handlePickImage}
              disabled={!isEditing}
              activeOpacity={0.8}
            >
              <View style={styles.avatarInner}>
                {(isEditing ? editForm.profile_image : profile?.profile_image) ? (
                  <Image 
                    source={{ uri: isEditing ? editForm.profile_image : profile?.profile_image }} 
                    style={styles.profileImage} 
                  />
                ) : (
                  <Ionicons name="person" size={50} color={colors.primary} />
                )}
                {isEditing && (
                  <View style={styles.editIconBadge}>
                    <Ionicons name="camera" size={16} color={colors.surface} />
                  </View>
                )}
              </View>
            </TouchableOpacity>
            {!isEditing && <Text style={styles.profileName}>{profile?.name || 'MediResQ User'}</Text>}
            {isEditing && (
              <TextInput
                style={styles.nameInput}
                value={editForm.name}
                onChangeText={(text) => setEditForm({ ...editForm, name: text })}
                placeholder="Full Name"
              />
            )}
          </View>

          {/* Basic Info */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Basic Information</Text>
            {renderField('Phone Number', 'call', profile?.phone || '', 'phone')}
            <View style={styles.divider} />
            {renderField('Emergency Contact', 'call-outline', profile?.emergency_contact || '', 'emergency_contact')}
          </View>

          {/* Medical Info */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Emergency Medical History</Text>
            {renderField('Blood Group', 'water', profile?.blood_group || '', 'blood_group')}
            <View style={styles.divider} />
            {renderField('Allergies', 'warning', profile?.medical_history?.allergies?.join(', ') || '', 'allergies', true)}
            <View style={styles.divider} />
            {renderField('Pre-existing Conditions', 'medkit', profile?.medical_history?.conditions || '', 'conditions', true)}
          </View>

          {/* Actions */}
          {isEditing ? (
            <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={isSaving}>
              {isSaving ? (
                <ActivityIndicator color={colors.surface} />
              ) : (
                <Text style={styles.saveButtonText}>Save Changes</Text>
              )}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={20} color={colors.danger} style={{ marginRight: 8 }} />
              <Text style={styles.logoutText}>Log Out</Text>
            </TouchableOpacity>
          )}

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBackground: {
    backgroundColor: colors.primary,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    paddingBottom: 40,
    marginBottom: -50,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  safeHeader: {
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingTop: 10,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.surface,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  editText: {
    color: colors.primary,
    fontWeight: '700',
    marginLeft: 6,
  },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
  },
  cancelText: {
    color: colors.surface,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 40,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 25,
  },
  avatarContainer: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 6,
  },
  avatarInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  editIconBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.secondary,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  profileName: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: 0.5,
    marginTop: 4,
  },
  nameInput: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
    paddingVertical: 4,
    minWidth: 220,
    textAlign: 'center',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 20,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  fieldContainer: {
    marginVertical: 6,
  },
  fieldLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  fieldIcon: {
    marginRight: 8,
    color: colors.secondary,
  },
  fieldLabel: {
    fontSize: 13,
    color: colors.textMuted,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  fieldValue: {
    fontSize: 16,
    color: colors.text,
    marginLeft: 24,
    fontWeight: '500',
  },
  input: {
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginLeft: 24,
  },
  textArea: {
    height: 90,
    textAlignVertical: 'top',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 16,
    marginLeft: 24,
  },
  saveButton: {
    backgroundColor: colors.primary,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonText: {
    color: colors.surface,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  logoutButton: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  logoutText: {
    color: colors.danger,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
