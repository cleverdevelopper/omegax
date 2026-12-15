import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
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
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { FontFamily } from '@/constants/theme';
import { MOCK_TRIPS } from '@/constants/trips';
const REGULAR_ROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
const BACK_ROW_SEATS = ['10A', '10B', '10C', '10D', '10E'] as const;
const WC_ROW = 5;
const RESERVED_SEATS: string[] = ['1C', '3B', '6D'];

function BackChevronIcon({ color = '#0F172A' }: { color?: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path
        d="M15 18L9 12L15 6"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function SteeringWheelIcon({ color = '#1E293B', size = 34 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9.2" stroke={color} strokeWidth={1.8} />
      <Circle cx="12" cy="12" r="2.3" stroke={color} strokeWidth={1.6} />
      <Path
        d="M3.2 10.5H9.6M14.4 10.5H20.8M12 14.3V20.8"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function WcIcon({ color = '#2563EB' }: { color?: string }) {
  return (
    <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
      <Circle cx="7.5" cy="5.5" r="2" stroke={color} strokeWidth={1.7} />
      <Path
        d="M7.5 9.5V19M5.5 14H9.5L8.8 10H6.2L5.5 14Z"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="16.5" cy="5.5" r="2" stroke={color} strokeWidth={1.7} />
      <Path
        d="M14.5 10H18.5V14.5H17.2V19H15.8V14.5H14.5V10Z"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function SmallSeatBadgeIcon({ color = '#2563EB' }: { color?: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 5C6 3.89543 6.89543 3 8 3H16C17.1046 3 18 3.89543 18 5V14H6V5Z"
        fill={color}
      />
      <Rect x="5" y="15" width="14" height="5" rx="2" fill={color} />
    </Svg>
  );
}

function BusTopCap() {
  return (
    <View style={styles.busTopCap}>
      <Svg width="100%" height={66} viewBox="0 0 288 66" fill="none">
        {/* Left Bus Mirror */}
        <Path
          d="M24 54C16 42 12 24 14 13C15 7 21 6 25 10C28 13 27 24 27 36"
          fill="#CBD5E1"
          stroke="#94A3B8"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <Rect x="10" y="7" width="11" height="19" rx="5" fill="#94A3B8" />
        {/* Right Bus Mirror */}
        <Path
          d="M264 54C272 42 276 24 274 13C273 7 267 6 263 10C260 13 261 24 261 36"
          fill="#CBD5E1"
          stroke="#94A3B8"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <Rect x="267" y="7" width="11" height="19" rx="5" fill="#94A3B8" />

        {/* Bus Roof Nose (connects seamlessly to cabin below) */}
        <Path
          d="M26 66V38C26 18 52 10 144 10C236 10 262 18 262 38V66H26Z"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth={2}
        />
        {/* Curved Panoramic Windshield */}
        <Path
          d="M36 42C39 24 64 17 144 17C224 17 249 24 252 42C216 34 72 34 36 42Z"
          fill="#1E293B"
        />
        {/* Subtle bottom seam cover */}
        <Rect x="27" y="62" width="234" height="5" fill="#FFFFFF" />
      </Svg>
    </View>
  );
}

type SeatStatus = 'available' | 'selected' | 'taken' | 'reserved';

const SEAT_PALETTE: Record<
  SeatStatus,
  { bodyFill: string; bodyStroke: string; armFill: string; armStroke: string; text: string }
> = {
  available: {
    bodyFill: '#FFFFFF',
    bodyStroke: '#64748B',
    armFill: '#F8FAFC',
    armStroke: '#64748B',
    text: '#0F172A',
  },
  selected: {
    bodyFill: '#2563EB',
    bodyStroke: '#1D4ED8',
    armFill: '#1D4ED8',
    armStroke: '#1E40AF',
    text: '#FFFFFF',
  },
  taken: {
    bodyFill: '#E2E8F0',
    bodyStroke: '#CBD5E1',
    armFill: '#CBD5E1',
    armStroke: '#94A3B8',
    text: '#94A3B8',
  },
  reserved: {
    bodyFill: '#DBEAFE',
    bodyStroke: '#93C5FD',
    armFill: '#BFDBFE',
    armStroke: '#60A5FA',
    text: '#1D4ED8',
  },
};

function MiniArmchairIcon({ status }: { status: SeatStatus }) {
  const p = SEAT_PALETTE[status];
  return (
    <Svg width={14} height={14} viewBox="0 0 40 40" fill="none">
      <Rect x="6" y="4" width="28" height="28" rx="6" fill={p.bodyFill} stroke={p.bodyStroke} strokeWidth={3} />
      <Rect x="2" y="13" width="6" height="21" rx="3" fill={p.armFill} stroke={p.armStroke} strokeWidth={2.5} />
      <Rect x="32" y="13" width="6" height="21" rx="3" fill={p.armFill} stroke={p.armStroke} strokeWidth={2.5} />
      <Rect x="8" y="30" width="24" height="5" rx="2.5" fill={p.armFill} stroke={p.armStroke} strokeWidth={2.5} />
    </Svg>
  );
}

function ModernSeat({
  seatId,
  status,
  compact = false,
  onPress,
}: {
  seatId: string;
  status: SeatStatus;
  compact?: boolean;
  onPress: () => void;
}) {
  const disabled = status === 'taken' || status === 'reserved';
  const p = SEAT_PALETTE[status];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`Assento ${seatId}, ${status}`}
      accessibilityState={{ disabled, selected: status === 'selected' }}
      style={({ pressed }) => [
        styles.seat,
        compact && styles.seatCompact,
        pressed && !disabled && styles.seatPressed,
      ]}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 44 40"
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}>
        {/* Backrest */}
        <Rect
          x="6"
          y="2"
          width="32"
          height="30"
          rx="6"
          fill={p.bodyFill}
          stroke={p.bodyStroke}
          strokeWidth={1.6}
        />
        {/* Left Armrest */}
        <Rect
          x="2"
          y="12"
          width="6"
          height="24"
          rx="2.5"
          fill={p.armFill}
          stroke={p.armStroke}
          strokeWidth={1.4}
        />
        {/* Right Armrest */}
        <Rect
          x="36"
          y="12"
          width="6"
          height="24"
          rx="2.5"
          fill={p.armFill}
          stroke={p.armStroke}
          strokeWidth={1.4}
        />
        {/* Bottom Seat Edge */}
        <Rect
          x="7"
          y="31"
          width="30"
          height="5"
          rx="2.5"
          fill={p.armFill}
          stroke={p.armStroke}
          strokeWidth={1.4}
        />
      </Svg>
      <Text style={[styles.seatText, compact && styles.seatTextCompact, { color: p.text }]}>
        {seatId}
      </Text>
    </Pressable>
  );
}

export default function SelectSeatScreen() {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const containerWidth = Platform.OS === 'web' ? Math.min(windowWidth, 480) : windowWidth;

  const params = useLocalSearchParams<{
    tripId?: string;
    origin?: string;
    destination?: string;
    passengers?: string;
    departureDate?: string;
    boardingPoint?: string;
    boardingMode?: string;
  }>();

  const trip = MOCK_TRIPS.find((t) => t.id === params.tripId) ?? MOCK_TRIPS[0];
  const originRaw = params.origin || 'Maputo, Moçambique';
  const destinationRaw = params.destination || 'Beira, Moçambique';
  const passengersCount = Math.max(1, Number(params.passengers) || 1);
  const departureDateLabel = params.departureDate || 'Hoje';

  const occupiedSet = useMemo(() => new Set(trip.occupiedSeats), [trip.occupiedSeats]);
  const reservedSet = useMemo(
    () => new Set(RESERVED_SEATS.filter((s) => !occupiedSet.has(s))),
    [occupiedSet],
  );

  const [selectedSeats, setSelectedSeats] = useState<string[]>([trip.defaultSeat]);
  const [secondsLeft, setSecondsLeft] = useState(14 * 60 + 59);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const timerText = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60,
  ).padStart(2, '0')}`;

  const handleToggleSeat = (seatId: string) => {
    setSelectedSeats((prev) => {
      if (prev.includes(seatId)) {
        return prev.length > 1 ? prev.filter((s) => s !== seatId) : prev;
      }
      if (passengersCount === 1) {
        return [seatId];
      }
      if (prev.length < passengersCount) {
        return [...prev, seatId];
      }
      return [...prev.slice(1), seatId];
    });
  };

  const getSeatStatus = (seatId: string): SeatStatus => {
    if (selectedSeats.includes(seatId)) return 'selected';
    if (occupiedSet.has(seatId)) return 'taken';
    if (reservedSet.has(seatId)) return 'reserved';
    return 'available';
  };

  const seatDisplay = selectedSeats.length > 0 ? selectedSeats.join(', ') : trip.defaultSeat;

  const handleConfirmSeat = () => {
    router.push({
      pathname: '/passenger-details',
      params: {
        tripId: trip.id,
        origin: originRaw,
        destination: destinationRaw,
        passengers: String(passengersCount),
        departureDate: departureDateLabel,
        seat: seatDisplay,
        boardingPoint: params.boardingPoint || '',
        boardingMode: params.boardingMode || 'terminal',
      },
    });
  };

  return (
    <View style={styles.outerContainer}>
      <View style={[styles.innerContainer, { width: containerWidth, paddingTop: insets.top + 8 }]}>
        {/* Top Header */}
        <View style={styles.headerRow}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/bus-details'))}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}>
            <BackChevronIcon color="#0F172A" />
          </Pressable>

          <Text style={styles.headerTitle}>Escolher Assento</Text>

          <View style={styles.timerPill}>
            <Text style={styles.timerText}>{timerText}</Text>
          </View>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 16) + 92 },
          ]}
          showsVerticalScrollIndicator={false}>
          {/* Unified Bus Body Container */}
          <View style={styles.busOuterWrapper}>
            <BusTopCap />

            <View style={styles.busCabinCard}>
              {/* Cabine Row: Entry + Legend (Left) & Proportional Driver Steering Wheel (Right) */}
              <View style={styles.cabineBar}>
                <View style={styles.entryLegendBox}>
                  <Text style={styles.entryBadgeText}>Entrada</Text>
                  <View style={styles.legendGrid}>
                    <View style={styles.legendRow}>
                      <View style={styles.legendItem}>
                        <MiniArmchairIcon status="taken" />
                        <Text style={styles.legendLabel}>Ocupado</Text>
                      </View>
                      <View style={styles.legendItem}>
                        <MiniArmchairIcon status="available" />
                        <Text style={styles.legendLabel}>Disponível</Text>
                      </View>
                    </View>
                    <View style={styles.legendRow}>
                      <View style={styles.legendItem}>
                        <MiniArmchairIcon status="selected" />
                        <Text style={styles.legendLabel}>Selecionado</Text>
                      </View>
                      <View style={styles.legendItem}>
                        <MiniArmchairIcon status="reserved" />
                        <Text style={styles.legendLabel}>Reservado</Text>
                      </View>
                    </View>
                  </View>
                </View>

                <View style={styles.driverCockpit}>
                  <View style={styles.wheelContainer}>
                    <SteeringWheelIcon color="#0F172A" size={34} />
                  </View>
                  <Text style={styles.driverLabel}>Motorista</Text>
                </View>
              </View>

            {/* 2 + 2 Seat Grid (Left WC on Row 5) */}
            <View style={styles.seatsContainer}>
              {REGULAR_ROWS.map((rowNum) => {
                const isWcRow = trip.hasWc && rowNum === WC_ROW;
                const leftSeats = [`${rowNum}A`, `${rowNum}B`];
                const rightSeats = [`${rowNum}C`, `${rowNum}D`];

                return (
                  <View key={rowNum} style={styles.seatRow}>
                    {isWcRow ? (
                      <View style={styles.wcBlock}>
                        <WcIcon color="#2563EB" />
                        <Text style={styles.wcText}>WC</Text>
                      </View>
                    ) : (
                      <View style={styles.pairGroup}>
                        {leftSeats.map((seatId) => (
                          <ModernSeat
                            key={seatId}
                            seatId={seatId}
                            status={getSeatStatus(seatId)}
                            onPress={() => handleToggleSeat(seatId)}
                          />
                        ))}
                      </View>
                    )}

                    <View style={styles.aisleGap} />

                    <View style={styles.pairGroup}>
                      {rightSeats.map((seatId) => (
                        <ModernSeat
                          key={seatId}
                          seatId={seatId}
                          status={getSeatStatus(seatId)}
                          onPress={() => handleToggleSeat(seatId)}
                        />
                      ))}
                    </View>
                  </View>
                );
              })}

              {/* Back Row: 5 Seats Across */}
              <View style={styles.backRow}>
                {BACK_ROW_SEATS.map((seatId) => (
                  <ModernSeat
                    key={seatId}
                    seatId={seatId}
                    compact
                    status={getSeatStatus(seatId)}
                    onPress={() => handleToggleSeat(seatId)}
                  />
                ))}
              </View>
            </View>
          </View>
          </View>
        </ScrollView>

        {/* Sticky Bottom Bar */}
        <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View>
            <Text style={styles.selectedTitle}>
              {passengersCount > 1 ? 'Lugares selecionados' : 'Lugar selecionado'}
            </Text>
            <View style={styles.selectedValueRow}>
              <SmallSeatBadgeIcon color="#2563EB" />
              <Text style={styles.selectedValueText}>{seatDisplay}</Text>
            </View>
          </View>

          <Pressable
            onPress={handleConfirmSeat}
            accessibilityRole="button"
            accessibilityLabel="Confirmar lugar selecionado"
            style={({ pressed }) => [styles.confirmButton, pressed && styles.buttonPressed]}>
            <Text style={styles.confirmButtonText}>Confirmar Lugar</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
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
    marginBottom: 8,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: '#0F172A',
  },
  timerPill: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  timerText: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  busOuterWrapper: {
    width: '100%',
    maxWidth: 288,
    alignSelf: 'center',
    marginTop: 4,
  },
  busTopCap: {
    width: '100%',
    zIndex: 2,
    marginBottom: -2,
  },
  busCabinCard: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginHorizontal: 25,
    paddingHorizontal: 10,
    paddingTop: 4,
    paddingBottom: 14,
    borderWidth: 2,
    borderTopWidth: 0,
    borderColor: '#CBD5E1',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 3,
  },
  cabineBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 6,
  },
  entryLegendBox: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 7,
    paddingVertical: 6,
  },
  entryBadgeText: {
    fontFamily: FontFamily.semibold,
    fontSize: 9,
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  legendGrid: {
    gap: 4,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  legendItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 9,
    color: '#475569',
  },
  driverCockpit: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  wheelContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 3,
  },
  driverLabel: {
    fontFamily: FontFamily.semibold,
    fontSize: 9,
    color: '#475569',
  },
  seatsContainer: {
    gap: 7,
  },
  seatRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pairGroup: {
    flex: 2,
    flexDirection: 'row',
    gap: 4,
  },
  aisleGap: {
    flex: 0.6,
  },
  wcBlock: {
    flex: 2,
    height: 36,
    borderRadius: 9,
    backgroundColor: '#EFF6FF',
    borderWidth: 1.2,
    borderColor: '#BFDBFE',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  wcText: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    color: '#2563EB',
  },
  backRow: {
    flexDirection: 'row',
    gap: 3,
    marginTop: 3,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  seat: {
    flex: 1,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 3,
  },
  seatCompact: {
    height: 34,
  },
  seatPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.96 }],
  },
  seatText: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
  },
  seatTextCompact: {
    fontSize: 9,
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
  selectedTitle: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: '#0F172A',
    marginBottom: 4,
  },
  selectedValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  selectedValueText: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: '#2563EB',
  },
  confirmButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 18,
  },
  confirmButtonText: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.7,
  },
  buttonPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
});
