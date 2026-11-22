import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Store JWT token securely (SecureStore for mobile, localStorage for web)
export const saveToken = async (token: string): Promise<void> => {
  try {
    if (Platform.OS === 'web') {
      localStorage.setItem('jwt', token);
    } else {
      await SecureStore.setItemAsync('jwt', token);
    }
  } catch (e) {
    console.warn('Error saving token', e);
  }
};

// Retrieve JWT token for authenticated requests
export const getToken = async (): Promise<string | null> => {
  try {
    if (Platform.OS === 'web') {
      return localStorage.getItem('jwt');
    }
    return await SecureStore.getItemAsync('jwt');
  } catch (e) {
    return null;
  }
};

// Delete JWT token on logout
export const removeToken = async (): Promise<void> => {
  try {
    if (Platform.OS === 'web') {
      localStorage.removeItem('jwt');
    } else {
      await SecureStore.deleteItemAsync('jwt');
    }
  } catch (e) {
    console.warn('Error removing token', e);
  }
};
