import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ProfileType = {
  id?: number;
  name: string;
  phone: string;
  emergency_contact?: string;
  blood_group?: string;
  profile_image?: string;
  medical_history?: any;
};

type UserContextType = {
  profile: ProfileType | null;
  setProfile: (profile: ProfileType | null) => void;
  activeEmergency: any | null;
  setActiveEmergency: (emergency: any | null) => void;
  upcomingAppointments: any[];
  addAppointment: (appointment: any) => void;
  removeAppointment: (id: string) => void;
  isLoading: boolean;
  token: string | null;
  login: (userData: ProfileType, token: string) => Promise<void>;
  logout: () => Promise<void>;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [profile, setProfile] = useState<ProfileType | null>(null);
  const [activeEmergency, setActiveEmergency] = useState<any | null>(null);
  const [upcomingAppointments, setUpcomingAppointments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    loadSession();
  }, []);

  const loadSession = async () => {
    try {
      const storedUser = await AsyncStorage.getItem('@user_session');
      const storedToken = await AsyncStorage.getItem('@user_token');
      if (storedUser) {
        setProfile(JSON.parse(storedUser));
      }
      if (storedToken) {
        setToken(storedToken);
      }
      const storedAppts = await AsyncStorage.getItem('@appointments');
      if (storedAppts) {
        setUpcomingAppointments(JSON.parse(storedAppts));
      }
    } catch (e) {
      console.error("Failed to load session", e);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (userData: ProfileType, userToken: string) => {
    try {
      await AsyncStorage.setItem('@user_session', JSON.stringify(userData));
      await AsyncStorage.setItem('@user_token', userToken);
      setProfile(userData);
      setToken(userToken);
    } catch (e) {
      console.error("Failed to save session", e);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('@user_session');
      await AsyncStorage.removeItem('@user_token');
      setProfile(null);
      setToken(null);
    } catch (e) {
      console.error("Failed to clear session", e);
    }
  };

  const handleSetProfile = async (newProfile: ProfileType | null) => {
    try {
      if (newProfile) {
        await AsyncStorage.setItem('@user_session', JSON.stringify(newProfile));
      } else {
        await AsyncStorage.removeItem('@user_session');
      }
      setProfile(newProfile);
    } catch(e) {
      console.error("Failed to update session", e);
    }
  };

  const addAppointment = async (appointment: any) => {
    try {
      const updatedAppts = [appointment, ...upcomingAppointments];
      setUpcomingAppointments(updatedAppts);
      await AsyncStorage.setItem('@appointments', JSON.stringify(updatedAppts));
    } catch(e) {
      console.error("Failed to save appointment", e);
    }
  };

  const removeAppointment = async (id: string) => {
    try {
      const updatedAppts = upcomingAppointments.filter(appt => appt.id !== id);
      setUpcomingAppointments(updatedAppts);
      await AsyncStorage.setItem('@appointments', JSON.stringify(updatedAppts));
    } catch(e) {
      console.error("Failed to remove appointment", e);
    }
  };

  return (
    <UserContext.Provider value={{ 
      profile, setProfile: handleSetProfile, 
      activeEmergency, setActiveEmergency, 
      upcomingAppointments, addAppointment, removeAppointment,
      isLoading, token, login, logout 
    }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};
