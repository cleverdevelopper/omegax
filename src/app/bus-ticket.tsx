import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  Share,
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
  getCityShortCode,
} from '@/constants/trips';
import { useTickets } from '@/context/tickets-context';
import { useUserProfile } from '@/context/user-profile-context';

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

function ShareIcon({ color = '#0F172A' }: { color?: string }) {
  return (
    <Svg width={19} height={19} viewBox="0 0 24 24" fill="none">
      <Circle cx="18" cy="5" r="2.5" stroke={color} strokeWidth={1.8} />
      <Circle cx="6" cy="12" r="2.5" stroke={color} strokeWidth={1.8} />
      <Circle cx="18" cy="19" r="2.5" stroke={color} strokeWidth={1.8} />
      <Path d="M8.3 10.8L15.7 6.2M8.3 13.2L15.7 17.8" stroke={color} strokeWidth={1.8} />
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

function DownloadIcon({ color = '#FFFFFF' }: { color?: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 4V15M12 15L8 11M12 15L16 11"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M4 17V18C4 19.1046 4.89543 20 6 20H18C19.1046 20 20 19.1046 20 18V17"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

function CheckIcon({ color = '#FFFFFF' }: { color?: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 13L9 17L19 7"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ClockIcon({ color = '#FFFFFF' }: { color?: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={1.9} />
      <Path
        d="M12 7V12L15 14"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function subtractMinutes(timeStr: string, minutesToSubtract: number): string {
  const [hoursRaw, minsRaw] = timeStr.split(':').map(Number);
  if (Number.isNaN(hoursRaw) || Number.isNaN(minsRaw)) return timeStr;
  const totalMinutes = (hoursRaw * 60 + minsRaw - minutesToSubtract + 1440) % 1440;
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const mm = String(totalMinutes % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

function isFinderCell(row: number, col: number, size: number): boolean | null {
  const inTopLeft = row < 7 && col < 7;
  const inTopRight = row < 7 && col >= size - 7;
  const inBottomLeft = row >= size - 7 && col < 7;

  if (!inTopLeft && !inTopRight && !inBottomLeft) {
    return null;
  }

  const r = inBottomLeft ? row - (size - 7) : row;
  const c = inTopRight ? col - (size - 7) : col;

  if (r === 0 || r === 6 || c === 0 || c === 6) return true;
  if (r >= 2 && r <= 4 && c >= 2 && c <= 4) return true;
  return false;
}

function buildQrMatrix(seedStr: string, size = 21): boolean[][] {
  let hash = 2166136261;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash ^= seedStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const matrix: boolean[][] = [];
  for (let r = 0; r < size; r += 1) {
    const rowArr: boolean[] = [];
    for (let c = 0; c < size; c += 1) {
      const finder = isFinderCell(r, c, size);
      if (finder !== null) {
        rowArr.push(finder);
        continue;
      }
      // Separator around finder patterns
      const nearTopLeft = r <= 7 && c <= 7;
      const nearTopRight = r <= 7 && c >= size - 8;
      const nearBottomLeft = r >= size - 8 && c <= 7;
      if (nearTopLeft || nearTopRight || nearBottomLeft) {
        rowArr.push(false);
        continue;
      }
      // Timing patterns
      if (r === 6 || c === 6) {
        rowArr.push((r + c) % 2 === 0);
        continue;
      }
      // Deterministic pseudo-random module
      hash ^= (r * 31 + c * 17) ^ (hash >>> 13);
      hash = Math.imul(hash, 1597334677);
      rowArr.push((hash & 1) === 1);
    }
    matrix.push(rowArr);
  }
  return matrix;
}

function TicketQrCode({ value, size = 126 }: { value: string; size?: number }) {
  const gridSize = 21;
  const matrix = useMemo(() => buildQrMatrix(value, gridSize), [value]);
  const cell = size / gridSize;

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {matrix.map((rowArr, r) =>
        rowArr.map((filled, c) =>
          filled ? (
            <Rect
              key={`${r}-${c}`}
              x={c * cell}
              y={r * cell}
              width={cell + 0.15}
              height={cell + 0.15}
              rx={0.6}
              fill="#0F172A"
            />
          ) : null,
        ),
      )}
    </Svg>
  );
}

function getTicketCode(tripId: string): string {
  switch (tripId) {
    case 'citylink-01':
      return 'T98-9852';
    case 'capitalway-01':
      return 'T42-6130';
    case 'nagi-01':
      return 'T75-3094';
    case 'etrago-01':
      return 'T19-8421';
    default:
      return 'T88-4510';
  }
}

export default function BusTicketScreen() {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const containerWidth = Platform.OS === 'web' ? Math.min(windowWidth, 480) : windowWidth;

  const { profile } = useUserProfile();
  const { saveTicket, hasTicket } = useTickets();
  const params = useLocalSearchParams<{
    tripId?: string;
    origin?: string;
    destination?: string;
    passengers?: string;
    departureDate?: string;
    seat?: string;
    passengerName?: string;
    idType?: string;
    idNumber?: string;
    passengerPhone?: string;
    emergencyName?: string;
    emergencyPhone?: string;
    boardingPoint?: string;
    boardingMode?: string;
    paymentMethod?: string;
  }>();

  const trip = MOCK_TRIPS.find((t) => t.id === params.tripId) ?? MOCK_TRIPS[0];
  const originRaw = params.origin || 'Maputo, Moçambique';
  const destinationRaw = params.destination || 'Beira, Moçambique';
  const passengersCount = Math.max(1, Number(params.passengers) || 1);
  const departureDateLabel = params.departureDate || 'Hoje';
  const seatDisplay = params.seat?.trim() || trip.defaultSeat;

  const originCode = getCityShortCode(originRaw);
  const destinationCode = getCityShortCode(destinationRaw);
  const originLabel = formatCityLabel(originRaw);
  const destinationLabel = formatCityLabel(destinationRaw);
  const originCity = originRaw.split(',')[0].trim() || 'Maputo';
  const destinationCity = destinationRaw.split(',')[0].trim() || 'Beira';
  const isStopBoarding = params.boardingMode === 'stop';
  const boardingPointLabel = params.boardingPoint?.trim() || `Terminal, ${originCity}`;
  const boardingTime = subtractMinutes(trip.departureTime, 30);
  const gateOrPassTime = subtractMinutes(trip.departureTime, 10);
  const boardingAlertLabel = isStopBoarding ? 'Esteja na paragem às' : 'Embarque às';
  const boardingAlertSub = isStopBoarding
    ? `Autocarro passa na\nparagem às ${gateOrPassTime}`
    : `Portão fecha às\n${gateOrPassTime}`;

  const ticketCode = getTicketCode(trip.id);
  const fullTicketNumber = `${ticketCode.replace('-', '')}HJ6289`;
  const passengerName = params.passengerName?.trim() || profile.fullName?.trim() || 'Viajante';
  const passengerDisplay =
    passengersCount > 1 ? `${passengerName} (+${passengersCount - 1})` : passengerName;
  const passengerSubLabel =
    params.idType && params.idNumber
      ? `${params.idType}: ${params.idNumber} • ${trip.busType}`
      : trip.busType;

  const [downloaded, setDownloaded] = useState(() => hasTicket(fullTicketNumber));

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Bilhete ${trip.companyName} (${ticketCode}): ${originLabel} → ${destinationLabel} em ${departureDateLabel} às ${trip.departureTime}. Lugar ${seatDisplay}.`,
      });
    } catch {
      // Ignore user cancellation
    }
  };

  const handleDownload = async () => {
    saveTicket({
      ticketNumber: fullTicketNumber,
      tripId: trip.id,
      companyName: trip.companyName,
      origin: originRaw,
      destination: destinationRaw,
      passengers: String(passengersCount),
      departureDate: departureDateLabel,
      departureTime: trip.departureTime,
      arrivalTime: trip.arrivalTime,
      durationLabel: trip.durationLabel,
      stopsLabel: trip.stopsLabel,
      seat: seatDisplay,
      passengerName,
      idType: params.idType || '',
      idNumber: params.idNumber || '',
      passengerPhone: params.passengerPhone || '',
      emergencyName: params.emergencyName || '',
      emergencyPhone: params.emergencyPhone || '',
      boardingPoint: boardingPointLabel,
      boardingMode: isStopBoarding ? 'stop' : 'terminal',
      paymentMethod: params.paymentMethod || '',
      savedAt: new Date().toISOString(),
    });
    setDownloaded(true);

    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const htmlContent = `<!DOCTYPE html>
<html lang="pt">
<head>
<meta charset="utf-8" />
<title>Bilhete ${trip.companyName} - ${fullTicketNumber}</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #F4F6FB; display: flex; justify-content: center; padding: 32px 16px; margin: 0; }
  .ticket { background: #fff; border-radius: 24px; width: 380px; padding: 24px; box-shadow: 0 8px 24px rgba(15,23,42,0.08); }
  .top { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #E2E8F0; padding-bottom: 14px; margin-bottom: 14px; }
  .company { font-size: 17px; font-weight: 700; color: #0F172A; }
  .code { background: #F1F5F9; padding: 4px 10px; border-radius: 10px; font-size: 12px; font-weight: 600; color: #334155; }
  .row { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; }
  .label { font-size: 11px; color: #64748B; margin-bottom: 3px; }
  .value { font-size: 15px; font-weight: 600; color: #0F172A; }
  .seat { font-size: 26px; font-weight: 700; color: #0F172A; text-align: right; }
  .divider { border-top: 2px dashed #CBD5E1; margin: 16px 0; }
  .alert { background: #1E293B; color: #fff; padding: 8px 12px; border-radius: 8px; font-size: 18px; font-weight: 700; display: inline-block; margin: 6px 0; }
  .footer { text-align: center; font-size: 11px; color: #64748B; font-style: italic; margin-top: 16px; letter-spacing: 0.8px; }
</style>
</head>
<body>
  <div class="ticket">
    <div class="top"><span class="company">${trip.companyName}</span><span class="code">${ticketCode}</span></div>
    <div class="row">
      <div><div class="label">Passageiro</div><div class="value">${passengerDisplay}</div><div class="label">${passengerSubLabel}</div></div>
      <div><div class="label" style="text-align:right">Assento</div><div class="seat">${seatDisplay}</div></div>
    </div>
    <div class="row">
      <div><div class="label">${originLabel}</div><div class="value">${originCode} • ${trip.departureTime}</div></div>
      <div style="text-align:center"><div class="label">${trip.durationLabel}</div><div class="label">${trip.stopsLabel}</div></div>
      <div style="text-align:right"><div class="label">${destinationLabel}</div><div class="value">${destinationCode} • ${trip.arrivalTime}</div></div>
    </div>
    <div class="divider"></div>
    <div class="row">
      <div><div class="label">Data da viagem</div><div class="value">${departureDateLabel}</div></div>
      <div style="text-align:right"><div class="label">Embarque</div><div class="value">${boardingPointLabel}</div></div>
    </div>
    <div><div class="label">${boardingAlertLabel}</div><div class="alert">${boardingTime}</div><div class="label">${isStopBoarding ? `Autocarro passa na paragem às ${gateOrPassTime}` : `Portão fecha às ${gateOrPassTime}`}</div></div>
    <div class="footer">BILHETE N.º : ${fullTicketNumber}</div>
  </div>
</body>
</html>`;
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `bilhete-${trip.companyName.toLowerCase().replace(/\s+/g, '-')}-${fullTicketNumber}.html`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } else {
      try {
        await Share.share({
          title: `Bilhete ${trip.companyName}`,
          message: `Bilhete ${trip.companyName} (${fullTicketNumber})\nPassageiro: ${passengerDisplay}\nRota: ${originLabel} (${trip.departureTime}) → ${destinationLabel} (${trip.arrivalTime})\nData: ${departureDateLabel} | Assento: ${seatDisplay}`,
        });
      } catch {
        // Ticket already saved in Meus Bilhetes even if share sheet is dismissed
      }
    }
  };

  return (
    <View style={styles.outerContainer}>
      <View style={[styles.innerContainer, { width: containerWidth, paddingTop: insets.top + 8 }]}>
        {/* Top Header */}
        <View style={styles.headerRow}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            style={({ pressed }) => [styles.headerCircleBtn, pressed && styles.pressed]}>
            <BackArrowIcon color="#0F172A" />
          </Pressable>

          <Text style={styles.headerTitle}>Bilhete de Viagem</Text>

          <Pressable
            onPress={handleShare}
            accessibilityRole="button"
            accessibilityLabel="Partilhar bilhete"
            style={({ pressed }) => [styles.headerCircleBtn, pressed && styles.pressed]}>
            <ShareIcon color="#0F172A" />
          </Pressable>
        </View>

        {/* Scrollable Ticket Card */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 16) + 88 },
          ]}
          showsVerticalScrollIndicator={false}>
          <View style={styles.ticketCard}>
            {/* Company Logo + Name side by side */}
            <View style={styles.ticketHeader}>
              <View style={styles.companyHeaderLeft}>
                <View style={styles.logoCircle}>
                  <Image source={trip.logoImage} style={styles.logoImage} contentFit="contain" />
                </View>
                <Text style={styles.companyTicketTitle} numberOfLines={1}>
                  {trip.companyName}
                </Text>
              </View>

              <View style={styles.ticketCodeBadge}>
                <Text style={styles.ticketCodeText}>{ticketCode}</Text>
              </View>
            </View>

            {/* Divider */}
            <View style={styles.topHeaderDivider} />

            {/* Passenger Name (Left) & Prominent Seat Number (Right) */}
            <View style={styles.passengerSeatRow}>
              <View style={styles.passengerCol}>
                <Text style={styles.passengerLabel}>Passageiro</Text>
                <Text style={styles.passengerName} numberOfLines={1}>
                  {passengerDisplay}
                </Text>
                <Text style={styles.passengerSub} numberOfLines={1}>
                  {passengerSubLabel}
                </Text>
              </View>

              <View style={styles.seatCol}>
                <Text style={styles.seatLabel}>Assento</Text>
                <Text style={styles.seatNumber}>{seatDisplay}</Text>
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

            {/* Perforated Ticket Divider */}
            <View style={styles.ticketDividerRow}>
              <View style={styles.notchLeft} />
              <View style={styles.svgDashWrapper}>
                <Svg width="100%" height={2}>
                  <Line
                    x1="0"
                    y1="1"
                    x2="100%"
                    y2="1"
                    stroke="#CBD5E1"
                    strokeWidth={1.4}
                    strokeDasharray="5 5"
                    strokeLinecap="round"
                  />
                </Svg>
              </View>
              <View style={styles.notchRight} />
            </View>

            {/* 2-Column Metadata Grid */}
            <View style={styles.metaGrid}>
              <View style={styles.metaRow}>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Data da viagem</Text>
                  <Text style={styles.metaValue}>{departureDateLabel}</Text>
                </View>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Passageiros</Text>
                  <Text style={styles.metaValue}>
                    {passengersCount} {passengersCount === 1 ? 'passageiro' : 'passageiros'}
                  </Text>
                </View>
              </View>

              <View style={styles.metaRow}>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Ponto de embarque</Text>
                  <Text style={styles.metaValue} numberOfLines={1}>
                    {boardingPointLabel}
                  </Text>
                </View>
                <View style={styles.metaCol}>
                  <Text style={styles.metaLabel}>Ponto de desembarque</Text>
                  <Text style={styles.metaValue} numberOfLines={1}>
                    Terminal, {destinationCity}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.qrDivider} />

            {/* QR Code + Boarding Alert */}
            <View style={styles.qrContainer}>
              <TicketQrCode value={`${trip.id}-${ticketCode}-${passengerName}`} size={118} />

              <View style={styles.boardingAlertBox}>
                <Text style={styles.boardingLabel}>{boardingAlertLabel}</Text>
                <View style={styles.boardingTimeBadge}>
                  <ClockIcon color="#FFFFFF" />
                  <Text style={styles.boardingTimeText}>{boardingTime}</Text>
                </View>
                <Text style={styles.gateCloseText}>{boardingAlertSub}</Text>
              </View>
            </View>

            {/* Centered Ticket Number */}
            <Text style={styles.ticketNumberFooter}>
              BILHETE N.º : {fullTicketNumber}
            </Text>
          </View>
        </ScrollView>

        {/* Sticky Bottom Download CTA */}
        <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <Pressable
            onPress={handleDownload}
            accessibilityRole="button"
            accessibilityLabel="Descarregar bilhete"
            style={({ pressed }) => [
              styles.downloadButton,
              downloaded && styles.downloadButtonSaved,
              pressed && styles.buttonPressed,
            ]}>
            {downloaded ? <CheckIcon color="#FFFFFF" /> : <DownloadIcon color="#FFFFFF" />}
            <Text style={styles.downloadButtonText}>
              {downloaded ? 'Bilhete Guardado' : 'Descarregar Bilhete'}
            </Text>
          </Pressable>

          {downloaded && (
            <Pressable
              onPress={() => router.replace('/tickets')}
              accessibilityRole="button"
              accessibilityLabel="Ver em Meus Bilhetes"
              style={({ pressed }) => [styles.viewTicketsLink, pressed && styles.pressed]}>
              <Text style={styles.viewTicketsLinkText}>Ver em Meus Bilhetes →</Text>
            </Pressable>
          )}
        </View>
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
    marginBottom: 16,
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
    fontFamily: FontFamily.semibold,
    fontSize: 17,
    color: '#0F172A',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  ticketCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingTop: 24,
    paddingBottom: 24,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 3,
    overflow: 'hidden',
  },
  ticketHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  companyHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    marginRight: 8,
  },
  logoCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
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
  companyTicketTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
    flexShrink: 1,
  },
  ticketCodeBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  ticketCodeText: {
    fontFamily: FontFamily.semibold,
    fontSize: 12,
    color: '#334155',
  },
  topHeaderDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 20,
    marginBottom: 16,
  },
  passengerSeatRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  passengerCol: {
    flex: 1,
    marginRight: 12,
  },
  passengerLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    marginBottom: 4,
  },
  passengerName: {
    fontFamily: FontFamily.semibold,
    fontSize: 18,
    color: '#0F172A',
    marginBottom: 2,
  },
  passengerSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: '#64748B',
  },
  seatCol: {
    alignItems: 'flex-end',
  },
  seatLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    marginBottom: 2,
  },
  seatNumber: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
    lineHeight: 32,
    color: '#0F172A',
  },
  routeDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 18,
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
    marginHorizontal: 6,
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
    height: 22,
    marginBottom: 16,
  },
  notchLeft: {
    width: 11,
    height: 22,
    borderTopRightRadius: 11,
    borderBottomRightRadius: 11,
    backgroundColor: '#F4F6FB',
  },
  notchRight: {
    width: 11,
    height: 22,
    borderTopLeftRadius: 11,
    borderBottomLeftRadius: 11,
    backgroundColor: '#F4F6FB',
  },
  metaGrid: {
    paddingHorizontal: 20,
    gap: 16,
    marginBottom: 20,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 16,
  },
  metaCol: {
    flex: 1,
  },
  metaLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: '#64748B',
    marginBottom: 4,
  },
  metaValue: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    color: '#0F172A',
  },
  qrDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginHorizontal: 20,
    marginBottom: 22,
  },
  qrContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  boardingAlertBox: {
    alignItems: 'flex-start',
  },
  boardingLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: '#1E293B',
    marginBottom: 6,
  },
  boardingTimeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#1E293B',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    marginBottom: 6,
  },
  boardingTimeText: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
    lineHeight: 26,
    color: '#FFFFFF',
  },
  gateCloseText: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 16,
    color: '#64748B',
  },
  ticketNumberFooter: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    letterSpacing: 0.8,
    color: '#64748B',
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 18,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: '#F4F6FB',
  },
  downloadButton: {
    backgroundColor: '#0F172A',
    height: 52,
    borderRadius: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 4,
  },
  downloadButtonSaved: {
    backgroundColor: '#16A34A',
  },
  downloadButtonText: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  viewTicketsLink: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 2,
  },
  viewTicketsLinkText: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: '#4338CA',
  },
  pressed: {
    opacity: 0.75,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
});
