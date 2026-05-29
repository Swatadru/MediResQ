import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext, ThemeColors } from '../context/ThemeContext';

export default function PreferencesScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { isDarkMode, toggleDarkMode, colors } = useContext(ThemeContext);
  const styles = useStyles(colors, isDarkMode);
  
  // Dummy states for the switches
  const [pushEnabled, setPushEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [autoAccept, setAutoAccept] = useState(false);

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
        <Text style={styles.headerTitle}>Preferences</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        <Text style={styles.sectionHeader}>Notifications</Text>
        <View style={styles.settingsGroup}>
          <View style={styles.settingRow}>
            <View style={styles.settingTextCol}>
              <Text style={styles.settingTitle}>Push Notifications</Text>
              <Text style={styles.settingDesc}>Receive alerts for new emergency requests</Text>
            </View>
            <Switch 
              value={pushEnabled} 
              onValueChange={setPushEnabled}
              trackColor={{ false: colors.textSecondary, true: colors.accent }}
              thumbColor={pushEnabled ? '#FFFFFF' : '#94A3B8'}
            />
          </View>
          <View style={styles.separator} />
          <View style={styles.settingRow}>
            <View style={styles.settingTextCol}>
              <Text style={styles.settingTitle}>Sound Alerts</Text>
              <Text style={styles.settingDesc}>Play siren sound for high priority requests</Text>
            </View>
            <Switch 
              value={soundEnabled} 
              onValueChange={setSoundEnabled}
              trackColor={{ false: colors.textSecondary, true: colors.accent }}
              thumbColor={soundEnabled ? '#FFFFFF' : '#94A3B8'}
            />
          </View>
        </View>

        <Text style={styles.sectionHeader}>Dispatch Settings</Text>
        <View style={styles.settingsGroup}>
          <View style={styles.settingRow}>
            <View style={styles.settingTextCol}>
              <Text style={styles.settingTitle}>Auto-Accept Rides</Text>
              <Text style={styles.settingDesc}>Automatically accept incoming requests within 5km</Text>
            </View>
            <Switch 
              value={autoAccept} 
              onValueChange={setAutoAccept}
              trackColor={{ false: colors.textSecondary, true: colors.success }}
              thumbColor={autoAccept ? '#FFFFFF' : '#94A3B8'}
            />
          </View>
        </View>

        <Text style={styles.sectionHeader}>Appearance</Text>
        <View style={styles.settingsGroup}>
          <View style={styles.settingRow}>
            <View style={styles.settingTextCol}>
              <Text style={styles.settingTitle}>Dark Mode</Text>
              <Text style={styles.settingDesc}>Use dark theme for night driving</Text>
            </View>
            <Switch 
              value={isDarkMode} 
              onValueChange={toggleDarkMode}
              trackColor={{ false: colors.textSecondary, true: colors.accent }}
              thumbColor={isDarkMode ? '#FFFFFF' : '#94A3B8'}
            />
          </View>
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
  sectionHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
    marginLeft: 8,
  },
  settingsGroup: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 32,
    paddingVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDarkMode ? 0 : 0.02,
    shadowRadius: 8,
    elevation: isDarkMode ? 0 : 2,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  settingTextCol: {
    flex: 1,
    paddingRight: 16,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  settingDesc: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: 20,
  },
});
