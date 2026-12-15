import {
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
  useFonts,
} from '@expo-google-fonts/montserrat';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { AppState, type AppStateStatus, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { FontFamily } from '@/constants/theme';
import { TicketsProvider } from '@/context/tickets-context';
import { UserProfileProvider, useUserProfile } from '@/context/user-profile-context';
import { setOnSessionExpired, verificarERenovarEmPrimeiroPlano } from '@/lib/session';

SplashScreen.preventAutoHideAsync();

function AppShell() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const { offlineMode, resetProfile } = useUserProfile();

  useEffect(() => {
    setOnSessionExpired(() => {
      resetProfile();
      router.replace('/auth/phone-registration');
    });

    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        void verificarERenovarEmPrimeiroPlano();
      }
    });

    return () => {
      setOnSessionExpired(null);
      subscription.remove();
    };
  }, [resetProfile]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <View style={styles.root}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="auth/phone-registration" />
          <Stack.Screen name="auth/verify-otp" />
          <Stack.Screen name="auth/profile-setup" />
          <Stack.Screen name="auth/permissions" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="bus-details" />
          <Stack.Screen name="choose-pickup" />
          <Stack.Screen name="select-seat" />
          <Stack.Screen name="passenger-details" />
          <Stack.Screen name="payment" />
          <Stack.Screen name="bus-ticket" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="personal-info" />
        </Stack>

        {offlineMode && (
          <View style={[styles.offlineBanner, { top: Math.max(insets.top, 8) }]} pointerEvents="none">
            <Text style={styles.offlineBannerText}>Sem ligação ao servidor</Text>
          </View>
        )}
      </View>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <UserProfileProvider>
      <TicketsProvider>
        <AppShell />
      </TicketsProvider>
    </UserProfileProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  offlineBanner: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.88)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    zIndex: 999,
  },
  offlineBannerText: {
    color: '#F8FAFC',
    fontFamily: FontFamily.medium,
    fontSize: 12,
  },
});
