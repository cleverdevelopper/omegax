import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { OnboardingScreen } from '@/components/onboarding/onboarding-screen';
import { useUserProfile } from '@/context/user-profile-context';
import { arrancarSessao } from '@/lib/session';

export default function OnboardingRoute() {
  const { updateProfile, setOfflineMode } = useUserProfile();
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const result = await arrancarSessao();
      if (!active) return;

      setOfflineMode(result.offline);

      if (result.user) {
        updateProfile({
          fullName: result.user.full_name ?? '',
          phone: result.user.phone,
        });
      } else if (result.cache) {
        updateProfile({
          fullName: result.cache.full_name ?? '',
          phone: result.cache.phone ?? '',
        });
      }

      if (result.destino === 'onboarding') {
        setShowOnboarding(true);
      } else if (result.destino === 'profile') {
        router.replace('/auth/profile-setup');
      } else if (result.destino === 'permissions') {
        router.replace('/auth/permissions');
      } else {
        router.replace('/home');
      }
    }

    void bootstrap();

    return () => {
      active = false;
    };
  }, [setOfflineMode, updateProfile]);

  if (!showOnboarding) {
    return (
      <View style={styles.splashContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return <OnboardingScreen />;
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
