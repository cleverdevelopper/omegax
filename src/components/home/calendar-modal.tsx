import React, { useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { FontFamily } from '@/constants/theme';

const MONTHS_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const MONTHS_SHORT_PT = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

const WEEKDAYS_SHORT_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const WEEKDAYS_INITIALS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export function formatShortDatePt(date: Date): string {
  const weekday = WEEKDAYS_SHORT_PT[date.getDay()];
  const day = date.getDate();
  const month = MONTHS_SHORT_PT[date.getMonth()];
  return `${weekday}, ${day} ${month}`;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function ChevronLeftIcon({ color = '#4338CA' }: { color?: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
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

function ChevronRightIcon({ color = '#4338CA' }: { color?: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 18L15 12L9 6"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

interface CalendarModalProps {
  visible: boolean;
  title: string;
  selectedDate: Date;
  minDate?: Date;
  onSelect: (date: Date) => void;
  onClose: () => void;
}

export function CalendarModal({
  visible,
  title,
  selectedDate,
  minDate,
  onSelect,
  onClose,
}: CalendarModalProps) {
  const { width: windowWidth } = useWindowDimensions();
  const sheetWidth = Platform.OS === 'web' ? Math.min(windowWidth, 480) : windowWidth;

  const [viewYear, setViewYear] = useState(selectedDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(selectedDate.getMonth());

  const minDay = useMemo(
    () => startOfDay(minDate ?? new Date()),
    [minDate],
  );

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (Date | null)[] = [];

    for (let i = 0; i < firstDayOfMonth; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(new Date(viewYear, viewMonth, day));
    }
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    return cells;
  }, [viewMonth, viewYear]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={[styles.sheet, { width: sheetWidth }]} onPress={() => {}}>
          <View style={styles.handle} />
          <Text style={styles.title}>{title}</Text>

          <View style={styles.monthHeader}>
            <Pressable
              onPress={handlePrevMonth}
              accessibilityRole="button"
              accessibilityLabel="Mês anterior"
              style={({ pressed }) => [styles.navButton, pressed && styles.pressed]}>
              <ChevronLeftIcon />
            </Pressable>

            <Text style={styles.monthLabel}>
              {MONTHS_PT[viewMonth]} {viewYear}
            </Text>

            <Pressable
              onPress={handleNextMonth}
              accessibilityRole="button"
              accessibilityLabel="Próximo mês"
              style={({ pressed }) => [styles.navButton, pressed && styles.pressed]}>
              <ChevronRightIcon />
            </Pressable>
          </View>

          <View style={styles.weekdaysRow}>
            {WEEKDAYS_INITIALS.map((label, idx) => (
              <Text key={idx} style={styles.weekdayText}>
                {label}
              </Text>
            ))}
          </View>

          <View style={styles.grid}>
            {calendarCells.map((cellDate, idx) => {
              if (!cellDate) {
                return <View key={`empty-${idx}`} style={styles.dayCell} />;
              }

              const isDisabled = startOfDay(cellDate).getTime() < minDay.getTime();
              const isSelected = isSameDay(cellDate, selectedDate);

              return (
                <Pressable
                  key={cellDate.toISOString()}
                  disabled={isDisabled}
                  onPress={() => {
                    onSelect(cellDate);
                    onClose();
                  }}
                  style={({ pressed }) => [
                    styles.dayCell,
                    isSelected && styles.dayCellSelected,
                    pressed && !isDisabled && styles.pressed,
                  ]}>
                  <Text
                    style={[
                      styles.dayText,
                      isDisabled && styles.dayTextDisabled,
                      isSelected && styles.dayTextSelected,
                    ]}>
                    {cellDate.getDate()}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            onPress={onClose}
            style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}>
            <Text style={styles.closeText}>Fechar</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 12,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: '#1E293B',
    marginBottom: 16,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  navButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthLabel: {
    fontFamily: FontFamily.semibold,
    fontSize: 16,
    color: '#1E293B',
  },
  weekdaysRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekdayText: {
    flex: 1,
    textAlign: 'center',
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: '#94A3B8',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.2857%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  dayCellSelected: {
    backgroundColor: '#4338CA',
  },
  dayText: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: '#1E293B',
  },
  dayTextDisabled: {
    color: '#CBD5E1',
  },
  dayTextSelected: {
    fontFamily: FontFamily.bold,
    color: '#FFFFFF',
  },
  closeButton: {
    marginTop: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  closeText: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
    color: '#64748B',
  },
  pressed: {
    opacity: 0.75,
  },
});
