import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

interface AuthHeaderProps {
  currentStep: number;
  totalSteps?: number;
  onBack?: () => void;
}

function ArrowLeftIcon({ color = '#1E293B' }: { color?: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M19 12H5M5 12L11 18M5 12L11 6"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ArrowRightIcon({ color = '#FFFFFF' }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 12H19M19 12L13 6M19 12L13 18"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function AuthHeader({ currentStep, totalSteps = 2, onBack }: AuthHeaderProps) {
  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (router.canGoBack()) {
      router.back();
    }
  };

  return (
    <View style={styles.header}>
      <Pressable
        onPress={handleBack}
        accessibilityRole="button"
        accessibilityLabel="Voltar"
        hitSlop={12}
        style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
        <ArrowLeftIcon color="#4338CA" />
      </Pressable>

      <View
        style={styles.progressContainer}
        accessibilityLabel={`Etapa ${currentStep + 1} de ${totalSteps}`}>
        {Array.from({ length: totalSteps }).map((_, index) => {
          const isActive = index === currentStep;
          return (
            <View
              key={index}
              style={[styles.dot, isActive ? styles.activeDot : styles.inactiveDot]}
            />
          );
        })}
      </View>

      <View style={styles.rightSpacer} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 8,
    height: 52,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 7,
    borderRadius: 4,
  },
  activeDot: {
    width: 22,
    backgroundColor: '#4338CA',
  },
  inactiveDot: {
    width: 7,
    backgroundColor: '#E0E7FF',
  },
  rightSpacer: {
    width: 36,
    height: 36,
  },
  pressed: {
    opacity: 0.7,
  },
});
