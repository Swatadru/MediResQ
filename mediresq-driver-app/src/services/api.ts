import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// Use the environment variable for production builds (set via eas.json env).
// Falls back to the Render production URL.
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://mediresq-api.onrender.com/api/v1';

// Create an axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  timeout: 60000 // 60 seconds timeout to allow Render backend to wake up
});

// Add interceptor for tokens
apiClient.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem('@driver_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (error) {
    // Ignore async storage errors
  }
  return config;
});

const handleApiError = (error: any, defaultMsg: string) => {
  if (error.response && error.response.data && error.response.data.detail) {
    throw new Error(error.response.data.detail);
  }
  throw new Error(error.message || defaultMsg);
};

export const loginDriver = async (loginData: any) => {
  try {
    const response = await apiClient.post('/auth/login', { type: 'driver', ...loginData });
    return response.data;
  } catch (error) {
    console.error("Could not login driver:", error);
    handleApiError(error, 'Login failed');
  }
};

export const registerDriver = async (registerData: any) => {
  try {
    const response = await apiClient.post('/auth/register', { type: 'driver', ...registerData });
    return response.data;
  } catch (error) {
    console.error("Could not register driver:", error);
    handleApiError(error, 'Registration failed');
  }
};

export const acceptRide = async (bookingId: number | string) => {
  try {
    const response = await apiClient.put(`/bookings/${bookingId}/accept`);
    return response.data;
  } catch (error) {
    console.error("Could not accept ride:", error);
    handleApiError(error, 'Accept ride failed');
  }
};

export const updateDriverProfile = async (profileData: any) => {
  try {
    const response = await apiClient.put('/drivers/profile', profileData);
    return response.data;
  } catch (error) {
    console.error("Could not update driver profile:", error);
    handleApiError(error, 'Profile update failed');
  }
};

export const fetchDriverProfile = async () => {
  try {
    const response = await apiClient.get('/drivers/profile');
    return response.data;
  } catch (error) {
    console.error("Could not fetch driver profile:", error);
    handleApiError(error, 'Failed to fetch profile');
  }
};

export const updateRideStatus = async (bookingId: number | string, status: string) => {
  try {
    const response = await apiClient.put(`/bookings/${bookingId}/status`, { status });
    return response.data;
  } catch (error) {
    console.error("Could not update ride status:", error);
    handleApiError(error, 'Update ride status failed');
  }
};
