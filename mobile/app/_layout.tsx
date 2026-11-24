import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from '@/constants/theme';
import { getToken } from '@/utils/storage';

// RootLayout: Top-level navigation stack managing tabs, modals, and authentication flow
export default function RootLayout() {
  // Checking auth status on app launch
  const [checking, setChecking] = useState(true);
  const [hasToken, setHasToken] = useState(false);

  // Check if JWT token exists in secure storage
  useEffect(() => {
    const checkAuth = async () => {
      const token = await getToken();
      setHasToken(!!token);
      setChecking(false);
    };
    checkAuth();
  }, []);

  // Show spinner while checking login credentials
  if (checking) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        {/* Main Tab Navigator (Home, Discover, Map, Activity, Profile) */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

        {/* Auth Screens */}
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />

        {/* Feature Stacks */}
        <Stack.Screen
          name="credits"
          options={{
            headerShown: true,
            title: 'Credit Wallet',
            headerTintColor: colors.textPrimary,
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="workshops"
          options={{
            headerShown: true,
            title: 'Campus Workshops',
            headerTintColor: colors.textPrimary,
            headerBackTitle: 'Back',
          }}
        />
        <Stack.Screen
          name="workshop-details"
          options={{
            headerShown: true,
            title: 'Workshop Details',
            headerTintColor: colors.textPrimary,
            headerBackTitle: 'Back',
          }}
        />

        {/* Action Modals */}
        <Stack.Screen
          name="request-modal"
          options={{
            presentation: 'modal',
            headerShown: true,
            title: 'Request to Learn',
            headerTintColor: colors.textPrimary,
          }}
        />
        <Stack.Screen
          name="add-skill-modal"
          options={{
            presentation: 'modal',
            headerShown: true,
            title: 'Add Skill',
            headerTintColor: colors.textPrimary,
          }}
        />
      </Stack>
    </SafeAreaProvider>
  );
}
