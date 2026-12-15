import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { FontFamily } from '@/constants/theme';

interface BusSeatMapProps {
  hasWc: boolean;
  occupiedSeats: string[];
  selectedSeats: string[];
  maxSelectable: number;
  onToggleSeat: (seatId: string) => void;
}

const REGULAR_ROWS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
const BACK_ROW_SEATS = ['10A', '10B', '10C', '10D', '10E'] as const;
const WC_ROW = 5;

function SteeringWheelIcon({ color = '#475569' }: { color?: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={1.8} />
      <Circle cx="12" cy="12" r="2.2" stroke={color} strokeWidth={1.6} />
      <Path
        d="M3.5 10.5H9.8M14.2 10.5H20.5M12 14.2V20.5"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function DoorIcon({ color = '#64748B' }: { color?: string }) {
  return (
    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 20V4C5 3.44772 5.44772 3 6 3H15C15.5523 3 16 3.44772 16 4V20M3 20H18"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Circle cx="13" cy="12" r="1" fill={color} />
    </Svg>
  );
}

function WcIcon({ color = '#4338CA' }: { color?: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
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

function SeatButton({
  seatId,
  isOccupied,
  isSelected,
  compact = false,
  onPress,
}: {
  seatId: string;
  isOccupied: boolean;
  isSelected: boolean;
  compact?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={isOccupied}
      accessibilityRole="button"
      accessibilityLabel={`Assento ${seatId}, ${
        isOccupied ? 'ocupado' : isSelected ? 'selecionado' : 'disponível'
      }`}
      accessibilityState={{ disabled: isOccupied, selected: isSelected }}
      style={({ pressed }) => [
        styles.seat,
        compact && styles.seatCompact,
        isOccupied && styles.seatOccupied,
        isSelected && styles.seatSelected,
        pressed && !isOccupied && styles.seatPressed,
      ]}>
      <View
        style={[
          styles.seatHeadrest,
          isOccupied && styles.seatHeadrestOccupied,
          isSelected && styles.seatHeadrestSelected,
        ]}
      />
      <Text
        style={[
          styles.seatText,
          compact && styles.seatTextCompact,
          isOccupied && styles.seatTextOccupied,
          isSelected && styles.seatTextSelected,
        ]}>
        {seatId}
      </Text>
    </Pressable>
  );
}

export function BusSeatMap({
  hasWc,
  occupiedSeats,
  selectedSeats,
  maxSelectable,
  onToggleSeat,
}: BusSeatMapProps) {
  const occupiedSet = new Set(occupiedSeats);
  const selectedSet = new Set(selectedSeats);

  return (
    <View style={styles.wrapper}>
      {/* Section Header */}
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>Selecionar Lugar</Text>
        <View style={styles.selectedPill}>
          <Text style={styles.selectedPillText}>
            {selectedSeats.length}/{maxSelectable}{' '}
            {selectedSeats.length === 1 ? 'lugar' : 'lugares'}
            {selectedSeats.length > 0 ? `: ${selectedSeats.join(', ')}` : ''}
          </Text>
        </View>
      </View>

      {/* Legend */}
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.legendAvailable]} />
          <Text style={styles.legendText}>Disponível</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.legendSelected]} />
          <Text style={styles.legendText}>Selecionado</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.legendOccupied]} />
          <Text style={styles.legendText}>Ocupado</Text>
        </View>
      </View>

      {/* Bus Body Outline */}
      <View style={styles.busShell}>
        {/* Windshield Accent */}
        <View style={styles.windshieldBar} />

        {/* Cabine Front: Door (Left) & Driver (Right) */}
        <View style={styles.cabineRow}>
          <View style={styles.doorBadge}>
            <DoorIcon color="#64748B" />
            <Text style={styles.cabineLabel}>Entrada</Text>
          </View>

          <View style={styles.driverBadge}>
            <Text style={styles.cabineLabel}>Motorista</Text>
            <View style={styles.wheelCircle}>
              <SteeringWheelIcon color="#0F172A" />
            </View>
          </View>
        </View>

        <View style={styles.cabineDivider} />

        {/* Regular 2 + 2 Rows (with optional WC on Left) */}
        <View style={styles.rowsContainer}>
          {REGULAR_ROWS.map((rowNum) => {
            const isWcRow = hasWc && rowNum === WC_ROW;
            const leftSeats = [`${rowNum}A`, `${rowNum}B`];
            const rightSeats = [`${rowNum}C`, `${rowNum}D`];

            return (
              <View key={rowNum} style={styles.seatRow}>
                {/* Left Side: 2 seats OR WC */}
                {isWcRow ? (
                  <View style={styles.wcBox}>
                    <WcIcon color="#4338CA" />
                    <Text style={styles.wcLabel}>WC</Text>
                  </View>
                ) : (
                  <View style={styles.pairGroup}>
                    {leftSeats.map((seatId) => (
                      <SeatButton
                        key={seatId}
                        seatId={seatId}
                        isOccupied={occupiedSet.has(seatId)}
                        isSelected={selectedSet.has(seatId)}
                        onPress={() => onToggleSeat(seatId)}
                      />
                    ))}
                  </View>
                )}

                {/* Center Aisle */}
                <View style={styles.aisleSpace}>
                  {rowNum === 1 && <Text style={styles.aisleLabel}>Corredor</Text>}
                </View>

                {/* Right Side: 2 seats */}
                <View style={styles.pairGroup}>
                  {rightSeats.map((seatId) => (
                    <SeatButton
                      key={seatId}
                      seatId={seatId}
                      isOccupied={occupiedSet.has(seatId)}
                      isSelected={selectedSet.has(seatId)}
                      onPress={() => onToggleSeat(seatId)}
                    />
                  ))}
                </View>
              </View>
            );
          })}

          {/* Back Row: 5 Seats Across */}
          <View style={styles.backRow}>
            {BACK_ROW_SEATS.map((seatId) => (
              <SeatButton
                key={seatId}
                seatId={seatId}
                compact
                isOccupied={occupiedSet.has(seatId)}
                isSelected={selectedSet.has(seatId)}
                onPress={() => onToggleSeat(seatId)}
              />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
  },
  selectedPill: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  selectedPillText: {
    fontFamily: FontFamily.semibold,
    fontSize: 11,
    color: '#4338CA',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  legendDot: {
    width: 14,
    height: 14,
    borderRadius: 4,
    borderWidth: 1,
  },
  legendAvailable: {
    backgroundColor: '#FFFFFF',
    borderColor: '#CBD5E1',
  },
  legendSelected: {
    backgroundColor: '#4338CA',
    borderColor: '#4338CA',
  },
  legendOccupied: {
    backgroundColor: '#E2E8F0',
    borderColor: '#CBD5E1',
  },
  legendText: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: '#475569',
  },
  busShell: {
    backgroundColor: '#F8FAFC',
    borderRadius: 28,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 18,
  },
  windshieldBar: {
    width: '54%',
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 12,
  },
  cabineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  doorBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  driverBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cabineLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: '#64748B',
  },
  wheelCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cabineDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginBottom: 14,
  },
  rowsContainer: {
    gap: 10,
  },
  seatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pairGroup: {
    flexDirection: 'row',
    gap: 8,
    flex: 2,
  },
  aisleSpace: {
    flex: 0.75,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aisleLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 9,
    color: '#94A3B8',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  wcBox: {
    flex: 2,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EEF2FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  wcLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: '#4338CA',
  },
  backRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  seat: {
    flex: 1,
    height: 44,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.2,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 4,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  seatCompact: {
    height: 42,
    borderRadius: 10,
  },
  seatOccupied: {
    backgroundColor: '#E2E8F0',
    borderColor: '#CBD5E1',
    shadowOpacity: 0,
    elevation: 0,
  },
  seatSelected: {
    backgroundColor: '#4338CA',
    borderColor: '#3730A3',
  },
  seatPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
  seatHeadrest: {
    width: '54%',
    height: 3.5,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    marginBottom: 4,
  },
  seatHeadrestOccupied: {
    backgroundColor: '#94A3B8',
  },
  seatHeadrestSelected: {
    backgroundColor: '#A5B4FC',
  },
  seatText: {
    fontFamily: FontFamily.semibold,
    fontSize: 11,
    color: '#0F172A',
  },
  seatTextCompact: {
    fontSize: 10,
  },
  seatTextOccupied: {
    color: '#94A3B8',
  },
  seatTextSelected: {
    color: '#FFFFFF',
  },
});
