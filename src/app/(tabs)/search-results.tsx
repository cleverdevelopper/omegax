import { Image, ImageSource } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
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
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

import { FontFamily } from '@/constants/theme';
import {
  MOCK_TRIPS,
  formatCityLabel,
  formatPriceMzn,
  getCityShortCode,
} from '@/constants/trips';

type FilterKey = 'fastest' | 'recommended' | 'cheapest' | 'vip';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'fastest', label: 'Mais Rápido' },
  { key: 'recommended', label: 'Recomendado' },
  { key: 'cheapest', label: 'Mais Barato' },
  { key: 'vip', label: 'Executivo / VIP' },
];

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

function SlidersIcon({ color = '#0F172A' }: { color?: string }) {
  return (
    <Svg width={19} height={19} viewBox="0 0 24 24" fill="none">
      <Path d="M4 8H13M17 8H20" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Circle cx="15" cy="8" r="2.2" stroke={color} strokeWidth={1.8} />
      <Path d="M4 16H7M11 16H20" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Circle cx="9" cy="16" r="2.2" stroke={color} strokeWidth={1.8} />
    </Svg>
  );
}

function DashedLine({
  color = '#CBD5E1',
  dash = '4 4',
  strokeWidth = 1.4,
  horizontalMargin = 0,
}: {
  color?: string;
  dash?: string;
  strokeWidth?: number;
  horizontalMargin?: number;
}) {
  return (
    <View style={[styles.svgDashWrapper, { marginHorizontal: horizontalMargin }]}>
      <Svg width="100%" height={2}>
        <Line
          x1="0"
          y1="1"
          x2="100%"
          y2="1"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={dash}
          strokeLinecap="round"
        />
      </Svg>
    </View>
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

function TicketSmallIcon({ color = '#64748B' }: { color?: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 8C3 6.89543 3.89543 6 5 6H19C20.1046 6 21 6.89543 21 8V10C19.8954 10 19 10.8954 19 12C19 13.1046 19.8954 14 21 14V16C21 17.1046 20.1046 18 19 18H5C3.89543 18 3 17.1046 3 16V14C4.10457 14 5 13.1046 5 12C5 10.8954 4.10457 10 3 10V8Z"
        stroke={color}
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M10 9.5V14.5" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeDasharray="2 2" />
    </Svg>
  );
}

function CompanyLogo({ source }: { source: ImageSource | number }) {
  return (
    <View style={styles.logoCircle}>
      <Image source={source} style={styles.logoImage} contentFit="contain" />
    </View>
  );
}

export default function SearchResultsScreen() {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const containerWidth = Platform.OS === 'web' ? Math.min(windowWidth, 480) : windowWidth;

  const params = useLocalSearchParams<{
    origin?: string;
    destination?: string;
    passengers?: string;
    departureDate?: string;
    tripType?: string;
    returnDate?: string;
  }>();

  const originRaw = params.origin || 'Maputo, Moçambique';
  const destinationRaw = params.destination || 'Beira, Moçambique';
  const passengersCount = Math.max(1, Number(params.passengers) || 1);
  const departureDateLabel = params.departureDate || 'Hoje';
  const isRoundTrip = params.tripType === 'round-trip';

  const originCode = getCityShortCode(originRaw);
  const destinationCode = getCityShortCode(destinationRaw);
  const originLabel = formatCityLabel(originRaw);
  const destinationLabel = formatCityLabel(destinationRaw);

  const [activeFilter, setActiveFilter] = useState<FilterKey>('fastest');

  const filteredTrips = useMemo(() => {
    const list = [...MOCK_TRIPS];
    switch (activeFilter) {
      case 'fastest':
        return list.sort((a, b) => a.durationMinutes - b.durationMinutes);
      case 'recommended':
        return list.sort((a, b) => b.rating - a.rating);
      case 'cheapest':
        return list.sort((a, b) => a.priceMzn - b.priceMzn);
      case 'vip':
        return list.filter((t) => t.isVip);
      default:
        return list;
    }
  }, [activeFilter]);

  return (
    <View style={styles.outerContainer}>
      <View style={[styles.innerContainer, { width: containerWidth, paddingTop: insets.top + 8 }]}>
        {/* Top Navigation Header */}
        <View style={styles.headerRow}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            style={({ pressed }) => [styles.headerCircleBtn, pressed && styles.pressed]}>
            <BackArrowIcon color="#0F172A" />
          </Pressable>

          <Text style={styles.headerTitle}>Viagens Disponíveis</Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Filtrar resultados"
            style={({ pressed }) => [styles.headerCircleBtn, pressed && styles.pressed]}>
            <SlidersIcon color="#0F172A" />
          </Pressable>
        </View>

        {/* Route Summary Header (Codes + Dashed Bus Line + Count) */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryTopRow}>
            <Text style={styles.summaryCode}>{originCode}</Text>

            <View style={styles.summaryLineWrapper}>
              <BusSmallIcon color="#475569" />
              <DashedLine color="#94A3B8" dash="3 3" strokeWidth={1.3} horizontalMargin={6} />
              <View style={styles.summaryDot} />
            </View>

            <Text style={[styles.summaryCode, styles.summaryCodeRight]}>{destinationCode}</Text>
          </View>

          <View style={styles.routeSummaryRow}>
            <Text style={styles.summaryCity} numberOfLines={1}>
              {originLabel}
            </Text>
            <Text style={styles.summaryCount}>
              {filteredTrips.length} {filteredTrips.length === 1 ? 'resultado' : 'resultados'}
            </Text>
            <Text style={[styles.summaryCity, styles.summaryCityRight]} numberOfLines={1}>
              {destinationLabel}
            </Text>
          </View>
        </View>

        {/* Search Context Meta Pill */}
        <View style={styles.metaPillRow}>
          <View style={styles.metaPill}>
            <Text style={styles.metaPillText}>
              {departureDateLabel}
              {isRoundTrip && params.returnDate ? ` → ${params.returnDate}` : ''}
              {'  •  '}
              {passengersCount} {passengersCount === 1 ? 'passageiro' : 'passageiros'}
            </Text>
          </View>
        </View>

        {/* Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContainer}
          style={styles.filtersScroll}>
          {FILTERS.map((filter) => {
            const isActive = activeFilter === filter.key;
            return (
              <Pressable
                key={filter.key}
                onPress={() => setActiveFilter(filter.key)}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                style={({ pressed }) => [
                  styles.filterChip,
                  isActive ? styles.filterChipActive : styles.filterChipInactive,
                  pressed && styles.pressed,
                ]}>
                <Text
                  style={[
                    styles.filterChipText,
                    isActive ? styles.filterChipTextActive : styles.filterChipTextInactive,
                  ]}>
                  {filter.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Results List */}
        <ScrollView
          style={styles.resultsScroll}
          contentContainerStyle={[
            styles.resultsContent,
            { paddingBottom: insets.bottom + 104 },
          ]}
          showsVerticalScrollIndicator={false}>
          {filteredTrips.map((trip) => {
            const totalPrice = trip.priceMzn * passengersCount;

            return (
              <Pressable
                key={trip.id}
                onPress={() =>
                  router.push({
                    pathname: '/bus-details',
                    params: {
                      tripId: trip.id,
                      origin: originRaw,
                      destination: destinationRaw,
                      passengers: String(passengersCount),
                      departureDate: departureDateLabel,
                    },
                  })
                }
                accessibilityRole="button"
                accessibilityLabel={`Selecionar viagem ${trip.companyName}`}
                style={({ pressed }) => [styles.ticketCard, pressed && styles.cardPressed]}>
                {/* Top: Company Logo + Name + Bus Class Badge */}
                <View style={styles.cardTopRow}>
                  <View style={styles.companyIdentity}>
                    <CompanyLogo source={trip.logoImage} />
                    <Text style={styles.companyName} numberOfLines={1}>
                      {trip.companyName}
                    </Text>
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

                {/* Middle: Route Codes, Times, Duration & Stops */}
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
                      <DashedLine
                        color="#94A3B8"
                        dash="3 3"
                        strokeWidth={1.3}
                        horizontalMargin={5}
                      />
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

                {/* Perforated Ticket Divider */}
                <View style={styles.ticketDividerRow}>
                  <View style={styles.notchLeft} />
                  <DashedLine
                    color="#CBD5E1"
                    dash="5 5"
                    strokeWidth={1.4}
                    horizontalMargin={8}
                  />
                  <View style={styles.notchRight} />
                </View>

                {/* Bottom: Remaining Seats + Price */}
                <View style={styles.cardBottomRow}>
                  <View style={styles.seatsRow}>
                    <TicketSmallIcon color="#64748B" />
                    <Text style={styles.seatsText}>
                      {trip.remainingSeats} lugares disponíveis
                    </Text>
                  </View>

                  <View style={styles.priceBlock}>
                    <Text style={styles.priceText}>{formatPriceMzn(totalPrice)}</Text>
                    {passengersCount > 1 && (
                      <Text style={styles.pricePerPerson}>
                        {formatPriceMzn(trip.priceMzn)} / pass.
                      </Text>
                    )}
                  </View>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: '#F4F6FB',
    alignItems: 'center',
  },
  innerContainer: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 14,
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
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  headerTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 17,
    color: '#0F172A',
  },
  summaryContainer: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  summaryCode: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
    color: '#0F172A',
    minWidth: 56,
  },
  summaryCodeRight: {
    textAlign: 'right',
  },
  summaryLineWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  summaryDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#0F172A',
  },
  routeSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryCity: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: '#64748B',
  },
  summaryCityRight: {
    textAlign: 'right',
  },
  summaryCount: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: '#0F172A',
    paddingHorizontal: 8,
  },
  metaPillRow: {
    alignItems: 'center',
    marginBottom: 14,
  },
  metaPill: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  metaPillText: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: '#334155',
  },
  filtersScroll: {
    flexGrow: 0,
    marginBottom: 14,
  },
  filtersContainer: {
    paddingHorizontal: 20,
    gap: 10,
  },
  filterChip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
  },
  filterChipActive: {
    backgroundColor: '#0F172A',
    borderColor: '#0F172A',
  },
  filterChipInactive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
  },
  filterChipText: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  filterChipTextInactive: {
    color: '#1E293B',
  },
  resultsScroll: {
    flex: 1,
  },
  resultsContent: {
    paddingHorizontal: 20,
    gap: 16,
  },
  ticketCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingTop: 16,
    paddingBottom: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
    overflow: 'hidden',
  },
  cardPressed: {
    opacity: 0.96,
    transform: [{ scale: 0.992 }],
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  companyIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    marginRight: 8,
  },
  logoCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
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
    fontSize: 15,
    color: '#0F172A',
    flexShrink: 1,
  },
  busTypeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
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
    fontSize: 11,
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
    paddingHorizontal: 16,
    marginBottom: 14,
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
    fontSize: 18,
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
    fontSize: 14,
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
  ticketDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 20,
    marginBottom: 8,
  },
  notchLeft: {
    width: 10,
    height: 20,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    backgroundColor: '#F4F6FB',
  },
  notchRight: {
    width: 10,
    height: 20,
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
    backgroundColor: '#F4F6FB',
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  seatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  seatsText: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: '#64748B',
  },
  priceBlock: {
    alignItems: 'flex-end',
  },
  priceText: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
  },
  pricePerPerson: {
    fontFamily: FontFamily.regular,
    fontSize: 10,
    color: '#64748B',
  },
  pressed: {
    opacity: 0.75,
  },
});
