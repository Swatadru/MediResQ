import React, { createContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeColors = {
  background: string;
  surface: string;
  primary: string;
  accent: string;
  alert: string;
  text: string;
  textSecondary: string;
  border: string;
  success: string;
  warning: string;
  cardShadow: string;
  glassBackground: string;
};

export const lightTheme: ThemeColors = {
  background: '#F9FAFB',
  surface: '#FFFFFF',
  primary: '#000000',
  accent: '#2563EB',
  alert: '#DC2626',
  text: '#1E293B',
  textSecondary: '#64748B',
  border: '#E2E8F0',
  success: '#16A34A',
  warning: '#D97706',
  cardShadow: 'rgba(0, 0, 0, 0.04)',
  glassBackground: '#FFFFFF',
};

export const darkTheme: ThemeColors = {
  background: '#0F172A',
  surface: '#1E293B',
  primary: '#FFFFFF',
  accent: '#3B82F6',
  alert: '#F87171',
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  border: 'rgba(255,255,255,0.05)',
  success: '#34D399',
  warning: '#FBBF24',
  cardShadow: 'rgba(0, 0, 0, 0.2)',
  glassBackground: 'rgba(30, 41, 59, 0.6)',
};

interface ThemeContextType {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  colors: ThemeColors;
}

export const ThemeContext = createContext<ThemeContextType>({
  isDarkMode: false,
  toggleDarkMode: () => {},
  colors: lightTheme,
});

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // Load saved preference
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('@dark_mode');
        if (savedTheme !== null) {
          setIsDarkMode(savedTheme === 'true');
        }
      } catch (error) {
        console.error('Failed to load theme preference', error);
      }
    };
    loadTheme();
  }, []);

  const toggleDarkMode = async () => {
    try {
      const newMode = !isDarkMode;
      setIsDarkMode(newMode);
      await AsyncStorage.setItem('@dark_mode', String(newMode));
    } catch (error) {
      console.error('Failed to save theme preference', error);
    }
  };

  const currentThemeColors = isDarkMode ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleDarkMode, colors: currentThemeColors }}>
      {children}
    </ThemeContext.Provider>
  );
};
