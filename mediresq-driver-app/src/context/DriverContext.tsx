import React, { createContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginDriver, registerDriver, API_BASE_URL } from '../services/api';

interface Driver {
  id: number;
  name: string;
  phone: string;
  ambulance_type: string;
  vehicle_number: string;
  profileImage?: string;
}

interface DriverContextType {
  driver: Driver | null;
  token: string | null;
  isLoading: boolean;
  login: (loginData: any) => Promise<void>;
  register: (registerData: any) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (details: Partial<Driver>) => Promise<void>;
}

export const DriverContext = createContext<DriverContextType>({
  driver: null,
  token: null,
  isLoading: true,
  login: async () => {},
  register: async () => {},
  logout: async () => {},
  updateProfile: async () => {},
});

export const DriverProvider = ({ children }: { children: ReactNode }) => {
  const [driver, setDriver] = useState<Driver | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDriverFromStorage();
  }, []);

  const loadDriverFromStorage = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('@driver_token');
      const storedDriver = await AsyncStorage.getItem('@driver_profile');
      
      if (storedToken && storedDriver) {
        setToken(storedToken);
        setDriver(JSON.parse(storedDriver));
      }
    } catch (e) {
      console.error("Failed to load driver data", e);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (loginData: any) => {
    try {
      const response = await loginDriver(loginData);
      const driverData = {
        ...response.profile,
        profileImage: response.profile.profile_image || response.profile.profileImage
      };
      setToken(response.token);
      setDriver(driverData);
      await AsyncStorage.setItem('@driver_token', response.token);
      await AsyncStorage.setItem('@driver_profile', JSON.stringify(driverData));
    } catch (error) {
      throw error;
    }
  };

  const register = async (registerData: any) => {
    try {
      const response = await registerDriver(registerData);
      const driverData = {
        ...response.profile,
        profileImage: response.profile.profile_image || response.profile.profileImage
      };
      setToken(response.token);
      setDriver(driverData);
      await AsyncStorage.setItem('@driver_token', response.token);
      await AsyncStorage.setItem('@driver_profile', JSON.stringify(driverData));
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    setToken(null);
    setDriver(null);
    await AsyncStorage.removeItem('@driver_token');
    await AsyncStorage.removeItem('@driver_profile');
  };

  const updateProfile = async (details: Partial<Driver>) => {
    if (!driver || !token) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/drivers/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: details.name,
          phone: details.phone,
          profile_image: details.profileImage
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to update profile on server');
      }
      
      const updatedData = await response.json();
      
      const updatedDriver = { 
        ...driver, 
        ...details,
        profileImage: updatedData.profile_image || details.profileImage
      };
      
      setDriver(updatedDriver);
      await AsyncStorage.setItem('@driver_profile', JSON.stringify(updatedDriver));
    } catch (error) {
      console.error("Profile update error:", error);
      // Fallback to local update if server fails
      const updatedDriver = { ...driver, ...details };
      setDriver(updatedDriver);
      await AsyncStorage.setItem('@driver_profile', JSON.stringify(updatedDriver));
    }
  };

  return (
    <DriverContext.Provider value={{ driver, token, isLoading, login, register, logout, updateProfile }}>
      {children}
    </DriverContext.Provider>
  );
};
