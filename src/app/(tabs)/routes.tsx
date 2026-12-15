import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  GestureResponderEvent,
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
import Svg, { Circle, Path, Polygon, Rect } from 'react-native-svg';

import en1ChoupalMarracueneGeojson from '@/assets/percursos/en1-choupal-marracuene.json';
import { Mapa, type MapaRef, type Veiculo } from '@/components/mapa/Mapa';
import { AV_MOCAMBIQUE_STOPS } from '@/components/routes/live-routes-map';
import {
  DEFAULT_ROUTE_COLOR,
  DEFAULT_ZOOM,
  MAPUTO_CENTER,
  TERMINAIS_COMPANHIAS,
} from '@/constants/mapa';
import { FontFamily } from '@/constants/theme';
import { carregarPercurso, desenhar, type GeoJSONLineString, posicaoEm } from '@/lib/percurso';

const VELOCIDADE_SIMULACAO_KMH = 30;
const VELOCIDADE_SIMULACAO_MS = VELOCIDADE_SIMULACAO_KMH / 3.6;
const INTERVALO_SIMULACAO_S = 1;

const PERCURSO_PRINCIPAL = carregarPercurso(
  'en1-choupal-marracuene',
  'Choupal → Marracuene (EN1)',
  en1ChoupalMarracueneGeojson as GeoJSONLineString,
);
const ROTA_DESENHADA = desenhar(PERCURSO_PRINCIPAL);

type RoutesTab = 'nearby' | 'favorites';

