import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { ArrowRightIcon, AuthHeader } from '@/components/auth/auth-header';
import { FontFamily } from '@/constants/theme';
import { registarDispositivoAtual, setPermissoesTratadas } from '@/lib/session';

function BellIcon({ color = '#4338CA' }: { color?: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M18 8C18 6.4087 17.3679 4.88258 16.2426 3.75736C15.1174 2.63214 13.5913 2 12 2C10.4087 2 8.88258 2.63214 7.75736 3.75736C6.63214 4.88258 6 6.4087 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M13.73 21C13.5542 21.3031 13.3019 21.5547 12.9982 21.7295C12.6946 21.9044 12.3504 21.9965 12 21.9965C11.6496 21.9965 11.3054 21.9044 11.0018 21.7295C10.6982 21.5547 10.4458 21.3031 10.27 21"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function LocationPinIcon({ color = '#4338CA' }: { color?: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 7.61305 3.94821 5.32387 5.63604 3.63604C7.32387 1.94821 9.61305 1 12 1C14.3869 1 16.6761 1.94821 18.364 3.63604C20.0518 5.32387 21 7.61305 21 10Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="10" r="3" stroke={color} strokeWidth={1.8} />
    </Svg>
  );
}

export default function PermissionsScreen() {
  const { width: windowWidth } = useWindowDimensions();
  const containerWidth = Platform.OS === 'web' ? Math.min(windowWidth, 480) : windowWidth;

  const [isRequesting, setIsRequesting] = useState(false);

  const handleContinue = async () => {
    if (isRequesting) return;
    setIsRequesting(true);

    try {
      if (Platform.OS !== 'web') {
        try {
          await Location.requestForegroundPermissionsAsync();
        } catch {
          // Continua mesmo se a permissão de localização for recusada ou indisponível
        }

        try {
          await Notifications.requestPermissionsAsync();
        } catch {
          // Continua mesmo se a permissão de notificações for recusada ou indisponível
        }
      }

      await setPermissoesTratadas(true);
      await registarDispositivoAtual(true);
    } catch {
      // Nunca bloqueia o fluxo de entrada na Home
    } finally {
      setIsRequesting(false);
      router.replace('/home');
    }
  };

  return (
    <View style={styles.outerContainer}>
      <SafeAreaView style={[styles.safeArea, { width: containerWidth }]}>
        <AuthHeader currentStep={3} totalSteps={4} />

        <View style={styles.content}>
          <Text style={styles.title}>
            Saiba como as permissões aumentam sua segurança
          </Text>

          <View style={styles.spacer} />

          <View style={styles.permissionsList}>
            <View style={styles.permissionRow}>
              <View style={styles.iconContainer}>
                <BellIcon color="#4338CA" />
              </View>
              <View style={styles.permissionTextContainer}>
                <Text style={styles.permissionTitle}>Permita o envio de notificações</Text>
                <Text style={styles.permissionDescription}>
                  Saiba em tempo real quando receber dinheiro, fazer compras no crédito e mais.
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.permissionRow}>
              <View style={styles.iconContainer}>
                <LocationPinIcon color="#4338CA" />
              </View>
              <View style={styles.permissionTextContainer}>
                <Text style={styles.permissionTitle}>Permita acesso à sua localização</Text>
                <Text style={styles.permissionDescription}>
                  Assim a gente sabe se as movimentações na conta estão sendo feitas por você.
                </Text>
              </View>
            </View>
          </View>

          <Pressable
            onPress={handleContinue}
            disabled={isRequesting}
            accessibilityRole="button"
            accessibilityLabel="Continuar"
            style={({ pressed }) => [
              styles.continueButton,
              pressed && styles.buttonPressed,
            ]}>
            <View style={styles.buttonSpacer} />
            {isRequesting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.continueText}>Continuar</Text>
            )}
            <ArrowRightIcon color="#FFFFFF" />
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 23,
    lineHeight: 30,
    color: '#1E293B',
    letterSpacing: -0.3,
  },
  spacer: {
    flex: 1,
  },
  permissionsList: {
    marginBottom: 28,
  },
  permissionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 16,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionTextContainer: {
    flex: 1,
    gap: 4,
  },
  permissionTitle: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
    lineHeight: 20,
    color: '#1E293B',
  },
  permissionDescription: {
    fontFamily: FontFamily.regular,
    fontSize: 13.5,
    lineHeight: 20,
    color: '#64748B',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  continueButton: {
    height: 52,
    borderRadius: 26,
    backgroundColor: '#4338CA',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    shadowColor: '#4338CA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonSpacer: {
    width: 20,
  },
  continueText: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
});
