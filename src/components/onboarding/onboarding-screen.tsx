import { router } from 'expo-router';
import React, { useCallback, useRef, useState } from 'react';
import {
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import {
  SchedulingIllustration,
  TrackingIllustration,
  WalletIllustration,
} from '@/components/onboarding/illustrations';
import { FontFamily } from '@/constants/theme';

interface OnboardingSlide {
  id: string;
  title: string;
  description: string;
  Illustration: React.ComponentType<{ width?: number; height?: number }>;
}

const SLIDES: OnboardingSlide[] = [
  {
    id: 'tracking',
    title: 'Acompanhe em Tempo Real',
    description:
      'Com o rastreamento em tempo real do Viaje Fácil, você está sempre no controle, garantindo uma viagem tranquila.',
    Illustration: TrackingIllustration,
  },
  {
    id: 'wallet',
    title: 'Pagamento Simplificado',
    description:
      'Com o Viaje Fácil, comprar o seu bilhete é simples, rápido e seguro. Pague comodamente através de uma carteira móvel ou com o seu cartão bancário, sem complicações.',
    Illustration: WalletIllustration,
  },
  {
    id: 'scheduling',
    title: 'Agendamento Flexível',
    description:
      'O Viaje Fácil oferece a liberdade de escolher a companhia que deseja para tornar sua viagem mais agradável.',
    Illustration: SchedulingIllustration,
  },
];

function ChevronLeftIcon({ color = '#4338CA' }: { color?: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M15 18L9 12L15 6"
        stroke={color}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ChevronRightIcon({ color = '#FFFFFF' }: { color?: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 18L15 12L9 6"
        stroke={color}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function PaginationDot({ active }: { active: boolean }) {
  const animatedStyle = useAnimatedStyle(() => ({
    width: withTiming(active ? 22 : 7, { duration: 220 }),
    backgroundColor: withTiming(active ? '#4338CA' : '#E0E7FF', { duration: 220 }),
  }));

  return <Animated.View style={[styles.dot, animatedStyle]} />;
}

export function OnboardingScreen() {
  const { width: windowWidth } = useWindowDimensions();
  const pageWidth = Platform.OS === 'web' ? Math.min(windowWidth, 480) : windowWidth;

  const flatListRef = useRef<FlatList<OnboardingSlide>>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const isFirstSlide = currentIndex === 0;
  const isLastSlide = currentIndex === SLIDES.length - 1;

  const finishOnboarding = useCallback(() => {
    router.push('/auth/phone-registration');
  }, []);

  const handleBack = useCallback(() => {
    if (currentIndex > 0) {
      const prevIndex = currentIndex - 1;
      flatListRef.current?.scrollToIndex({ index: prevIndex, animated: true });
      setCurrentIndex(prevIndex);
    }
  }, [currentIndex]);

  const handleNext = useCallback(() => {
    if (isLastSlide) {
      finishOnboarding();
      return;
    }
    const nextIndex = currentIndex + 1;
    flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
    setCurrentIndex(nextIndex);
  }, [currentIndex, finishOnboarding, isLastSlide]);

  const handleMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const offsetX = event.nativeEvent.contentOffset.x;
      const index = Math.round(offsetX / pageWidth);
      if (index >= 0 && index < SLIDES.length) {
        setCurrentIndex(index);
      }
    },
    [pageWidth],
  );

  const renderSlide = useCallback(
    ({ item }: { item: OnboardingSlide }) => {
      const { Illustration } = item;
      const illustrationWidth = Math.min(pageWidth - 48, 320);
      const illustrationHeight = Math.round(illustrationWidth * 0.82);

      return (
        <View style={[styles.slide, { width: pageWidth }]}>
          <View style={styles.illustrationContainer}>
            <Illustration width={illustrationWidth} height={illustrationHeight} />
          </View>

          <View style={styles.textContainer}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.description}>{item.description}</Text>
          </View>
        </View>
      );
    },
    [pageWidth],
  );

  return (
    <View style={styles.outerContainer}>
      <SafeAreaView style={[styles.safeArea, { width: pageWidth }]}>
        {/* Top Navigation Bar */}
        <View style={styles.topBar}>
          {!isFirstSlide ? (
            <Pressable
              onPress={handleBack}
              accessibilityRole="button"
              accessibilityLabel="Voltar"
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
              <ChevronLeftIcon />
            </Pressable>
          ) : (
            <View style={styles.topSpacer} />
          )}

          {!isLastSlide ? (
            <Pressable
              onPress={finishOnboarding}
              accessibilityRole="button"
              accessibilityLabel="Pular introdução"
              hitSlop={12}
              style={({ pressed }) => [styles.skipButton, pressed && styles.pressed]}>
              <Text style={styles.skipText}>Pular</Text>
            </Pressable>
          ) : (
            <View style={styles.topSpacer} />
          )}
        </View>

        {/* Swipeable Slides */}
        <FlatList
          ref={flatListRef}
          data={SLIDES}
          keyExtractor={(item) => item.id}
          renderItem={renderSlide}
          horizontal
          pagingEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleMomentumScrollEnd}
          getItemLayout={(_, index) => ({
            length: pageWidth,
            offset: pageWidth * index,
            index,
          })}
        />

        {/* Bottom Controls */}
        <View style={styles.bottomBar}>
          <View style={styles.pagination} accessibilityLabel={`Passo ${currentIndex + 1} de ${SLIDES.length}`}>
            {SLIDES.map((slide, index) => (
              <PaginationDot key={slide.id} active={index === currentIndex} />
            ))}
          </View>

          <Pressable
            onPress={handleNext}
            accessibilityRole="button"
            accessibilityLabel={isLastSlide ? 'Começar' : 'Próximo'}
            style={({ pressed }) => [styles.nextButton, pressed && styles.nextButtonPressed]}>
            <Text style={styles.nextButtonText}>
              {isLastSlide ? 'Começar' : 'Próximo'}
            </Text>
            <ChevronRightIcon />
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 8,
    height: 52,
  },
  topSpacer: {
    width: 36,
    height: 36,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipButton: {
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  skipText: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: '#475569',
  },
  slide: {
    flex: 1,
    justifyContent: 'space-between',
  },
  illustrationContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  textContainer: {
    paddingHorizontal: 28,
    paddingBottom: 36,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 23,
    color: '#1E293B',
    marginBottom: 12,
    letterSpacing: -0.3,
  },
  description: {
    fontFamily: FontFamily.regular,
    fontSize: 15,
    lineHeight: 22,
    color: '#64748B',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingTop: 8,
    paddingBottom: 24,
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 7,
    borderRadius: 4,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#4338CA',
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 24,
    shadowColor: '#4338CA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 4,
  },
  nextButtonPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  nextButtonText: {
    fontFamily: FontFamily.semibold,
    color: '#FFFFFF',
    fontSize: 15,
  },
  pressed: {
    opacity: 0.7,
  },
});