function SearchIcon({ color = '#64748B' }: { color?: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      <Circle cx="11" cy="11" r="7" stroke={color} strokeWidth={2} />
      <Path d="M20 20L16.5 16.5" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

function ChevronUpDownIcon({ color = '#FFFFFF' }: { color?: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 15L12 9L18 15"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function CompassIcon({ color = '#0F172A' }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={1.8} />
      <Polygon points="15.5,8.5 13.5,13.5 8.5,15.5 10.5,10.5" fill="#EA580C" />
    </Svg>
  );
}

function LiveBusesBadgeIcon({ color = '#FFFFFF' }: { color?: string }) {
  return (
    <Svg width={19} height={19} viewBox="0 0 24 24" fill="none">
      <Rect x="4" y="4" width="16" height="14" rx="3" stroke={color} strokeWidth={1.8} />
      <Path d="M4 11H20" stroke={color} strokeWidth={1.8} />
      <Circle cx="8" cy="15" r="1" fill={color} />
      <Circle cx="16" cy="15" r="1" fill={color} />
    </Svg>
  );
}

function RefreshIcon({ color = '#64748B' }: { color?: string }) {
  return (
    <Svg width={14} height={14} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C15.3019 3 18.1885 4.77814 19.7545 7.42909"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Path
        d="M21 3V8H16"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function BusStopSquareIcon() {
  return (
    <View style={styles.stopSquareIcon}>
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
        <Rect x="4" y="4" width="16" height="14" rx="3" stroke="#FFFFFF" strokeWidth={1.8} />
        <Path d="M4 11H20" stroke="#FFFFFF" strokeWidth={1.8} />
        <Circle cx="8" cy="15" r="1" fill="#FFFFFF" />
        <Circle cx="16" cy="15" r="1" fill="#FFFFFF" />
      </Svg>
    </View>
  );
}

function RoutePathPillIcon() {
  return (
    <View style={styles.routeActionPill}>
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
        <Circle cx="6" cy="18" r="2.2" stroke="#FFFFFF" strokeWidth={1.8} />
        <Circle cx="18" cy="6" r="2.2" stroke="#FFFFFF" strokeWidth={1.8} />
        <Path
          d="M8.2 18H13.5C15.4 18 17 16.4 17 14.5C17 12.6 15.4 11 13.5 11H10.5C8.6 11 7 9.4 7 7.5C7 5.6 8.6 4 10.5 4H15.8"
          stroke="#FFFFFF"
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}

function ClockSmallIcon({ color = '#64748B' }: { color?: string }) {
  return (
    <Svg width={13} height={13} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={1.8} />
      <Path
        d="M12 7.5V12L15 13.5"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function StarToggleIcon({ active }: { active: boolean }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Polygon
        points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
        fill={active ? '#F59E0B' : 'none'}
        stroke={active ? '#F59E0B' : '#94A3B8'}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default function RoutesScreen() {
  const insets = useSafeAreaInsets();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const containerWidth = Platform.OS === 'web' ? Math.min(windowWidth, 480) : windowWidth;
  const sheetHeight = Math.min(Math.round(windowHeight * 0.56), 460);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<RoutesTab>('nearby');
  const [selectedStopId, setSelectedStopId] = useState<string>(AV_MOCAMBIQUE_STOPS[0].id);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(['choupal', 'zimpeto']);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [dragStartY, setDragStartY] = useState<number | null>(null);
  const [estadoVeiculo, setEstadoVeiculo] = useState({ distancia_m: 0, direcao: 1 as 1 | -1 });

  const mapaRef = useRef<MapaRef | null>(null);
  const [sheetTranslateY] = useState(() => new Animated.Value(sheetHeight + 60));

  useEffect(() => {
    const passo_m = VELOCIDADE_SIMULACAO_MS * INTERVALO_SIMULACAO_S;
    const timer = setInterval(() => {
      setEstadoVeiculo((prev) => {
        const total = PERCURSO_PRINCIPAL.distanciaTotal_m;
        let proxDist = prev.distancia_m + prev.direcao * passo_m;
        let proxDir = prev.direcao;

        if (proxDist >= total) {
          proxDist = total;
          proxDir = -1;
        } else if (proxDist <= 0) {
          proxDist = 0;
          proxDir = 1;
        }

        return { distancia_m: proxDist, direcao: proxDir };
      });
    }, INTERVALO_SIMULACAO_S * 1000);
    return () => clearInterval(timer);
  }, []);

  const veiculosSimulados = useMemo<Veiculo[]>(() => {
    const { coord, bearing } = posicaoEm(PERCURSO_PRINCIPAL, estadoVeiculo.distancia_m);
    const bearingFinal = estadoVeiculo.direcao === 1 ? bearing : (bearing + 180) % 360;

    const autocarrosNosPontos: Veiculo[] = TERMINAIS_COMPANHIAS.map((t) => ({
      id: `ponto-${t.id}`,
      coord: [t.coordenada[0] + 0.00042, t.coordenada[1] - 0.00022],
    }));

    return [
      {
        id: 'citylink-505',
        coord,
        bearing: bearingFinal,
      },
      ...autocarrosNosPontos,
    ];
  }, [estadoVeiculo]);

  const openSheet = () => {
    setSheetOpen(true);
    Animated.spring(sheetTranslateY, {
      toValue: 0,
      useNativeDriver: true,
      bounciness: 4,
      speed: 14,
    }).start();
  };

  const closeSheet = () => {
    Animated.timing(sheetTranslateY, {
      toValue: sheetHeight + 60,
      duration: 240,
      useNativeDriver: true,
    }).start(() => {
      setSheetOpen(false);
    });
  };

  const handleSheetTouchStart = (e: GestureResponderEvent) => {
    setDragStartY(e.nativeEvent.pageY);
  };

  const handleSheetTouchMove = (e: GestureResponderEvent) => {
    if (dragStartY === null) return;
    const dy = e.nativeEvent.pageY - dragStartY;
    if (dy > 0) {
      sheetTranslateY.setValue(dy);
    }
  };

  const handleSheetTouchEnd = (e: GestureResponderEvent) => {
    if (dragStartY === null) return;
    const dy = e.nativeEvent.pageY - dragStartY;
    setDragStartY(null);
    if (dy > 65) {
      closeSheet();
    } else {
      openSheet();
    }
  };

  const toggleFavorite = (stopId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(stopId) ? prev.filter((id) => id !== stopId) : [...prev, stopId],
    );
  };

  const filteredStops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return AV_MOCAMBIQUE_STOPS.filter((stop) => {
      if (activeTab === 'favorites' && !favoriteIds.includes(stop.id)) {
        return false;
      }
      if (!q) return true;
      const matchesStop =
        stop.name.toLowerCase().includes(q) ||
        stop.zone.toLowerCase().includes(q) ||
        stop.avenue.toLowerCase().includes(q);
      const matchesLine = stop.lines.some(
        (l) => l.lineCode.includes(q) || l.destination.toLowerCase().includes(q),
      );
      return matchesStop || matchesLine;
    });
  }, [activeTab, favoriteIds, searchQuery]);

  const filteredTerminais = useMemo(() => {
    if (activeTab === 'favorites') {
      return [];
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return TERMINAIS_COMPANHIAS;
    return TERMINAIS_COMPANHIAS.filter(
      (terminal) =>
        terminal.companhia.toLowerCase().includes(q) ||
        terminal.nome.toLowerCase().includes(q) ||
        terminal.endereco.toLowerCase().includes(q) ||
        terminal.contacto.toLowerCase().includes(q),
    );
  }, [activeTab, searchQuery]);

  const handleSelectStopFromList = (stopId: string) => {
    setSelectedStopId(stopId);
    const idx = AV_MOCAMBIQUE_STOPS.findIndex((s) => s.id === stopId);
    const paragensCoords: Record<string, [number, number]> = {
      choupal: [32.55906, -25.92524],
      benfica: [32.56552, -25.90472],
      'missao-roque': [32.56548, -25.87351],
      zimpeto: [32.5684, -25.8516],
      michafutene: [32.59885, -25.78343],
      marracuene: [32.67519, -25.7365],
    };
    const coord = idx >= 0 ? paragensCoords[stopId] ?? MAPUTO_CENTER : MAPUTO_CENTER;
    mapaRef.current?.centrarEm(coord, 15);
  };

  return (
    <View style={styles.outerContainer}>
      <View style={[styles.innerContainer, { width: containerWidth }]}>
        {/* Mapa vetorial MapLibre GL JS (WebView) + OpenFreeMap */}
        <Mapa
          ref={mapaRef}
          centroInicial={MAPUTO_CENTER}
          zoomInicial={DEFAULT_ZOOM}
          veiculos={veiculosSimulados}
          rota={ROTA_DESENHADA}
          corRota={DEFAULT_ROUTE_COLOR}
          mostrarUtilizador
        />

        {/* Floating Top Search Bar & Map Controls */}
        <View style={[styles.topOverlay, { top: insets.top + 8 }]}>
          <View style={styles.searchInputBox}>
            <SearchIcon color="#64748B" />
            <TextInput
              value={searchQuery}
              onChangeText={(text) => {
                setSearchQuery(text);
                if (text.trim().length > 0 && !sheetOpen) {
                  openSheet();
                }
              }}
              placeholder="Av. de Moçambique • Pesquisar paragem"
              placeholderTextColor="#94A3B8"
              style={styles.searchInput}
            />
          </View>

          <View style={styles.mapActionsRow}>
            <Pressable
              onPress={openSheet}
              accessibilityRole="button"
              accessibilityLabel="Ver linhas em circulação"
              style={({ pressed }) => [styles.purpleCircleBtn, pressed && styles.pressed]}>
              <LiveBusesBadgeIcon color="#FFFFFF" />
            </Pressable>

            <View style={styles.rightMapButtons}>
              <Pressable
                onPress={() => mapaRef.current?.ajustarARota(48)}
                accessibilityRole="button"
                accessibilityLabel="Ajustar à rota"
                style={({ pressed }) => [styles.fitRoutePill, pressed && styles.pressed]}>
                <CompassIcon color="#0F172A" />
                <Text style={styles.fitRouteText}>Ajustar à rota</Text>
              </Pressable>

              <View style={styles.livePill}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>Ao vivo</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Collapsed Floating CTA Button ("Ver estações ao redor") */}
        {!sheetOpen && (
          <View style={[styles.floatingBtnWrapper, { bottom: Math.max(insets.bottom, 12) + 74 }]}>
            <Pressable
              onPress={openSheet}
              accessibilityRole="button"
              accessibilityLabel="Ver estações ao redor"
              style={({ pressed }) => [styles.nearbyButton, pressed && styles.buttonPressed]}>
              <Text style={styles.nearbyButtonText}>Ver estações ao redor</Text>
              <ChevronUpDownIcon color="#FFFFFF" />
            </Pressable>
          </View>
        )}

        {/* Expandable & Draggable Bottom Sheet */}
        {sheetOpen && (
          <Animated.View
            style={[
              styles.sheetContainer,
              {
                height: sheetHeight,
                transform: [{ translateY: sheetTranslateY }],
              },
            ]}>
            {/* Draggable Handle + Tabs Header */}
            <View
              onTouchStart={handleSheetTouchStart}
              onTouchMove={handleSheetTouchMove}
              onTouchEnd={handleSheetTouchEnd}>
              <View style={styles.dragHandleArea}>
                <View style={styles.dragHandleBar} />
              </View>

              <View style={styles.tabsBar}>
                <Pressable
                  onPress={() => setActiveTab('nearby')}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: activeTab === 'nearby' }}
                  style={[styles.tabButton, activeTab === 'nearby' && styles.tabButtonActive]}>
                  <Text style={[styles.tabText, activeTab === 'nearby' && styles.tabTextActive]}>
                    Ao redor
                  </Text>
                  <RefreshIcon color={activeTab === 'nearby' ? '#0F172A' : '#64748B'} />
                </Pressable>

                <Pressable
                  onPress={() => setActiveTab('favorites')}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: activeTab === 'favorites' }}
                  style={[styles.tabButton, activeTab === 'favorites' && styles.tabButtonActive]}>
                  <Text style={[styles.tabText, activeTab === 'favorites' && styles.tabTextActive]}>
                    Favoritas
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Scrollable Stops List */}
            <ScrollView
              style={styles.stopsScroll}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 12) + 84 }}>
              {filteredStops.length === 0 && filteredTerminais.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyTitle}>Nenhuma paragem encontrada</Text>
                  <Text style={styles.emptySubtitle}>
                    Tente pesquisar por Choupal, Benfica, Missão Roque, Zimpeto, Michafutene,
                    Marracuene ou uma transportadora.
                  </Text>
                </View>
              ) : (
                <>
                  {filteredStops.map((stop) => {
                  const isSelected = stop.id === selectedStopId;
                  const isFav = favoriteIds.includes(stop.id);

                  return (
                    <Pressable
                      key={stop.id}
                      onPress={() => handleSelectStopFromList(stop.id)}
                      style={[styles.stopBlock, isSelected && styles.stopBlockSelected]}>
                      <View style={styles.stopHeaderRow}>
                        <View style={styles.stopLeft}>
                          <BusStopSquareIcon />
                          <View style={styles.stopTitleGroup}>
                            <Text style={styles.stopName} numberOfLines={1}>
                              {stop.name}
                            </Text>
                            <Text style={styles.stopSub} numberOfLines={1}>
                              {stop.avenue} • {stop.zone}
                            </Text>
                          </View>
                        </View>

                        <View style={styles.stopActions}>
                          <Pressable
                            onPress={() => toggleFavorite(stop.id)}
                            hitSlop={8}
                            accessibilityRole="button"
                            accessibilityLabel={
                              isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'
                            }
                            style={styles.starBtn}>
                            <StarToggleIcon active={isFav} />
                          </Pressable>
                          <RoutePathPillIcon />
                        </View>
                      </View>

                      <View style={styles.linesList}>
                        {stop.lines.map((line) => (
                          <View key={`${stop.id}-${line.lineCode}`} style={styles.lineRow}>
                            <View style={styles.lineLeft}>
                              <View
                                style={[
                                  styles.lineCodeBadge,
                                  { borderColor: line.lineColor, backgroundColor: '#F8FAFC' },
                                ]}>
                                <Text style={[styles.lineCodeText, { color: line.lineColor }]}>
                                  {line.lineCode}
                                </Text>
                              </View>
                              <View style={styles.lineInfo}>
                                <Text style={styles.lineDestination} numberOfLines={1}>
                                  {line.destination}
                                </Text>
                                <Text style={styles.lineSchedule}>
                                  Horário previsto • {line.schedule}
                                </Text>
                              </View>
                            </View>

                            <View style={styles.etaBox}>
                              <ClockSmallIcon color="#475569" />
                              <Text style={styles.etaValue}>{line.etaMinutes}</Text>
                              <Text style={styles.etaUnit}>min</Text>
                            </View>
                          </View>
                        ))}
                      </View>
                    </Pressable>
                  );
                })}

                  {filteredTerminais.length > 0 && (
                    <View style={styles.terminalsSection}>
                      <Text style={styles.terminalsSectionTitle}>
                        Terminais e Agências das Companhias
                      </Text>
                      {filteredTerminais.map((terminal) => (
                        <Pressable
                          key={terminal.id}
                          onPress={() => {
                            setSelectedStopId(terminal.id);
                            mapaRef.current?.centrarEm(terminal.coordenada, 15);
                          }}
                          style={[
                            styles.terminalCard,
                            selectedStopId === terminal.id && styles.stopBlockSelected,
                          ]}>
                          <View style={styles.terminalHeader}>
                            <View
                              style={[
                                styles.companyBadge,
                                { backgroundColor: `${terminal.cor}18`, borderColor: terminal.cor },
                              ]}>
                              <View
                                style={[styles.companyDot, { backgroundColor: terminal.cor }]}
                              />
                              <Text style={[styles.companyBadgeText, { color: terminal.cor }]}>
                                {terminal.companhia}
                              </Text>
                            </View>
                          </View>
                          <Text style={styles.terminalName}>{terminal.nome}</Text>
                          <Text style={styles.terminalAddress}>{terminal.endereco}</Text>
                          {terminal.contacto ? (
                            <Text style={styles.terminalContact}>Contacto: {terminal.contacto}</Text>
                          ) : null}
                        </Pressable>
                      ))}
                    </View>
                  )}
                </>
              )}
            </ScrollView>
          </Animated.View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: '#F4F3EE',
    alignItems: 'center',
  },
  innerContainer: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
  },
  topOverlay: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 10,
    gap: 10,
  },
  searchInputBox: {
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: '#0F172A',
    height: '100%',
  },
  mapActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  purpleCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#7E22CE',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
    elevation: 4,
  },
  rightMapButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fitRoutePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  fitRouteText: {
    fontFamily: FontFamily.semibold,
    fontSize: 12,
    color: '#0F172A',
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 21,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#16A34A',
  },
  liveText: {
    fontFamily: FontFamily.semibold,
    fontSize: 11,
    color: '#0F172A',
  },
  floatingBtnWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 8,
  },
  nearbyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#2563EB',
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 26,
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  nearbyButtonText: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  sheetContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 12,
    zIndex: 15,
  },
  dragHandleArea: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 6,
  },
  dragHandleBar: {
    width: 44,
    height: 4.5,
    borderRadius: 2.5,
    backgroundColor: '#CBD5E1',
  },
  tabsBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: '#EA580C',
  },
  tabText: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    color: '#64748B',
  },
  tabTextActive: {
    color: '#0F172A',
  },
  stopsScroll: {
    flex: 1,
  },
  emptyState: {
    padding: 28,
    alignItems: 'center',
  },
  emptyTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    color: '#0F172A',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 19,
  },
  stopBlock: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  stopBlockSelected: {
    backgroundColor: '#F8FAFC',
  },
  stopHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  stopLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    marginRight: 8,
  },
  stopSquareIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stopTitleGroup: {
    flex: 1,
  },
  stopName: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: '#0F172A',
  },
  stopSub: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  stopActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  starBtn: {
    padding: 4,
  },
  routeActionPill: {
    width: 42,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  linesList: {
    gap: 10,
    paddingLeft: 4,
  },
  lineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  lineLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  lineCodeBadge: {
    minWidth: 42,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lineCodeText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
  },
  lineInfo: {
    flex: 1,
  },
  lineDestination: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: '#1E293B',
  },
  lineSchedule: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: '#64748B',
    marginTop: 1,
  },
  etaBox: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 3,
  },
  etaValue: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
  },
  etaUnit: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: '#64748B',
  },
  terminalsSection: {
    paddingTop: 14,
    gap: 10,
  },
  terminalsSectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: '#0F172A',
    marginBottom: 2,
  },
  terminalCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 4,
  },
  terminalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  companyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  companyDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  companyBadgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
  },
  terminalZone: {
    fontFamily: FontFamily.semibold,
    fontSize: 11,
    color: '#64748B',
  },
  terminalName: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: '#0F172A',
    marginTop: 2,
  },
  terminalAddress: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: '#475569',
    lineHeight: 16,
  },
  terminalContact: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: '#334155',
  },
  pressed: {
    opacity: 0.78,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
});
