import { ImageSource } from 'expo-image';

export type FacilityKey = 'luggage' | 'food' | 'charging' | 'wifi' | 'ac';

export interface BusTrip {
  id: string;
  companyName: string;
  logoImage: ImageSource | number;
  busImage: ImageSource | number;
  busType: string;
  isAc: boolean;
  isVip: boolean;
  departureTime: string;
  arrivalTime: string;
  durationMinutes: number;
  durationLabel: string;
  stopsLabel: string;
  remainingSeats: number;
  defaultSeat: string;
  hasWc: boolean;
  occupiedSeats: string[];
  priceMzn: number;
  rating: number;
  facilities: FacilityKey[];
}

export const MOCK_TRIPS: BusTrip[] = [
  {
    id: 'citylink-01',
    companyName: 'CityLink',
    logoImage: require('@/assets/images/companies/citylink-logo.png'),
    busImage: require('@/assets/images/companies/citylink.jpg'),
    busType: 'Ar Condicionado',
    isAc: true,
    isVip: true,
    departureTime: '06:30',
    arrivalTime: '15:00',
    durationMinutes: 510,
    durationLabel: '8h 30m',
    stopsLabel: 'Directo',
    remainingSeats: 18,
    defaultSeat: '2B',
    hasWc: true,
    occupiedSeats: ['1A', '1B', '2C', '3A', '3D', '4B', '4C', '6A', '7C', '7D', '8B', '9A', '10C', '10D'],
    priceMzn: 1450,
    rating: 4.8,
    facilities: ['luggage', 'food', 'charging', 'wifi', 'ac'],
  },
  {
    id: 'capitalway-01',
    companyName: 'CapitalWay',
    logoImage: require('@/assets/images/companies/capitalway-logo.png'),
    busImage: require('@/assets/images/companies/capitalway.jpg'),
    busType: 'Autocarro VIP',
    isAc: true,
    isVip: true,
    departureTime: '08:00',
    arrivalTime: '17:10',
    durationMinutes: 550,
    durationLabel: '9h 10m',
    stopsLabel: '1 paragem',
    remainingSeats: 12,
    defaultSeat: '4A',
    hasWc: true,
    occupiedSeats: ['1C', '1D', '2A', '2B', '3B', '3C', '5C', '6C', '6D', '7A', '8A', '8D', '9B', '9C', '10A', '10E'],
    priceMzn: 1400,
    rating: 4.7,
    facilities: ['luggage', 'food', 'charging', 'wifi', 'ac'],
  },
  {
    id: 'nagi-01',
    companyName: 'Nagi Investimentos',
    logoImage: require('@/assets/images/companies/nagi-logo.png'),
    busImage: require('@/assets/images/companies/nagi.jpg'),
    busType: 'Standard',
    isAc: false,
    isVip: false,
    departureTime: '09:30',
    arrivalTime: '19:15',
    durationMinutes: 585,
    durationLabel: '9h 45m',
    stopsLabel: '2 paragens',
    remainingSeats: 24,
    defaultSeat: '1C',
    hasWc: false,
    occupiedSeats: ['1A', '2D', '3B', '4D', '5A', '6B', '7C', '8C', '9D', '10B'],
    priceMzn: 1200,
    rating: 4.5,
    facilities: ['luggage', 'food', 'charging'],
  },
  {
    id: 'etrago-01',
    companyName: 'Etrago Express',
    logoImage: require('@/assets/images/companies/etrago-logo.png'),
    busImage: require('@/assets/images/companies/etrago.jpg'),
    busType: 'Executivo',
    isAc: true,
    isVip: true,
    departureTime: '13:00',
    arrivalTime: '21:50',
    durationMinutes: 530,
    durationLabel: '8h 50m',
    stopsLabel: 'Directo',
    remainingSeats: 9,
    defaultSeat: '1A',
    hasWc: true,
    occupiedSeats: ['1C', '1D', '2A', '2B', '2C', '3A', '3D', '4A', '4B', '5D', '6A', '6B', '7B', '7D', '8A', '8C', '9B', '10A', '10C', '10D'],
    priceMzn: 1350,
    rating: 4.6,
    facilities: ['luggage', 'charging', 'wifi', 'ac'],
  },
];

const CITY_CODES: Record<string, string> = {
  maputo: 'MPM',
  beira: 'BEW',
  nampula: 'APL',
  quelimane: 'UEL',
  tete: 'TET',
  chimoio: 'VPY',
  inhambane: 'INH',
  maxixe: 'MXE',
  xai: 'VJB',
  pemba: 'POL',
  lichinga: 'VXC',
  nacala: 'MNC',
};

export function getCityShortCode(cityRaw: string): string {
  const clean = cityRaw.split(',')[0].trim();
  const normalized = clean
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  for (const [key, code] of Object.entries(CITY_CODES)) {
    if (normalized.includes(key)) {
      return code;
    }
  }

  const letters = normalized.replace(/[^a-z]/g, '').toUpperCase();
  return (letters.slice(0, 3) || 'MZN').padEnd(3, 'X');
}

export function formatCityLabel(cityRaw: string): string {
  const trimmed = cityRaw.trim();
  if (!trimmed) return 'Moçambique';
  const parts = trimmed.split(',').map((p) => p.trim());
  if (parts.length >= 2) {
    const country =
      parts[1].toLowerCase().includes('moç') || parts[1].toLowerCase().includes('moz')
        ? 'MZ'
        : parts[1];
    return `${parts[0]}, ${country}`;
  }
  return parts[0];
}

export function formatPriceMzn(amount: number): string {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} MZN`;
}
