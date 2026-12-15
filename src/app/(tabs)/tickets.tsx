import { Image } from 'expo-image';
import { router } from 'expo-router';
import React from 'react';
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
  getCityShortCode,
} from '@/constants/trips';
import { useTickets } from '@/context/tickets-context';

function BusSmallIcon({ color = '#64748B' }: { color?: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Rect x="4" y="4" width="16" height="14" rx="3" stroke={color} strokeWidth={1.8} />
      <Path d="M4 11H20" stroke={color} strokeWidth={1.8} />
      <Circle cx="8" cy="15" r="1" fill={color} />
      <Circle cx="16" cy="15" r="1" fill={color} />
      <Path d="M7 18V20M17 18V20" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

function EmptyTicketIcon({ color = '#94A3B8' }: { color?: string }) {
  return (
    <Svg width={44} height={44} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 8C3 6.89543 3.89543 6 5 6H19C20.1046 6 21 6.89543 21 8V10C19.8954 10 19 10.8954 19 12C19 13.1046 19.8954 14 21 14V16C21 17.1046 20.1046 18 19 18H5C3.89543 18 3 17.1046 3 16V14C4.10457 14 5 13.1046 5 12C5 10.8954 4.10457 10 3 10V8Z"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M10 9.5V14.5" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeDasharray="2 2" />
    </Svg>
  );
}

export default function TicketsScreen() {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const containerWidth = Platform.OS === 'web' ? Math.min(windowWidth, 480) : windowWidth;

  const { tickets } = useTickets();

  return (
    <View style={styles.outerContainer}>
      <View style={[styles.innerContainer, { width: containerWidth, paddingTop: insets.top + 16 }]}>
        <View style={styles.headerBlock}>
          <Text style={styles.title}>Meus Bilhetes</Text>
          <Text style={styles.subtitle}>
            {tickets.length > 0
              ? `${tickets.length} ${tickets.length === 1 ? 'bilhete guardado' : 'bilhetes guardados'}`
              : 'Seus bilhetes de viagem ativos e o histórico aparecerão aqui.'}
          </Text>
        </View>

        {tickets.length === 0 ? (
          <View style={styles.emptyCard}>
            <EmptyTicketIcon color="#94A3B8" />
            <Text style={styles.emptyTitle}>Nenhum bilhete guardado</Text>
            <Text style={styles.emptyDesc}>
              Quando reservar uma viagem e clicar em &quot;Descarregar Bilhete&quot;, ele ficará
              salvo aqui para acesso rápido.
            </Text>
            <Pressable
              onPress={() => router.replace('/home')}
              accessibilityRole="button"
              style={({ pressed }) => [styles.exploreBtn, pressed && styles.pressed]}>
              <Text style={styles.exploreBtnText}>Pesquisar Viagens</Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.listContent,
              { paddingBottom: insets.bottom + 104 },
            ]}>
            {tickets.map((ticket) => {
              const trip = MOCK_TRIPS.find((t) => t.id === ticket.tripId) ?? MOCK_TRIPS[0];
              const originCode = getCityShortCode(ticket.origin);
              const destinationCode = getCityShortCode(ticket.destination);
              const originLabel = formatCityLabel(ticket.origin);
              const destinationLabel = formatCityLabel(ticket.destination);

              return (
                <Pressable
                  key={ticket.ticketNumber}
                  onPress={() =>
                    router.push({
                      pathname: '/bus-ticket',
                      params: {
                        tripId: ticket.tripId,
                        origin: ticket.origin,
                        destination: ticket.destination,
                        passengers: ticket.passengers,
                        departureDate: ticket.departureDate,
                        seat: ticket.seat,
                        passengerName: ticket.passengerName,
                        idType: ticket.idType,
                        idNumber: ticket.idNumber,
                        passengerPhone: ticket.passengerPhone,
                        emergencyName: ticket.emergencyName,
                        emergencyPhone: ticket.emergencyPhone,
                        boardingPoint: ticket.boardingPoint || '',
                        boardingMode: ticket.boardingMode || 'terminal',
                        paymentMethod: ticket.paymentMethod,
                      },
                    })
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`Abrir bilhete ${ticket.ticketNumber}`}
                  style={({ pressed }) => [styles.ticketCard, pressed && styles.cardPressed]}>
                  {/* Top Row */}
                  <View style={styles.cardTopRow}>
                    <View style={styles.companyLeft}>
                      <View style={styles.logoCircle}>
                        <Image
                          source={trip.logoImage}
                          style={styles.logoImage}
                          contentFit="contain"
                        />
                      </View>
                      <View>
                        <Text style={styles.companyName}>{ticket.companyName}</Text>
                        <Text style={styles.ticketCodeSub}>{ticket.ticketNumber}</Text>
                      </View>
                    </View>

                    <View style={styles.statusBadge}>
                      <Text style={styles.statusText}>Confirmado</Text>
                    </View>
                  </View>

                  {/* Route Row */}
                  <View style={styles.routeRow}>
                    <View style={styles.endpointLeft}>
                      <Text style={styles.cityCode}>{originCode}</Text>
                      <Text style={styles.citySub} numberOfLines={1}>
                        {originLabel}
                      </Text>
                      <Text style={styles.timeText}>{ticket.departureTime}</Text>
                    </View>

                    <View style={styles.durationCenter}>
                      <Text style={styles.durationText}>{ticket.durationLabel}</Text>
                      <View style={styles.timelineRow}>
                        <BusSmallIcon color="#475569" />
                        <View style={styles.dashWrapper}>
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
                      <Text style={styles.stopsText}>{ticket.stopsLabel}</Text>
                    </View>

                    <View style={styles.endpointRight}>
                      <Text style={styles.cityCode}>{destinationCode}</Text>
                      <Text style={styles.citySub} numberOfLines={1}>
                        {destinationLabel}
                      </Text>
                      <Text style={styles.timeText}>{ticket.arrivalTime}</Text>
                    </View>
                  </View>

                  {/* Perforated Divider */}
                  <View style={styles.perforationRow}>
                    <View style={styles.notchLeft} />
                    <View style={styles.dashWrapper}>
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

                  {/* Footer Metadata */}
                  <View style={styles.cardBottomRow}>
                    <View>
                      <Text style={styles.metaLabel}>Passageiro</Text>
                      <Text style={styles.metaValue} numberOfLines={1}>
                        {ticket.passengerName}
                      </Text>
                    </View>
                    <View>
                      <Text style={styles.metaLabel}>Data</Text>
                      <Text style={styles.metaValue}>{ticket.departureDate}</Text>
                    </View>
                    <View style={styles.seatRight}>
                      <Text style={styles.metaLabel}>Assento</Text>
                      <Text style={styles.seatValue}>{ticket.seat}</Text>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        )}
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
  headerBlock: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 22,
    color: '#0F172A',
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    color: '#64748B',
  },
  emptyCard: {
    marginHorizontal: 20,
    marginTop: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
    marginTop: 14,
    marginBottom: 6,
  },
  emptyDesc: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 18,
  },
  exploreBtn: {
    backgroundColor: '#4338CA',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 20,
  },
  exploreBtnText: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    gap: 16,
  },
  ticketCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingTop: 16,
    paddingBottom: 16,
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
  companyLeft: {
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
    padding: 4,
    overflow: 'hidden',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  companyName: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    color: '#0F172A',
  },
  ticketCodeSub: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: '#64748B',
  },
  statusBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusText: {
    fontFamily: FontFamily.semibold,
    fontSize: 11,
    color: '#15803D',
  },
  routeRow: {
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
    marginBottom: 4,
  },
  timeText: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: '#0F172A',
  },
  durationCenter: {
    flex: 1.2,
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  durationText: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: '#0F172A',
    marginBottom: 5,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 5,
  },
  dashWrapper: {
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
    fontSize: 10,
    color: '#64748B',
  },
  perforationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 20,
    marginBottom: 10,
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
    gap: 10,
  },
  metaLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 10,
    color: '#64748B',
    marginBottom: 2,
  },
  metaValue: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: '#0F172A',
    maxWidth: 130,
  },
  seatRight: {
    alignItems: 'flex-end',
  },
  seatValue: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: '#4338CA',
  },
  pressed: {
    opacity: 0.75,
  },
});
