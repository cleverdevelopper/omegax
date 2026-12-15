import type { Coord } from '@/types/mapa';

export const OPENFREEMAP_STYLES = {
  liberty: 'https://tiles.openfreemap.org/styles/liberty',
  bright: 'https://tiles.openfreemap.org/styles/bright',
  positron: 'https://tiles.openfreemap.org/styles/positron',
} as const;

export const DEFAULT_MAP_STYLE = OPENFREEMAP_STYLES.liberty;

/** Coordenadas em formato MapLibre: [longitude, latitude] — centrado na zona dos terminais de Maputo */
export const MAPUTO_CENTER: Coord = [32.562, -25.925];

export const DEFAULT_ZOOM = 12;

export interface TerminalCompanhia {
  id: string;
  companhia: 'Nagi Investimentos' | 'CityLink' | 'Capital Way' | 'Etrago';
  cor: string;
  nome: string;
  endereco: string;
  contacto: string;
  coordenada: Coord;
}

export const TERMINAIS_COMPANHIAS: TerminalCompanhia[] = [
  // Nagi Investimentos (Azul)
  {
    id: 'nagi-malanga',
    companhia: 'Nagi Investimentos',
    cor: '#2563EB',
    nome: 'Malanga',
    endereco: 'Av. 24 de Julho, n.º 4063, R/C (Malanga)',
    contacto: '+258 87 980 9807 • WhatsApp +258 82 980 9807',
    coordenada: [32.5515, -25.9518],
  },
  {
    id: 'nagi-chamanculo',
    companhia: 'Nagi Investimentos',
    cor: '#2563EB',
    nome: 'Chamanculo',
    endereco: 'Rua Gago Coutinho, n.º 2298, R/C (Chamanculo D)',
    contacto: '+258 87 980 9807 • nagi.africa/suporte',
    coordenada: [32.5505, -25.9418],
  },
  {
    id: 'nagi-carlos-morgado',
    companhia: 'Nagi Investimentos',
    cor: '#2563EB',
    nome: 'Carlos Morgado',
    endereco: 'Rua Carlos Morgado, Maputo',
    contacto: '+258 87 980 9807',
    coordenada: [32.5648, -25.9472],
  },
  // CityLink (Verde)
  {
    id: 'citylink-sede',
    companhia: 'CityLink',
    cor: '#16A34A',
    nome: 'José Macamo',
    endereco: 'Rua João Mulungo, n.º 451/A (Próx. Hosp. José Macamo)',
    contacto: '08h00–19h00 • Linha 1442 • WhatsApp +258 84 983 6270',
    coordenada: [32.5522, -25.9362],
  },
  // Capital Way (Laranja)
  {
    id: 'capitalway-malanga',
    companhia: 'Capital Way',
    cor: '#EA580C',
    nome: 'Malanga (24h)',
    endereco: 'Av. 24 de Julho × Rua Com. Moura Braz (Mercado da Malanga)',
    contacto: 'Atendimento 24h • +258 87 444 1818',
    coordenada: [32.5498, -25.9502],
  },
  {
    id: 'capitalway-zimpeto',
    companhia: 'Capital Way',
    cor: '#EA580C',
    nome: 'Zimpeto',
    endereco: 'Paragem Vila Pouca, próx. à ACIPOL (Zimpeto)',
    contacto: '+258 86 440 1013',
    coordenada: [32.5745, -25.8406],
  },
  // Etrago (Roxo)
  {
    id: 'etrago-lusaka',
    companhia: 'Etrago',
    cor: '#9333EA',
    nome: 'Acordos de Lusaka',
    endereco: 'Av. Acordos de Lusaka, n.º 1941',
    contacto: '+258 87 409 9991 • +258 87 362 5197',
    coordenada: [32.5789, -25.9437],
  },
  {
    id: 'etrago-karl-marx',
    companhia: 'Etrago',
    cor: '#9333EA',
    nome: 'Centro da Cidade',
    endereco: 'Av. Karl Marx, n.º 1268',
    contacto: '+258 87 409 9991',
    coordenada: [32.5738, -25.9675],
  },
  {
    id: 'etrago-matola',
    companhia: 'Etrago',
    cor: '#9333EA',
    nome: 'Matola',
    endereco: 'Praça Judite Tembe (Cidade da Matola)',
    contacto: '+258 87 362 5197',
    coordenada: [32.467, -25.9669],
  },
];

export const DEFAULT_ROUTE_COLOR = '#1a73e8';

export const MAP_ATTRIBUTION = '© OpenFreeMap © OpenMapTiles Data from OpenStreetMap';

export const PARAGENS_AV_MOCAMBIQUE: { nome: string; coordenada: Coord }[] = [
  { nome: 'Choupal', coordenada: [32.55906, -25.92524] },
  { nome: 'Benfica', coordenada: [32.56552, -25.90472] },
  { nome: 'Missão Roque', coordenada: [32.56548, -25.87351] },
  { nome: 'Zimpeto', coordenada: [32.5684, -25.8516] },
  { nome: 'Michafutene', coordenada: [32.59885, -25.78343] },
  { nome: 'Marracuene', coordenada: [32.67519, -25.7365] },
];

const EN1_BASE_COORDS: Coord[] = [
  [32.55906, -25.92524],
  [32.55542, -25.92899],
  [32.56524, -25.91779],
  [32.56552, -25.90472],
  [32.5637, -25.89327],
  [32.56803, -25.88133],
  [32.56548, -25.87351],
  [32.5684, -25.8516],
  [32.569, -25.83152],
  [32.57449, -25.80276],
  [32.58266, -25.79159],
  [32.58573, -25.785],
  [32.59885, -25.78343],
  [32.60897, -25.77302],
  [32.61703, -25.77106],
  [32.62803, -25.76559],
  [32.63141, -25.75732],
  [32.64623, -25.74632],
  [32.65893, -25.74738],
  [32.67075, -25.74393],
  [32.67275, -25.74207],
  [32.67289, -25.73863],
  [32.67519, -25.73854],
  [32.67519, -25.7365],
];

function subdividirRota(pontos: Coord[], passosPorSegmento = 4): Coord[] {
  const resultado: Coord[] = [];
  for (let i = 0; i < pontos.length - 1; i += 1) {
    const [lng1, lat1] = pontos[i];
    const [lng2, lat2] = pontos[i + 1];
    for (let s = 0; s < passosPorSegmento; s += 1) {
      const t = s / passosPorSegmento;
      resultado.push([lng1 + (lng2 - lng1) * t, lat1 + (lat2 - lat1) * t]);
    }
  }
  resultado.push(pontos[pontos.length - 1]);
  return resultado;
}

/** Rota real ao longo da Av. de Moçambique (EN1: Choupal -> Marracuene) */
export const ROTA_EXEMPLO_MAPUTO: Coord[] = subdividirRota(EN1_BASE_COORDS, 4);

/** Calcula o ângulo (bearing em graus, 0 = Norte) entre duas coordenadas [lng, lat] */
export function calcularBearing(origem: Coord, destino: Coord): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  const lon1 = toRad(origem[0]);
  const lat1 = toRad(origem[1]);
  const lon2 = toRad(destino[0]);
  const lat2 = toRad(destino[1]);

  const dLon = lon2 - lon1;
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);

  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}
