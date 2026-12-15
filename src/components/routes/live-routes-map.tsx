import React, { useEffect, useState } from 'react';
import { GestureResponderEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import { FontFamily } from '@/constants/theme';

export interface StopLineEta {
  lineCode: string;
  lineColor: string;
  destination: string;
  etaMinutes: number;
  schedule: string;
}

export interface BusStop {
  id: string;
  name: string;
  avenue: string;
  zone: string;
  x: number;
  y: number;
  lines: StopLineEta[];
}

export const AV_MOCAMBIQUE_STOPS: BusStop[] = [
  {
    id: 'choupal',
    name: 'Paragem Choupal',
    avenue: 'Av. de Moçambique (EN1)',
    zone: 'Kamubukwana',
    x: 68,
    y: 268,
    lines: [
      {
        lineCode: '505',
        lineColor: '#2563EB',
        destination: 'Choupal → Zimpeto → Marracuene',
        etaMinutes: 3,
        schedule: '14:05, 14:20',
      },
      {
        lineCode: '305',
        lineColor: '#4338CA',
        destination: 'Junta → Benfica → Zimpeto',
        etaMinutes: 9,
        schedule: '14:12, 14:35',
      },
    ],
  },
  {
    id: 'benfica',
    name: 'Paragem Benfica',
    avenue: 'Av. de Moçambique (EN1)',
    zone: 'George Dimitrov',
    x: 96,
    y: 220,
    lines: [
      {
        lineCode: '505',
        lineColor: '#2563EB',
        destination: 'Benfica → Missão Roque → Marracuene',
        etaMinutes: 5,
        schedule: '14:08, 14:25',
      },
      {
        lineCode: '214',
        lineColor: '#0284C7',
        destination: 'Museu → Benfica → Michafutene',
        etaMinutes: 12,
        schedule: '14:18, 14:45',
      },
    ],
  },
  {
    id: 'missao-roque',
    name: 'Paragem Missão Roque',
    avenue: 'Av. de Moçambique (EN1)',
    zone: 'Zimpeto Sul',
    x: 132,
    y: 176,
    lines: [
      {
        lineCode: '305',
        lineColor: '#4338CA',
        destination: 'Junta → Missão Roque → Zimpeto',
        etaMinutes: 6,
        schedule: '14:10, 14:30',
      },
      {
        lineCode: '505',
        lineColor: '#2563EB',
        destination: 'Baixa → Zimpeto → Marracuene',
        etaMinutes: 14,
        schedule: '14:22, 14:50',
      },
    ],
  },
  {
    id: 'zimpeto',
    name: 'Terminal do Zimpeto',
    avenue: 'Av. de Moçambique (EN1)',
    zone: 'Zimpeto',
    x: 178,
    y: 134,
    lines: [
      {
        lineCode: '505',
        lineColor: '#2563EB',
        destination: 'Zimpeto → Michafutene → Marracuene',
        etaMinutes: 2,
        schedule: '14:04, 14:18',
      },
      {
        lineCode: '118',
        lineColor: '#0F766E',
        destination: 'Zimpeto → Albazine → Costa do Sol',
        etaMinutes: 8,
        schedule: '14:14, 14:40',
      },
    ],
  },
  {
    id: 'michafutene',
    name: 'Paragem Michafutene',
    avenue: 'Av. de Moçambique (EN1)',
    zone: 'Michafutene',
    x: 236,
    y: 92,
    lines: [
      {
        lineCode: '505',
        lineColor: '#2563EB',
        destination: 'Zimpeto → Michafutene → Marracuene',
        etaMinutes: 7,
        schedule: '14:11, 14:32',
      },
      {
        lineCode: '214',
        lineColor: '#0284C7',
        destination: 'Junta → Michafutene → Vila Sede',
        etaMinutes: 16,
        schedule: '14:26, 14:55',
      },
    ],
  },
  {
    id: 'marracuene',
    name: 'Terminal de Marracuene',
    avenue: 'Av. de Moçambique (EN1)',
    zone: 'Vila de Marracuene',
    x: 294,
    y: 48,
    lines: [
      {
        lineCode: '505',
        lineColor: '#2563EB',
        destination: 'Marracuene → Zimpeto → Baixa',
        etaMinutes: 4,
        schedule: '14:06, 14:24',
      },
      {
        lineCode: '305',
        lineColor: '#4338CA',
        destination: 'Marracuene → Benfica → Junta',
        etaMinutes: 15,
        schedule: '14:20, 14:50',
      },
    ],
  },
];

interface MovingBusConfig {
  id: string;
  lineCode: string;
  color: string;
  speed: number;
  offset: number;
}

const MOVING_BUSES: MovingBusConfig[] = [
  { id: 'bus-505', lineCode: '505', color: '#2563EB', speed: 0.0045, offset: 0.12 },
  { id: 'bus-305', lineCode: '305', color: '#4338CA', speed: 0.0038, offset: 0.48 },
  { id: 'bus-214', lineCode: '214', color: '#0284C7', speed: 0.0032, offset: 0.82 },
];

function interpolateRoutePosition(progress: number): { x: number; y: number } {
  const pts = AV_MOCAMBIQUE_STOPS;
  const maxIdx = pts.length - 1;
  const scaled = Math.max(0, Math.min(1, progress)) * maxIdx;
  const idx = Math.min(maxIdx - 1, Math.floor(scaled));
  const t = scaled - idx;
  const p0 = pts[idx];
  const p1 = pts[idx + 1];
  return {
    x: p0.x + (p1.x - p0.x) * t,
    y: p0.y + (p1.y - p0.y) * t,
  };
}

interface LiveRoutesMapProps {
  selectedStopId: string;
  onSelectStop: (stopId: string) => void;
}

export function LiveRoutesMap({ selectedStopId, onSelectStop }: LiveRoutesMapProps) {
  const [tick, setTick] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragOrigin, setDragOrigin] = useState<{
    touchX: number;
    touchY: number;
    panX: number;
    panY: number;
  } | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setTick((prev) => (prev + 1) % 10000);
    }, 80);
    return () => clearInterval(interval);
  }, []);

  const handleTouchStart = (e: GestureResponderEvent) => {
    const { pageX, pageY } = e.nativeEvent;
    setDragOrigin({ touchX: pageX, touchY: pageY, panX: pan.x, panY: pan.y });
  };

  const handleTouchMove = (e: GestureResponderEvent) => {
    if (!dragOrigin) return;
    const { pageX, pageY } = e.nativeEvent;
    const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
    setPan({
      x: clamp(dragOrigin.panX + (pageX - dragOrigin.touchX) * 0.65, -120, 120),
      y: clamp(dragOrigin.panY + (pageY - dragOrigin.touchY) * 0.65, -140, 140),
    });
  };

  const handleTouchEnd = () => {
    setDragOrigin(null);
  };

  const routePolyline = AV_MOCAMBIQUE_STOPS.map((s, i) =>
    i === 0 ? `M ${s.x} ${s.y}` : `L ${s.x} ${s.y}`,
  ).join(' ');

  const vbW = 340 / zoom;
  const vbH = 380 / zoom;
  const vbX = (340 - vbW) / 2 - pan.x / zoom;
  const vbY = (380 - vbH) / 2 - pan.y / zoom;

  return (
    <View
      style={styles.container}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}>
      <Svg
        width="100%"
        height="100%"
        viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
        preserveAspectRatio="xMidYMid slice">
        {/* Warm Map Base */}
        <Rect x="-200" y="-200" width="740" height="780" fill="#F4F3EE" />

        {/* Urban Green / Neighborhood Blocks */}
        <Path d="M 10 20 L 118 12 L 106 106 L 8 114 Z" fill="#E4EFE2" />
        <Path d="M 218 160 L 330 152 L 325 295 L 208 282 Z" fill="#E4EFE2" />
        <Path d="M 14 168 L 82 162 L 72 312 L 10 316 Z" fill="#EAEBE4" />
        <Path d="M 155 18 L 245 14 L 222 78 L 145 82 Z" fill="#EAEBE4" />
        <Path d="M 120 280 L 240 270 L 260 365 L 110 365 Z" fill="#E4EFE2" />

        {/* Secondary Cross Streets */}
        <Line x1="-100" y1="68" x2="440" y2="122" stroke="#FFFFFF" strokeWidth="7" />
        <Line x1="-100" y1="148" x2="440" y2="208" stroke="#FFFFFF" strokeWidth="7" />
        <Line x1="-100" y1="232" x2="440" y2="276" stroke="#FFFFFF" strokeWidth="6" />
        <Line x1="-100" y1="312" x2="440" y2="348" stroke="#FFFFFF" strokeWidth="6" />
        <Line x1="142" y1="-100" x2="196" y2="480" stroke="#FFFFFF" strokeWidth="6" />
        <Line x1="252" y1="-100" x2="210" y2="480" stroke="#FFFFFF" strokeWidth="6" />

        {/* Avenida de Moçambique (EN1) Highway */}
        <Path
          d="M 36 360 L 68 268 L 96 220 L 132 176 L 178 134 L 236 92 L 294 48 L 350 4"
          stroke="#FFFFFF"
          strokeWidth="16"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Active Blue Transit Route Corridor */}
        <Path
          d={routePolyline}
          stroke="#2563EB"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          opacity={0.85}
        />

        {/* Neighborhood & Avenue Labels */}
        <SvgText x="18" y="96" fill="#94A3B8" fontSize="8" fontFamily="Montserrat_600SemiBold">
          KAMUBUKWANA
        </SvgText>
        <SvgText x="234" y="208" fill="#94A3B8" fontSize="8" fontFamily="Montserrat_600SemiBold">
          ZIMPETO
        </SvgText>
        <SvgText
          x="138"
          y="186"
          fill="#64748B"
          fontSize="7.5"
          fontFamily="Montserrat_600SemiBold"
          transform="rotate(-35 138 186)">
          Av. de Moçambique (EN1)
        </SvgText>

        {/* User Current Location Dot */}
        <Circle cx="164" cy="198" r="14" fill="#EA580C" opacity={0.18} />
        <Circle cx="164" cy="198" r="7" fill="#EA580C" stroke="#FFFFFF" strokeWidth="2.5" />

        {/* Stop Markers & Labels */}
        {AV_MOCAMBIQUE_STOPS.map((stop, idx) => {
          const isSelected = stop.id === selectedStopId;
          const labelRight = idx % 2 === 0;
          return (
            <G key={stop.id} onPress={() => onSelectStop(stop.id)}>
              {isSelected && (
                <Circle cx={stop.x} cy={stop.y} r="14" fill="#2563EB" opacity={0.2} />
              )}
              <Rect
                x={stop.x - 8}
                y={stop.y - 8}
                width="16"
                height="16"
                rx="4.5"
                fill={isSelected ? '#2563EB' : '#FFFFFF'}
                stroke={isSelected ? '#FFFFFF' : '#2563EB'}
                strokeWidth="2"
              />
              <Rect
                x={stop.x - 3.5}
                y={stop.y - 4}
                width="7"
                height="7"
                rx="1.5"
                fill={isSelected ? '#FFFFFF' : '#2563EB'}
              />

              <SvgText
                x={labelRight ? stop.x + 12 : stop.x - 12}
                y={stop.y + 3}
                textAnchor={labelRight ? 'start' : 'end'}
                fill={isSelected ? '#1E3A8A' : '#334155'}
                fontSize="8.5"
                fontFamily={isSelected ? 'Montserrat_700Bold' : 'Montserrat_600SemiBold'}>
                {stop.name.replace('Paragem ', '').replace('Terminal do ', '').replace('Terminal de ', '')}
              </SvgText>
            </G>
          );
        })}

        {/* Live Moving Buses */}
        {MOVING_BUSES.map((bus) => {
          const rawProgress = (tick * bus.speed + bus.offset) % 2;
          const pingPong = rawProgress <= 1 ? rawProgress : 2 - rawProgress;
          const pos = interpolateRoutePosition(pingPong);

          return (
            <G key={bus.id} transform={`translate(${pos.x}, ${pos.y})`}>
              <Circle cx="0" cy="0" r="14" fill={bus.color} opacity={0.16} />
              <Rect
                x="-17"
                y="-10"
                width="34"
                height="18"
                rx="9"
                fill={bus.color}
                stroke="#FFFFFF"
                strokeWidth="1.8"
              />
              <SvgText
                x="0"
                y="2"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="8"
                fontFamily="Montserrat_700Bold">
                {bus.lineCode}
              </SvgText>
            </G>
          );
        })}
      </Svg>

      {/* Zoom Controls */}
      <View style={styles.zoomControls}>
        <Pressable
          onPress={() => setZoom((z) => Math.min(1.8, Number((z + 0.25).toFixed(2))))}
          accessibilityRole="button"
          accessibilityLabel="Aumentar zoom"
          style={styles.zoomBtn}>
          <Text style={styles.zoomText}>+</Text>
        </Pressable>
        <View style={styles.zoomDivider} />
        <Pressable
          onPress={() => setZoom((z) => Math.max(0.85, Number((z - 0.25).toFixed(2))))}
          accessibilityRole="button"
          accessibilityLabel="Diminuir zoom"
          style={styles.zoomBtn}>
          <Text style={styles.zoomText}>−</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    backgroundColor: '#F4F3EE',
    position: 'relative',
  },
  zoomControls: {
    position: 'absolute',
    right: 16,
    top: '42%',
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden',
  },
  zoomBtn: {
    width: 38,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  zoomText: {
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: '#0F172A',
  },
});
