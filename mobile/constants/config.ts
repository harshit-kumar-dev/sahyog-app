import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Helper to get backend URL depending on platform (Web, Physical Device on Wi-Fi, or Emulator)
const getBackendUrl = () => {
  if (process.env.EXPO_PUBLIC_BACKEND_URL) {
    let url = process.env.EXPO_PUBLIC_BACKEND_URL.trim();
    if (url.endsWith('/')) {
      url = url.slice(0, -1);
    }
    if (!url.endsWith('/api')) {
      url = `${url}/api`;
    }
    return url;
  }
  // Connect to web localhost
  if (Platform.OS === 'web') {
    return 'http://localhost:5000/api';
  }
  // Automatically extract host computer's IP when running on phone via Expo Go
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const ip = hostUri.split(':')[0];
    return `http://${ip}:5000/api`;
  }
  // Android emulator loopback fallback
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000/api';
  }
  return 'http://localhost:5000/api';
};

export const API_URL = getBackendUrl();
