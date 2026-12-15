import { Image } from 'expo-image';
import { Href, router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { FontFamily } from '@/constants/theme';
import {
  FacilityKey,
  MOCK_TRIPS,
  formatCityLabel,
  formatPriceMzn,
  getCityShortCode,
} from '@/constants/trips';

function BackArrowIcon({ color = '#0F172A' }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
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

function HeartIcon({ active }: { active: boolean }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 20.5C12 20.5 4 15.2 4 9.5C4 6.8 6.1 4.7 8.7 4.7C10.2 4.7 11.4 5.4 12 6.5C12.6 5.4 13.8 4.7 15.3 4.7C17.9 4.7 20 6.8 20 9.5C20 15.2 12 20.5 12 20.5Z"
        stroke={active ? '#E11D48' : '#0F172A'}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={active ? '#E11D48' : 'none'}
      />
    </Svg>
  );
}

function BusSmallIcon({ color = '#64748B' }: { color?: string }) {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
      <Rect x="4" y="4" width="16" height="14" rx="3" stroke={color} strokeWidth={1.8} />
      <Path d="M4 11H20" stroke={color} strokeWidth={1.8} />
      <Circle cx="8" cy="15" r="1" fill={color} />
      <Circle cx="16" cy="15" r="1" fill={color} />
      <Path d="M7 18V20M17 18V20" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

function FacilityIcon({ type }: { type: FacilityKey }) {
  const color = '#334155';
  switch (type) {
    case 'luggage':
      return (
        <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
          <Rect x="6" y="7" width="12" height="14" rx="2.5" stroke={color} strokeWidth={1.7} />
          <Path d="M9 7V5C9 4.44772 9.44772 4 10 4H14C14.5523 4 15 4.44772 15 5V7" stroke={color} strokeWidth={1.7} />
          <Path d="M10 11V17M14 11V17" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
        </Svg>
      );
    case 'food':
      return (
        <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
          <Path d="M6 12H18L16.5 20H7.5L6 12Z" stroke={color} strokeWidth={1.7} strokeLinejoin="round" />
          <Path d="M7 12C7 8.5 9.2 6 12 6C14.8 6 17 8.5 17 12" stroke={color} strokeWidth={1.7} />
          <Circle cx="12" cy="4.5" r="1.2" fill={color} />
        </Svg>
      );
    case 'charging':
      return (
        <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
          <Path d="M13 2L4 14H12L11 22L20 10H12L13 2Z" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );
    case 'wifi':
      return (
        <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
          <Path d="M5 12.5C8.8 9 15.2 9 19 12.5" stroke={color} strokeWidth={1.7} strokeLinecap="round" />
          <Path d="M8.5 15.8C10.5 14 13.5 14 15.5 15.8" stroke={color} strokeWidth={1.7} strokeLinecap="round" />
          <Circle cx="12" cy="19" r="1.2" fill={color} />
        </Svg>
      );
    case 'ac':
      return (
        <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
          <Path d="M12 3V21M3 12H21M5.6 5.6L18.4 18.4M18.4 5.6L5.6 18.4" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
        </Svg>
      );
  }
}

const FACILITY_LABELS: Record<FacilityKey, string> = {
  luggage: 'Bagagem (20 kg)',
  food: 'Alimentação',
  charging: 'Tomada USB',
  wifi: 'Wi-Fi Grátis',
  ac: 'Ar Condicionado',
};

export default function BusDetailsScreen() {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const containerWidth = Platform.OS === 'web' ? Math.min(windowWidth, 480) : windowWidth;

  const params = useLocalSearchParams<{
    tripId?: string;
    origin?: string;
    destination?: string;
    passengers?: string;
    departureDate?: string;
  }>();

  const trip = MOCK_TRIPS.find((t) => t.id === params.tripId) ?? MOCK_TRIPS[0];
  const originRaw = params.origin || 'Maputo, Moçambique';
  const destinationRaw = params.destination || 'Beira, Moçambique';
  const passengersCount = Math.max(1, Number(params.passengers) || 1);
  const departureDateLabel = params.departureDate || 'Hoje';

  const originCode = getCityShortCode(originRaw);
  const destinationCode = getCityShortCode(destinationRaw);
  const originLabel = formatCityLabel(originRaw);
  const destinationLabel = formatCityLabel(destinationRaw);

  const [favorite, setFavorite] = useState(false);

  return (
    <View style={styles.outerContainer}>
      <View style={[styles.innerContainer, { width: containerWidth }]}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
          showsVerticalScrollIndicator={false}>
          {/* Top Hero Bus Image */}
          <View style={styles.heroWrapper}>
            <Image source={trip.busImage} style={styles.heroImage} contentFit="cover" />

            {/* Subtle dark gradient at top for header readability */}
            <View style={styles.heroTopGradient} pointerEvents="none">
              <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
                <Defs>
                  <LinearGradient id="heroTopOverlay" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0%" stopColor="#0F172A" stopOpacity="0.65" />
                    <Stop offset="60%" stopColor="#0F172A" stopOpacity="0.25" />
                    <Stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
                  </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="100" height="100" fill="url(#heroTopOverlay)" />
              </Svg>
            </View>

            {/* Overlaid Header */}
            <View style={[styles.headerRow, { top: insets.top + 8 }]}>
              <Pressable
                onPress={() => (router.canGoBack() ? router.back() : router.replace('/search-results'))}
                accessibilityRole="button"
                accessibilityLabel="Voltar"
                style={({ pressed }) => [styles.headerCircleBtn, pressed && styles.pressed]}>
                <BackArrowIcon color="#0F172A" />
              </Pressable>

              <Text style={styles.headerTitle}>Detalhes do Autocarro</Text>

              <Pressable
                onPress={() => setFavorite((prev) => !prev)}
                accessibilityRole="button"
                accessibilityLabel={favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                style={({ pressed }) => [styles.headerCircleBtn, pressed && styles.pressed]}>
                <HeartIcon active={favorite} />
              </Pressable>
            </View>
          </View>

          {/* Details Content */}
          <View style={styles.contentSection}>
            {/* Company Identity + Class Badge */}
            <View style={styles.companyRow}>
              <View style={styles.companyIdentity}>
                <View style={styles.logoCircle}>
                  <Image source={trip.logoImage} style={styles.logoImage} contentFit="contain" />
                </View>

                <Text style={styles.companyName}>{trip.companyName}</Text>
              </View>

              <View
                style={[
                  styles.busTypeBadge,
                  trip.isAc ? styles.busTypeBadgeAc : styles.busTypeBadgeStandard,
                ]}>
                <Text
                  style={[
                    styles.busTypeText,
                    trip.isAc ? styles.busTypeTextAc : styles.busTypeTextStandard,
                  ]}>
                  {trip.busType}
                </Text>
              </View>
            </View>

            {/* Route Timeline */}
            <View style={styles.routeDetailsRow}>
              <View style={styles.endpointLeft}>
                <Text style={styles.cityCode}>{originCode}</Text>
                <Text style={styles.citySub} numberOfLines={1}>
                  {originLabel}
                </Text>
                <Text style={styles.timeText}>{trip.departureTime}</Text>
              </View>

              <View style={styles.durationCenter}>
                <Text style={styles.durationText}>{trip.durationLabel}</Text>
                <View style={styles.timelineRow}>
                  <BusSmallIcon color="#475569" />
                  <View style={styles.svgDashWrapper}>
                    <Svg width="100%" height={2}>
                      <Line
                        x1="0"
                        y1="1"
                        x2="100%"
                        y2="1"
                        stroke="#94A3B8"
                        strokeWidth={1.3}
                        strokeDasharray="3 3"
                        strokeLinecap="round"
                      />
                    </Svg>
                  </View>
                  <View style={styles.timelineDot} />
                </View>
                <Text style={styles.stopsText}>{trip.stopsLabel}</Text>
              </View>

              <View style={styles.endpointRight}>
                <Text style={styles.cityCode}>{destinationCode}</Text>
                <Text style={styles.citySub} numberOfLines={1}>
                  {destinationLabel}
                </Text>
                <Text style={styles.timeText}>{trip.arrivalTime}</Text>
              </View>
            </View>

            {/* 3 Info Cards: Date, Remaining, Seat */}
            <View style={styles.infoGrid}>
              <View style={styles.infoBox}>
                <Text style={styles.infoBoxLabel}>Data</Text>
                <Text style={styles.infoBoxValue} numberOfLines={1}>
                  {departureDateLabel}
                </Text>
              </View>

              <View style={styles.infoBox}>
                <Text style={styles.infoBoxLabel}>Disponíveis</Text>
                <Text style={styles.infoBoxValue}>{trip.remainingSeats} lugares</Text>
              </View>

              <View style={styles.infoBox}>
                <Text style={styles.infoBoxLabel}>Lugar</Text>
                <Text style={styles.infoBoxValue}>{trip.defaultSeat}</Text>
              </View>
            </View>

            <View style={styles.sectionDivider} />

            {/* Facilities */}
            <Text style={styles.facilitiesTitle}>Comodidades</Text>
            <View style={styles.facilitiesGrid}>
              {trip.facilities.map((facility) => (
                <View key={facility} style={styles.facilityChip}>
                  <FacilityIcon type={facility} />
                  <Text style={styles.facilityText}>{FACILITY_LABELS[facility]}</Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Sticky Bottom CTA Bar */}
        <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View>
            <View style={styles.priceLine}>
              <Text style={styles.bottomPrice}>{formatPriceMzn(trip.priceMzn)}</Text>
              <Text style={styles.bottomPerPerson}> / passageiro</Text>
            </View>
            {passengersCount > 1 && (
              <Text style={styles.bottomTotal}>
                Total ({passengersCount}): {formatPriceMzn(trip.priceMzn * passengersCount)}
              </Text>
            )}
          </View>

          <Pressable
            onPress={() =>
              router.push({
                pathname: '/choose-pickup',
                params: {
                  tripId: trip.id,
                  origin: originRaw,
                  destination: destinationRaw,
                  passengers: String(passengersCount),
                  departureDate: departureDateLabel,
                },
              } as unknown as Href)
            }
            accessibilityRole="button"
            accessibilityLabel={`Reservar lugar na ${trip.companyName}`}
            style={({ pressed }) => [styles.bookButton, pressed && styles.buttonPressed]}>
            <Text style={styles.bookButtonText}>Reservar Lugar</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  innerContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  heroWrapper: {
    width: '100%',
    height: 270,
    backgroundColor: '#E2E8F0',
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroTopGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 110,
  },
  headerRow: {
    position: 'absolute',
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 2,
  },
  headerCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  headerTitle: {
    fontFamily: FontFamily.semibold,
    fontSize: 17,
    color: '#FFFFFF',
  },
  contentSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  companyIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    marginRight: 8,
  },
  logoCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
    overflow: 'hidden',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  companyName: {
    fontFamily: FontFamily.semibold,
    fontSize: 16,
    color: '#0F172A',
    flexShrink: 1,
  },
  busTypeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  busTypeBadgeAc: {
    backgroundColor: '#EEF2FF',
  },
  busTypeBadgeStandard: {
    backgroundColor: '#FEF3C7',
  },
  busTypeText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
  },
  busTypeTextAc: {
    color: '#4338CA',
  },
  busTypeTextStandard: {
    color: '#B45309',
  },
  routeDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  endpointLeft: {
    flex: 1,
    alignItems: 'flex-start',
  },
  endpointRight: {
    flex: 1,
    alignItems: 'flex-end',
  },
  cityCode: {
    fontFamily: FontFamily.bold,
    fontSize: 19,
    color: '#0F172A',
    marginBottom: 2,
  },
  citySub: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: '#64748B',
    marginBottom: 6,
  },
  timeText: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
    color: '#0F172A',
  },
  durationCenter: {
    flex: 1.2,
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  durationText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: '#0F172A',
    marginBottom: 6,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 6,
  },
  svgDashWrapper: {
    flex: 1,
    height: 2,
    justifyContent: 'center',
    marginHorizontal: 5,
  },
  timelineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#0F172A',
  },
  stopsText: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: '#64748B',
  },
  infoGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 22,
  },
  infoBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 11,
    backgroundColor: '#FFFFFF',
  },
  infoBoxLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: '#64748B',
    marginBottom: 4,
  },
  infoBoxValue: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    color: '#0F172A',
  },
  sectionDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginBottom: 20,
  },
  facilitiesTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
    marginBottom: 14,
  },
  facilitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  facilityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  facilityText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: '#1E293B',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingHorizontal: 20,
    paddingTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 8,
  },
  priceLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  bottomPrice: {
    fontFamily: FontFamily.bold,
    fontSize: 20,
    color: '#0F172A',
  },
  bottomPerPerson: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: '#64748B',
  },
  bottomTotal: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: '#4338CA',
    marginTop: 2,
  },
  bookButton: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 28,
  },
  bookButtonText: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.75,
  },
  buttonPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
});
