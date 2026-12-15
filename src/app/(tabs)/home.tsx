import { Image } from 'expo-image';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { CalendarModal, formatShortDatePt } from '@/components/home/calendar-modal';
import { CompaniesSection } from '@/components/home/companies-section';
import { PopularRoutesMap } from '@/components/home/popular-routes-map';
import { FontFamily } from '@/constants/theme';
import { useUserProfile } from '@/context/user-profile-context';

type TripType = 'one-way' | 'round-trip';
type ActiveDateField = 'departure' | 'return' | null;

function LocationPinSmall({ color = '#FFFFFF' }: { color?: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 10C21 17 12 23 12 23C12 23 3 17 3 10C3 5.02944 7.02944 1 12 1C16.9706 1 21 5.02944 21 10Z"
        stroke={color}
        strokeWidth={2}
      />
      <Circle cx="12" cy="10" r="3" stroke={color} strokeWidth={2} />
    </Svg>
  );
}

function ChevronDownSmall({ color = '#FFFFFF' }: { color?: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 9L12 15L18 9"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function BellIcon({ color = '#1E293B' }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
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

function UserIcon({ color = '#4338CA', size = 20 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M20 21V19C20 16.7909 18.2091 15 16 15H8C5.79086 15 4 16.7909 4 19V21"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Circle cx="12" cy="7" r="4" stroke={color} strokeWidth={1.8} />
    </Svg>
  );
}

function SwapIcon({ color = '#4338CA' }: { color?: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M7 16V4M7 4L3 8M7 4L11 8M17 8V20M17 20L13 16M17 20L21 16"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function CalendarIcon({ color = '#4338CA' }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="4" width="18" height="18" rx="3" stroke={color} strokeWidth={1.8} />
      <Path d="M16 2V6M8 2V6M3 10H21" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const containerWidth = Platform.OS === 'web' ? Math.min(windowWidth, 480) : windowWidth;

  const { profile } = useUserProfile();
  const firstName = profile.fullName ? profile.fullName.split(' ')[0] : 'Viajante';

  const [tripType, setTripType] = useState<TripType>('one-way');
  const [origin, setOrigin] = useState('Maputo, Moçambique');
  const [destination, setDestination] = useState('Beira, Moçambique');

  const today = useMemo(() => new Date(), []);
  const [departureDate, setDepartureDate] = useState<Date>(() => new Date());
  const [returnDate, setReturnDate] = useState<Date>(() => {
    const next = new Date();
    next.setDate(next.getDate() + 5);
    return next;
  });
  const [activeDateField, setActiveDateField] = useState<ActiveDateField>(null);
  const [passengers, setPassengers] = useState(1);

  const handleSwapLocations = () => {
    setOrigin(destination);
    setDestination(origin);
  };

  const handleSelectDate = (selected: Date) => {
    if (activeDateField === 'departure') {
      setDepartureDate(selected);
      if (returnDate.getTime() < selected.getTime()) {
        const nextReturn = new Date(selected);
        nextReturn.setDate(nextReturn.getDate() + 1);
        setReturnDate(nextReturn);
      }
    } else if (activeDateField === 'return') {
      setReturnDate(selected);
    }
  };

  const handleSearch = () => {
    const trimmedOrigin = origin.trim();
    const trimmedDestination = destination.trim();
    if (!trimmedOrigin || !trimmedDestination) {
      return;
    }

    router.push({
      pathname: '/search-results',
      params: {
        origin: trimmedOrigin,
        destination: trimmedDestination,
        passengers: String(passengers),
        departureDate: formatShortDatePt(departureDate),
        tripType,
        returnDate: formatShortDatePt(returnDate),
      },
    });
  };

  return (
    <View style={styles.outerContainer}>
      <ScrollView
        style={[styles.scrollView, { width: containerWidth }]}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}>
        {/* Top Hero Banner */}
        <View style={[styles.heroContainer, { paddingTop: insets.top + 12 }]}>
          <Image
            source={require('@/assets/images/bus-hero.jpg')}
            style={styles.heroImage}
            contentFit="cover"
          />
          <View style={styles.heroOverlay} />

          <View style={styles.headerRow}>
            <View style={styles.greetingBlock}>
              <Text style={styles.greetingText}>Olá, {firstName}</Text>
              <Pressable style={styles.locationRow}>
                <LocationPinSmall color="#FFFFFF" />
                <Text style={styles.locationText}>Maputo, Moçambique</Text>
                <ChevronDownSmall color="#FFFFFF" />
              </Pressable>
            </View>

            <View style={styles.headerActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Notificações"
                style={({ pressed }) => [styles.iconCircleButton, pressed && styles.pressed]}>
                <BellIcon color="#1E293B" />
              </Pressable>

              <Pressable
                onPress={() => router.push('/profile')}
                accessibilityRole="button"
                accessibilityLabel="Perfil"
                style={({ pressed }) => [styles.avatarButton, pressed && styles.pressed]}>
                {profile.avatarUri ? (
                  <Image
                    source={{ uri: profile.avatarUri }}
                    style={styles.avatarImage}
                    contentFit="cover"
                  />
                ) : (
                  <UserIcon color="#4338CA" />
                )}
              </Pressable>
            </View>
          </View>
        </View>

        {/* Floating Search Card */}
        <View style={styles.searchCard}>
          {/* Trip Type Badges */}
          <View style={styles.badgesRow}>
            <Pressable
              onPress={() => setTripType('one-way')}
              accessibilityRole="button"
              accessibilityState={{ selected: tripType === 'one-way' }}
              style={({ pressed }) => [
                styles.badge,
                tripType === 'one-way' ? styles.badgeActive : styles.badgeInactive,
                pressed && styles.pressed,
              ]}>
              <Text
                style={[
                  styles.badgeText,
                  tripType === 'one-way' ? styles.badgeTextActive : styles.badgeTextInactive,
                ]}>
                Apenas ida
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setTripType('round-trip')}
              accessibilityRole="button"
              accessibilityState={{ selected: tripType === 'round-trip' }}
              style={({ pressed }) => [
                styles.badge,
                tripType === 'round-trip' ? styles.badgeActive : styles.badgeInactive,
                pressed && styles.pressed,
              ]}>
              <Text
                style={[
                  styles.badgeText,
                  tripType === 'round-trip' ? styles.badgeTextActive : styles.badgeTextInactive,
                ]}>
                Ida e volta
              </Text>
            </Pressable>
          </View>

          {/* Origin & Destination */}
          <View style={styles.routeFieldsWrapper}>
            <View style={styles.routeField}>
              <Text style={styles.fieldLabel}>Ponto de Partida</Text>
              <TextInput
                value={origin}
                onChangeText={setOrigin}
                placeholder="Informe o ponto de partida"
                placeholderTextColor="#94A3B8"
                style={styles.routeInput}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.routeField}>
              <Text style={styles.fieldLabel}>Destino</Text>
              <TextInput
                value={destination}
                onChangeText={setDestination}
                placeholder="Informe o destino"
                placeholderTextColor="#94A3B8"
                style={styles.routeInput}
              />
            </View>

            <Pressable
              onPress={handleSwapLocations}
              accessibilityRole="button"
              accessibilityLabel="Inverter ponto de partida e destino"
              style={({ pressed }) => [styles.swapButton, pressed && styles.pressed]}>
              <SwapIcon color="#4338CA" />
            </Pressable>
          </View>

          {/* Date Pickers */}
          {tripType === 'one-way' ? (
            <Pressable
              onPress={() => setActiveDateField('departure')}
              accessibilityRole="button"
              accessibilityLabel="Selecionar data de ida"
              style={({ pressed }) => [styles.singleDateBox, pressed && styles.pressed]}>
              <View>
                <Text style={styles.dateLabel}>Data de ida</Text>
                <Text style={styles.dateValue}>{formatShortDatePt(departureDate)}</Text>
              </View>
              <View style={styles.calendarIconWrapper}>
                <CalendarIcon color="#4338CA" />
              </View>
            </Pressable>
          ) : (
            <View style={styles.datesRow}>
              <Pressable
                onPress={() => setActiveDateField('departure')}
                accessibilityRole="button"
                accessibilityLabel="Selecionar data de ida"
                style={({ pressed }) => [styles.dateBox, pressed && styles.pressed]}>
                <Text style={styles.dateLabel}>Ida</Text>
                <Text style={styles.dateValue}>{formatShortDatePt(departureDate)}</Text>
              </Pressable>

              <Pressable
                onPress={() => setActiveDateField('departure')}
                style={styles.calendarIconWrapper}>
                <CalendarIcon color="#4338CA" />
              </Pressable>

              <Pressable
                onPress={() => setActiveDateField('return')}
                accessibilityRole="button"
                accessibilityLabel="Selecionar data de volta"
                style={({ pressed }) => [styles.dateBox, pressed && styles.pressed]}>
                <Text style={styles.dateLabel}>Volta</Text>
                <Text style={styles.dateValue}>{formatShortDatePt(returnDate)}</Text>
              </Pressable>
            </View>
          )}

          {/* Passengers Selector */}
          <View style={styles.passengersBox}>
            <View style={styles.passengersLeft}>
              <View style={styles.passengerIconBadge}>
                <UserIcon color="#4338CA" size={18} />
              </View>
              <View>
                <Text style={styles.dateLabel}>Passageiros</Text>
                <Text style={styles.dateValue}>
                  {passengers} {passengers === 1 ? 'passageiro' : 'passageiros'}
                </Text>
              </View>
            </View>

            <View style={styles.stepper}>
              <Pressable
                onPress={() => setPassengers((prev) => Math.max(1, prev - 1))}
                disabled={passengers <= 1}
                accessibilityRole="button"
                accessibilityLabel="Diminuir passageiros"
                style={({ pressed }) => [
                  styles.stepperButton,
                  passengers <= 1 && styles.stepperButtonDisabled,
                  pressed && passengers > 1 && styles.pressed,
                ]}>
                <Text
                  style={[
                    styles.stepperButtonText,
                    passengers <= 1 && styles.stepperButtonTextDisabled,
                  ]}>
                  −
                </Text>
              </Pressable>

              <Text style={styles.stepperCount}>{passengers}</Text>

              <Pressable
                onPress={() => setPassengers((prev) => Math.min(10, prev + 1))}
                disabled={passengers >= 10}
                accessibilityRole="button"
                accessibilityLabel="Aumentar passageiros"
                style={({ pressed }) => [
                  styles.stepperButton,
                  passengers >= 10 && styles.stepperButtonDisabled,
                  pressed && passengers < 10 && styles.pressed,
                ]}>
                <Text
                  style={[
                    styles.stepperButtonText,
                    passengers >= 10 && styles.stepperButtonTextDisabled,
                  ]}>
                  +
                </Text>
              </Pressable>
            </View>
          </View>

          <Pressable
            onPress={handleSearch}
            accessibilityRole="button"
            accessibilityLabel="Pesquisar rotas"
            style={({ pressed }) => [styles.searchButton, pressed && styles.buttonPressed]}>
            <Text style={styles.searchButtonText}>Pesquisar</Text>
          </Pressable>
        </View>

        {/* Companies Section */}
        <CompaniesSection />

        {/* Popular Routes Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Rotas Populares</Text>
          <Pressable onPress={() => router.push('/routes')} hitSlop={8}>
            <Text style={styles.seeMoreText}>Ver mais</Text>
          </Pressable>
        </View>

        <View style={styles.mapWrapper}>
          <PopularRoutesMap />
        </View>
      </ScrollView>

      {/* Working Calendar Modal */}
      {activeDateField !== null && (
        <CalendarModal
          visible
          title={activeDateField === 'departure' ? 'Selecionar data de ida' : 'Selecionar data de volta'}
          selectedDate={activeDateField === 'departure' ? departureDate : returnDate}
          minDate={activeDateField === 'departure' ? today : departureDate}
          onSelect={handleSelectDate}
          onClose={() => setActiveDateField(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  heroContainer: {
    height: 256,
    width: '100%',
    position: 'relative',
    paddingHorizontal: 20,
  },
  heroImage: {
    ...StyleSheet.absoluteFill,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 23, 42, 0.32)',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 1,
  },
  greetingBlock: {
    gap: 4,
  },
  greetingText: {
    fontFamily: FontFamily.bold,
    fontSize: 21,
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  locationText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.92)',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconCircleButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  avatarButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EEF2FF',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  searchCard: {
    marginTop: -46,
    marginHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 6,
  },
  badgesRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  badge: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  badgeActive: {
    backgroundColor: '#4338CA',
  },
  badgeInactive: {
    backgroundColor: '#F1F5F9',
  },
  badgeText: {
    fontFamily: FontFamily.semibold,
    fontSize: 12.5,
  },
  badgeTextActive: {
    color: '#FFFFFF',
  },
  badgeTextInactive: {
    color: '#64748B',
  },
  routeFieldsWrapper: {
    position: 'relative',
  },
  routeField: {
    paddingVertical: 6,
    paddingRight: 48,
  },
  fieldLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    marginBottom: 2,
  },
  routeInput: {
    fontFamily: FontFamily.semibold,
    fontSize: 15.5,
    color: '#1E293B',
    paddingVertical: 2,
    paddingHorizontal: 0,
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 8,
  },
  swapButton: {
    position: 'absolute',
    right: 0,
    top: '50%',
    marginTop: -20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  singleDateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    marginTop: 14,
    marginBottom: 12,
  },
  datesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
    marginBottom: 12,
  },
  dateBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
  },
  dateLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: '#64748B',
    marginBottom: 2,
  },
  dateValue: {
    fontFamily: FontFamily.semibold,
    fontSize: 13.5,
    color: '#1E293B',
  },
  calendarIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  passengersBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
  },
  passengersLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  passengerIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepperButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperButtonDisabled: {
    backgroundColor: '#F1F5F9',
  },
  stepperButtonText: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: '#4338CA',
    lineHeight: 18,
  },
  stepperButtonTextDisabled: {
    color: '#94A3B8',
  },
  stepperCount: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: '#1E293B',
    minWidth: 18,
    textAlign: 'center',
  },
  searchButton: {
    height: 48,
    borderRadius: 24,
    backgroundColor: '#4338CA',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4338CA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 4,
  },
  searchButtonText: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 17,
    color: '#1E293B',
  },
  seeMoreText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: '#4338CA',
  },
  mapWrapper: {
    paddingHorizontal: 20,
  },
  pressed: {
    opacity: 0.75,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
});
