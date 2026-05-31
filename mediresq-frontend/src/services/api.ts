import AsyncStorage from '@react-native-async-storage/async-storage';

// Use the environment variable for production builds (set via .env.production or EAS Secrets).
// Falls back to the local tunnel URL for development only.
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://mediresq-backend-api.loca.lt/api/v1';

export const fetchHospitals = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/hospitals/`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Could not fetch hospitals:", error);
    throw error;
  }
};

export const registerUser = async (userData: any) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ type: 'user', ...userData }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || 'Registration failed');
    }
    
    return await response.json();
  } catch (error) {
    console.error("Could not register user:", error);
    throw error;
  }
};

export const loginUser = async (loginData: any) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ type: 'user', ...loginData }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || 'Login failed');
    }
    
    return await response.json();
  } catch (error) {
    console.error("Could not login user:", error);
    throw error;
  }
};

export const sendChatMessage = async (messages: any[]) => {
  try {
    const response = await fetch(`${API_BASE_URL}/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ messages }),
    });
    
    if (!response.ok) {
      return "I understand you need help. Please ensure you are in a safe location. If this is a life-threatening emergency, call your local emergency services immediately.";
    }
    
    const data = await response.json();
    return data.reply || data.response || "I am here to assist you.";
  } catch (error) {
    console.error("Could not send chat message:", error);
    return "I am an AI assistant. I am processing your request.";
  }
};



export const fetchProfile = async () => {
  try {
    const token = await AsyncStorage.getItem('@user_token');
    const response = await fetch(`${API_BASE_URL}/users/profile`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
      },
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || 'Failed to fetch profile');
    }
    
    return await response.json();
  } catch (error) {
    console.error("Could not fetch profile:", error);
    throw error;
  }
};

export const updateProfile = async (profileData: any) => {
  try {
    const token = await AsyncStorage.getItem('@user_token');
    const response = await fetch(`${API_BASE_URL}/users/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
      },
      body: JSON.stringify(profileData),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || 'Profile update failed');
    }
    
    return await response.json();
  } catch (error) {
    console.error("Could not update profile:", error);
    throw error;
  }
};

export const fetchHospitalDoctors = async (hospitalId: string | number) => {
  try {
    const response = await fetch(`${API_BASE_URL}/hospitals/${hospitalId}/doctors`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Could not fetch hospital doctors:", error);
    throw error;
  }
};

export const fetchTopDoctors = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/doctors/top`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Could not fetch top doctors:", error);
    throw error;
  }
};

export const createBooking = async (bookingData: any) => {
  try {
    const token = await AsyncStorage.getItem('@user_token');
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      body: JSON.stringify(bookingData),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || 'Booking failed');
    }
    
    return await response.json();
  } catch (error) {
    console.error("Could not create booking:", error);
    throw error;
  }
};

export const updateBookingDestination = async (bookingId: number | string, hospitalId: number | string, newHospital?: any) => {
  try {
    const token = await AsyncStorage.getItem('@user_token');
    const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}/destination`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      body: JSON.stringify({ hospital_id: hospitalId, new_hospital: newHospital }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || 'Update destination failed');
    }
    
    return await response.json();
  } catch (error) {
    console.error("Could not update destination:", error);
    throw error;
  }
};

export const fetchDriverDetails = async (driverId: number | string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/drivers/${driverId}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Could not fetch driver details:", error);
    throw error;
  }
};

export const analyzeSymptoms = async (tags: string[], details: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/ai/analyze-symptoms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ tags, details }),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Could not analyze symptoms:", error);
    throw error;
  }
};

export const createPaymentIntent = async (bookingId: number | string, distanceKm: number, ambulanceType: string) => {
  try {
    const token = await AsyncStorage.getItem('@user_token');
    const response = await fetch(`${API_BASE_URL}/payments/create-payment-intent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      body: JSON.stringify({ booking_id: bookingId, distance_km: distanceKm, ambulance_type: ambulanceType }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.detail || 'Payment intent creation failed');
    }
    
    return await response.json();
  } catch (error) {
    console.error("Could not create payment intent:", error);
    throw error;
  }
};
