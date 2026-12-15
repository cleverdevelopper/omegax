import { router, useLocalSearchParams } from 'expo-router';
import React, { useRef, useState } from 'react';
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
import Svg, { Circle, Path } from 'react-native-svg';

import en1ChoupalMarracueneGeojson from '@/assets/percursos/en1-choupal-marracuene.json';
import { Mapa, type MapaRef } from '@/components/mapa/Mapa';
import {
  DEFAULT_ROUTE_COLOR,
  MAPUTO_CENTER,
  PARAGENS_AV_MOCAMBIQUE,
} from '@/constants/mapa';
import { FontFamily } from '@/constants/theme';
import { carregarPercurso, desenhar, type GeoJSONLineString } from '@/lib/percurso';

const PERCURSO_PICKUP = carregarPercurso(
  'en1-choupal-marracuene',
  'Choupal → Marracuene (EN1)',
  en1ChoupalMarracueneGeojson as GeoJSONLineString,
);
const ROTA_PICKUP = desenhar(PERCURSO_PICKUP);

function BackChevronIcon({ color = '#0F172A' }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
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

function PinLocationIcon({ color = '#334155' }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2Z"
        fill={color}
      />
      <Circle cx="12" cy="9" r="2.8" fill="#FFFFFF" />
    </Svg>
  );
}

export default function ChoosePickupScreen() {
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

  const originRaw = params.origin || 'Maputo, Moçambique';
  const originCity = originRaw.split(',')[0].trim() || 'Maputo';

  const mapaRef = useRef<MapaRef | null>(null);
  const [selectedStopIndex, setSelectedStopIndex] = useState(0);
  const selectedStop = PARAGENS_AV_MOCAMBIQUE[selectedStopIndex];

  const handleSelectStop = (index: number) => {
    setSelectedStopIndex(index);
    const stop = PARAGENS_AV_MOCAMBIQUE[index];
    mapaRef.current?.centrarEm(stop.coordenada, 15);
  };

  const navigateNext = (boardingPoint: string, boardingMode: 'stop' | 'terminal') => {
    router.push({
      pathname: '/select-seat',
      params: {
        tripId: params.tripId || '',
        origin: originRaw,
        destination: params.destination || 'Beira, Moçambique',
        passengers: params.passengers || '1',
        departureDate: params.departureDate || 'Hoje',
        boardingPoint,
        boardingMode,
      },
    });
  };

  return (
    <View style={styles.outerContainer}>
      <View style={[styles.innerContainer, { width: containerWidth }]}>
        {/* Top White Header */}
        <View style={[styles.headerBar, { paddingTop: insets.top + 8 }]}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/bus-details'))}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}>
            <BackChevronIcon color="#0F172A" />
          </Pressable>

          <Text style={styles.headerTitle}>Escolha o local</Text>

          <View style={styles.headerSpacer} />
        </View>

        {/* Map Area */}
        <View style={styles.mapContainer}>
          <Mapa
            ref={mapaRef}
            centroInicial={MAPUTO_CENTER}
            zoomInicial={13}
            rota={ROTA_PICKUP}
            corRota={DEFAULT_ROUTE_COLOR}
            mostrarUtilizador
          />
        </View>

        {/* Bottom Pickup Selection Sheet */}
        <View style={[styles.bottomSheet, { paddingBottom: Math.max(insets.bottom, 18) }]}>
          <Text style={styles.helperText}>
            Arraste o mapa ou selecione uma paragem ao longo da rota
          </Text>

          {/* Quick Stop Selector Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.stopsChipsRow}
            style={styles.stopsScroll}>
            {PARAGENS_AV_MOCAMBIQUE.map((stop, index) => {
              const active = index === selectedStopIndex;
              return (
                <Pressable
                  key={stop.nome}
                  onPress={() => handleSelectStop(index)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[styles.stopChip, active && styles.stopChipActive]}>
                  <Text style={[styles.stopChipText, active && styles.stopChipTextActive]}>
                    {stop.nome}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Selected Stop Display */}
          <View style={styles.selectedLocationRow}>
            <PinLocationIcon color="#1E293B" />
            <View style={styles.locationTexts}>
              <Text style={styles.locationTitle}>Paragem {selectedStop.nome}</Text>
              <Text style={styles.locationSubtitle}>Av. de Moçambique (EN1) • {originCity}</Text>
            </View>
          </View>

          {/* Primary Button: Escolher Paragem */}
          <Pressable
            onPress={() => navigateNext(`Paragem ${selectedStop.nome}`, 'stop')}
            accessibilityRole="button"
            accessibilityLabel={`Escolher paragem ${selectedStop.nome}`}
            style={({ pressed }) => [styles.chooseButton, pressed && styles.buttonPressed]}>
            <Text style={styles.chooseButtonText}>Escolher</Text>
          </Pressable>

          {/* Secondary Button: Embarcar na Terminal */}
          <Pressable
            onPress={() => navigateNext(`Terminal, ${originCity}`, 'terminal')}
            accessibilityRole="button"
            accessibilityLabel="Embarcar na Terminal"
            style={({ pressed }) => [styles.terminalButton, pressed && styles.pressed]}>
            <Text style={styles.terminalButtonText}>Embarcar na Terminal</Text>
          </Pressable>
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
    backgroundColor: '#FFFFFF',
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    zIndex: 5,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 17,
    color: '#0F172A',
  },
  headerSpacer: {
    width: 40,
  },
  mapContainer: {
    flex: 1,
  },
  bottomSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 10,
  },
  helperText: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 12,
  },
  stopsScroll: {
    flexGrow: 0,
    marginBottom: 14,
  },
  stopsChipsRow: {
    gap: 8,
  },
  stopChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  stopChipActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#1a73e8',
  },
  stopChipText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: '#475569',
  },
  stopChipTextActive: {
    fontFamily: FontFamily.semibold,
    color: '#1a73e8',
  },
  selectedLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 18,
  },
  locationTexts: {
    flex: 1,
  },
  locationTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
  },
  locationSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  chooseButton: {
    backgroundColor: '#1a73e8',
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  chooseButtonText: {
    fontFamily: FontFamily.semibold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  terminalButton: {
    backgroundColor: '#F1F5F9',
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  terminalButtonText: {
    fontFamily: FontFamily.semibold,
    fontSize: 14,
    color: '#0F172A',
  },
  pressed: {
    opacity: 0.75,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
});
