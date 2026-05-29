import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { useUser } from '../context/UserContext';
import { ActivityIndicator, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StripeProvider } from '@stripe/stripe-react-native';

// Screens
import HomeScreen from '../screens/HomeScreen';
import HospitalListScreen from '../screens/HospitalListScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import TriageScreen from '../screens/TriageScreen';
import DriverProfileModal from '../screens/DriverProfileModal';
import ProfileScreen from '../screens/ProfileScreen';
import LiveMapScreen from '../screens/LiveMapScreen';
import SymptomCheckerScreen from '../screens/SymptomCheckerScreen';
import EmergencyGuidanceChat from '../screens/EmergencyGuidanceChat';
import HospitalDetailsScreen from '../screens/HospitalDetailsScreen';
import DoctorsScreen from '../screens/DoctorsScreen';
import DoctorDetailsScreen from '../screens/DoctorDetailsScreen';
import AmbulanceSelectionModal from '../screens/AmbulanceSelectionModal';
import AppointmentBookingModal from '../screens/AppointmentBookingModal';
import AppointmentDetailsModal from '../screens/AppointmentDetailsModal';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabNavigator() {
  const insets = useSafeAreaInsets();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Hospitals') {
            iconName = focused ? 'business' : 'business-outline';
          } else if (route.name === 'Doctors') {
            iconName = focused ? 'medical' : 'medical-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        headerShown: false,
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: colors.border,
          elevation: 0,
          backgroundColor: colors.surface,
          height: 60 + Math.max(insets.bottom, 5),
          paddingBottom: Math.max(insets.bottom, 5),
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        }
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Hospitals" component={HospitalListScreen} />
      <Tab.Screen name="Doctors" component={DoctorsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { profile, isLoading } = useUser();

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <StripeProvider publishableKey={process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || ''}>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {profile ? (
            <>
              {/* Main App */}
              <Stack.Screen name="Main" component={MainTabNavigator} />
              
              {/* Sub-screens */}
              <Stack.Screen name="Triage" component={TriageScreen} />
              <Stack.Screen name="SymptomChecker" component={SymptomCheckerScreen} />
              <Stack.Screen name="LiveMap" component={LiveMapScreen} />
              <Stack.Screen name="EmergencyGuidanceChat" component={EmergencyGuidanceChat} />
              <Stack.Screen name="HospitalDetailsScreen" component={HospitalDetailsScreen} />
              <Stack.Screen name="DoctorDetails" component={DoctorDetailsScreen} />

              {/* Modals */}
              <Stack.Screen 
                name="DriverProfileModal" 
                component={DriverProfileModal} 
                options={{ presentation: 'modal' }}
              />
              <Stack.Screen 
                name="AmbulanceSelectionModal" 
                component={AmbulanceSelectionModal} 
                options={{ presentation: 'transparentModal' }}
              />
              <Stack.Screen 
                name="AppointmentBookingModal" 
                component={AppointmentBookingModal} 
                options={{ presentation: 'transparentModal' }}
              />
              <Stack.Screen 
                name="AppointmentDetailsModal" 
                component={AppointmentDetailsModal} 
                options={{ presentation: 'transparentModal' }}
              />
            </>
          ) : (
            <>
              {/* Auth Stack */}
              <Stack.Screen name="Login" component={LoginScreen} />
              <Stack.Screen name="Register" component={RegisterScreen} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </StripeProvider>
  );
}
