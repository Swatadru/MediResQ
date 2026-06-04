import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// Use the environment variable for production builds (set via .env.production or EAS Secrets).
// Falls back to the local tunnel URL for development only.
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://mediresq-backend-api.loca.lt/api/v1';

// Create an axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  timeout: 60000 // 60 seconds timeout to allow Render backend to wake up!
});

// Add interceptor for tokens
apiClient.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem('@user_token');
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

export const fetchHospitals = async () => {
  try {
    const response = await apiClient.get('/hospitals/');
    return response.data;
  } catch (error) {
    console.error("Could not fetch hospitals:", error);
    throw error;
  }
};

export const registerUser = async (userData: any) => {
  try {
    const response = await apiClient.post('/auth/register', { type: 'user', ...userData });
    return response.data;
  } catch (error) {
    console.error("Could not register user:", error);
    handleApiError(error, 'Registration failed');
  }
};

export const loginUser = async (loginData: any) => {
  try {
    const response = await apiClient.post('/auth/login', { type: 'user', ...loginData });
    return response.data;
  } catch (error) {
    console.error("Could not login user:", error);
    handleApiError(error, 'Login failed');
  }
};

export const sendChatMessage = async (messages: any[]) => {
  try {
    const response = await apiClient.post('/ai/chat', { messages });
    const data = response.data;
    return data.reply || data.response || "I am here to assist you.";
  } catch (error) {
    console.error("Could not send chat message:", error);
    return "I am an AI assistant. I am processing your request.";
  }
};

export const fetchProfile = async () => {
  try {
    const response = await apiClient.get('/users/profile');
    return response.data;
  } catch (error) {
    console.error("Could not fetch profile:", error);
    handleApiError(error, 'Failed to fetch profile');
  }
};

export const updateProfile = async (profileData: any) => {
  try {
    const response = await apiClient.put('/users/profile', profileData);
    return response.data;
  } catch (error) {
    console.error("Could not update profile:", error);
    handleApiError(error, 'Profile update failed');
  }
};

export const fetchHospitalDoctors = async (hospitalId: string | number) => {
  try {
    const response = await apiClient.get(`/hospitals/${hospitalId}/doctors`);
    return response.data;
  } catch (error) {
    console.error("Could not fetch hospital doctors:", error);
    throw error;
  }
};

export const fetchTopDoctors = async () => {
  try {
    const response = await apiClient.get('/doctors/top');
    return response.data;
  } catch (error) {
    console.error("Could not fetch top doctors:", error);
    throw error;
  }
};

export const createBooking = async (bookingData: any) => {
  try {
    const response = await apiClient.post('/bookings', bookingData);
    return response.data;
  } catch (error) {
    console.error("Could not create booking:", error);
    handleApiError(error, 'Booking failed');
  }
};

export const updateBookingDestination = async (bookingId: number | string, hospitalId: number | string, newHospital?: any) => {
  try {
    const response = await apiClient.put(`/bookings/${bookingId}/destination`, { hospital_id: hospitalId, new_hospital: newHospital });
    return response.data;
  } catch (error) {
    console.error("Could not update destination:", error);
    handleApiError(error, 'Update destination failed');
  }
};

export const fetchDriverDetails = async (driverId: number | string) => {
  try {
    const response = await apiClient.get(`/drivers/${driverId}`);
    return response.data;
  } catch (error) {
    console.error("Could not fetch driver details:", error);
    throw error;
  }
};

export const analyzeSymptoms = async (tags: string[], details: string) => {
  try {
    const response = await apiClient.post('/ai/analyze-symptoms', { tags, details });
    return response.data;
  } catch (error) {
    console.error("Could not analyze symptoms:", error);
    throw error;
  }
};

export const createPaymentIntent = async (bookingId: number | string, distanceKm: number, ambulanceType: string) => {
  try {
    const response = await apiClient.post('/payments/create-payment-intent', { booking_id: bookingId, distance_km: distanceKm, ambulance_type: ambulanceType });
    return response.data;
  } catch (error) {
    console.error("Could not create payment intent:", error);
    handleApiError(error, 'Payment intent creation failed');
  }
};

export const retryBooking = async (bookingId: number | string, extraData?: Record<string, unknown>) => {
  try {
    const response = await apiClient.post(`/bookings/${bookingId}/retry`, extraData || {});
    return response.data;
  } catch (error) {
    console.error("Could not retry booking:", error);
    handleApiError(error, 'Retry booking failed');
  }
};

// ==========================================
// Google Places API (Proxied via Backend)
// ==========================================

export interface PlaceSuggestion {
  placeId: string;
  name: string;
  address: string;
  latitude?: number;  // Embedded by Nominatim fallback (skips details call)
  longitude?: number; // Embedded by Nominatim fallback (skips details call)
}

export interface PlaceDetails {
  placeId: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}

export const searchPlaces = async (
  input: string,
  lat: number,
  lng: number,
  type?: string
): Promise<PlaceSuggestion[]> => {
  try {
    const params: Record<string, string> = {
      input,
      lat: String(lat),
      lng: String(lng),
    };
    if (type) {
      params.type = type;
    }
    const response = await apiClient.get('/places/autocomplete', { params });
    return response.data as PlaceSuggestion[];
  } catch (error) {
    console.error("Places autocomplete error:", error);
    return [];
  }
};

export const getPlaceDetails = async (
  placeId: string
): Promise<PlaceDetails | null> => {
  try {
    const response = await apiClient.get('/places/details', {
      params: { placeId },
    });
    return response.data as PlaceDetails;
  } catch (error) {
    console.error("Place details error:", error);
    return null;
  }
};

