import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { DriverContext } from '../context/DriverContext';
import { ThemeContext, ThemeColors } from '../context/ThemeContext';
import { colors as appColors } from '../theme/colors';

export default function DriverProfileScreen({ navigation }: any) {
  const { driver, logout } = useContext(DriverContext);
  const { isDarkMode, colors } = useContext(ThemeContext);
  const insets = useSafeAreaInsets();
  const styles = useStyles(colors, isDarkMode);

  return (
    <View style={styles.container}>
      <StatusBar barStyle={isDarkMode ? "light-content" : "dark-content"} />
      
      {/* Dark Mode Minimal Header */}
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
        <Text style={styles.headerTitle}>Driver Profile</Text>
        <TouchableOpacity 
          style={styles.editBtn} 
          activeOpacity={0.8}
          onPress={() => navigation.navigate('EditProfile')}
        >
          <View style={styles.glassCircle}>
            <Ionicons name="pencil" size={20} color={colors.text} />
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Glow Profile Section */}
        <View style={styles.profileCard}>
          <View style={styles.avatarGlow}>
            {driver?.profileImage ? (
              <Image source={{ uri: driver.profileImage }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{driver?.name?.[0] || 'D'}</Text>
              </View>
            )}
          </View>
          <Text style={styles.driverName}>{driver?.name || 'Executive Driver'}</Text>
          <Text style={styles.driverTitle}>{driver?.phone || '+91 XXX XXX XXXX'}</Text>
          
          <View style={styles.pillContainer}>
            <View style={[styles.pill, { backgroundColor: 'rgba(59, 130, 246, 0.15)', borderColor: 'rgba(59, 130, 246, 0.3)' }]}>
              <Ionicons name="medical" size={12} color="#2563EB" style={{ marginRight: 4 }} />
              <Text style={[styles.pillText, { color: isDarkMode ? '#93C5FD' : '#1D4ED8' }]}>ALS Certified</Text>
            </View>
            <View style={[styles.pill, { backgroundColor: 'rgba(245, 158, 11, 0.15)', borderColor: 'rgba(245, 158, 11, 0.3)' }]}>
              <Ionicons name="star" size={12} color="#D97706" style={{ marginRight: 4 }} />
              <Text style={[styles.pillText, { color: isDarkMode ? '#FDE68A' : '#B45309' }]}>Top Rated</Text>
            </View>
          </View>
        </View>

        {/* Floating Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>1,240</Text>
            <Text style={styles.statLabel}>Trips</Text>
          </View>
          <View style={[styles.statBox, { borderLeftWidth: 1, borderRightWidth: 1, borderColor: colors.border }]}>
            <Text style={styles.statNumber}>4.9</Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>3 Yrs</Text>
            <Text style={styles.statLabel}>Experience</Text>
          </View>
        </View>

        {/* Menu Section */}
        <View style={styles.menuSection}>
          <Text style={styles.sectionHeader}>Account & Settings</Text>
          <View style={styles.menuGroup}>
            <TouchableOpacity 
              style={styles.menuItem} 
              activeOpacity={0.6}
              onPress={() => navigation.navigate('LegalDocuments')}
            >
              <View style={styles.menuItemLeft}>
                <View style={styles.menuIconBox}>
                  <Ionicons name="document-text" size={20} color={colors.textSecondary} />
                </View>
                <Text style={styles.menuItemText}>Legal Documents</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.border} />
            </TouchableOpacity>
            
            <View style={styles.separator} />
            
            <TouchableOpacity style={styles.menuItem} activeOpacity={0.7} onPress={() => navigation.navigate('Preferences')}>
              <View style={styles.menuItemLeft}>
                <View style={styles.menuIconBox}>
                  <Ionicons name="settings" size={20} color={colors.textSecondary} />
                </View>
                <Text style={styles.menuItemText}>Preferences</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.border} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Logout */}
        <View style={styles.footer}>
          <TouchableOpacity 
            style={styles.logoutBtn} 
            activeOpacity={0.8}
            onPress={logout}
          >
            <Ionicons name="power" size={20} color="#F87171" style={{ marginRight: 8 }} />
            <Text style={styles.logoutBtnText}>Sign Out</Text>
          </TouchableOpacity>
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
  editBtn: {
    justifyContent: 'center',
    alignItems: 'center',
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
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: 0.5,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  profileCard: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDarkMode ? 0 : 0.03,
    shadowRadius: 12,
    elevation: isDarkMode ? 0 : 3,
    zIndex: 2,
  },
  avatarGlow: {
    padding: 4,
    borderRadius: 100,
    backgroundColor: isDarkMode ? '#1E293B' : '#EFF6FF',
    marginBottom: 20,
  },
  avatarImage: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 3,
    borderColor: '#3B82F6',
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#3B82F6',
  },
  avatarText: {
    fontSize: 42,
    fontWeight: '800',
    color: '#3B82F6',
  },
  driverName: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 4,
    letterSpacing: -0.5,
  },
  driverTitle: {
    fontSize: 15,
    color: colors.textSecondary,
    fontWeight: '500',
    marginBottom: 16,
  },
  pillContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 100,
    borderWidth: 1,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    marginHorizontal: 20,
    marginTop: -20,
    borderRadius: 16,
    paddingVertical: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: isDarkMode ? 0 : 0.04,
    shadowRadius: 16,
    elevation: isDarkMode ? 0 : 5,
    borderWidth: 1,
    borderColor: colors.border,
    zIndex: 3,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  menuSection: {
    marginTop: 32,
    paddingHorizontal: 20,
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
  menuGroup: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDarkMode ? 0 : 0.02,
    shadowRadius: 8,
    elevation: isDarkMode ? 0 : 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: isDarkMode ? 'rgba(255,255,255,0.05)' : '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: 20,
  },

  // Premium Dark Logout
  footer: {
    paddingHorizontal: 20,
    marginTop: 32,
  },
  logoutBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    flexDirection: 'row',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  logoutBtnText: {
    color: '#F87171',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
