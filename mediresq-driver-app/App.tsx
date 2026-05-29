import React, { useContext } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

import { DriverProvider, DriverContext } from './src/context/DriverContext';
import { ThemeProvider, ThemeContext } from './src/context/ThemeContext';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import DriverDashboardScreen from './src/screens/DriverDashboardScreen';
import DriverProfileScreen from './src/screens/DriverProfileScreen';
import EditProfileScreen from './src/screens/EditProfileScreen';
import LegalDocumentsScreen from './src/screens/LegalDocumentsScreen';
import PreferencesScreen from './src/screens/PreferencesScreen';

const Stack = createNativeStackNavigator();

function AppNavigator() {
  const { token, isLoading } = useContext(DriverContext);
  const { colors: themeColors, isDarkMode } = useContext(ThemeContext);

  if (isLoading) {
    return null; // Could return a splash screen here
  }

  const navTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: themeColors.background,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: themeColors.background } }}>
        {!token ? (
          <Stack.Group>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="LegalDocuments" component={LegalDocumentsScreen} />
          </Stack.Group>
        ) : (
          <Stack.Group>
            <Stack.Screen name="Dashboard" component={DriverDashboardScreen} />
            <Stack.Screen name="Profile" component={DriverProfileScreen} />
            <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="LegalDocuments" component={LegalDocumentsScreen} />
            <Stack.Screen name="Preferences" component={PreferencesScreen} />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <DriverProvider>
        <StatusBar style="auto" />
        <AppNavigator />
      </DriverProvider>
    </ThemeProvider>
  );
}
