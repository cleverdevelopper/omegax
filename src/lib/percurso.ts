import { calcularBearing } from '../constants/mapa';
import type { Coord } from '../types/mapa';

export interface GeoJSONLineString {
  type: 'LineString';
  coordinates: Coord[];
}

export interface Percurso {
  id: string;
  nome: string;
  coordenadas: Coord[];
  distanciasAcumuladas: number[];
  distanciaTotal_m: number;
}

export interface PosicaoNoPercurso {
  coord: Coord;
  bearing: number;
}

export interface ResultadoColagem {
  coord: Coord;
  distanciaAteLinha_m: number;
  distanciaNoPercurso_m: number;
}

export type EstadoValidacao = 'OK' | 'A_REVER' | 'FALHOU';

export interface ResultadoValidacao {
  estado: EstadoValidacao;
  motivos: string[];
  maiorSalto_m: number;
  distanciaInicio_m: number;
  distanciaFim_m: number;
  razaoDistancia: number;
}

const RAIO_TERRA_M = 6_371_000;

/** Calcula a distância em metros (Haversine) entre duas coordenadas [lon, lat] */
export function distanciaMetros(a: Coord, b: Coord): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b[1] - a[1]);
  const dLon = toRad(b[0] - a[0]);
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;

  return 2 * RAIO_TERRA_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Carrega um GeoJSON LineString e pré-calcula as distâncias acumuladas em metros */
export function carregarPercurso(
  id: string,
  nome: string,
  geojson: GeoJSONLineString,
): Percurso {
  const coordenadas = geojson.coordinates;
  const distanciasAcumuladas: number[] = new Array<number>(coordenadas.length).fill(0);

  let total = 0;
  for (let i = 1; i < coordenadas.length; i += 1) {
    total += distanciaMetros(coordenadas[i - 1], coordenadas[i]);
    distanciasAcumuladas[i] = total;
  }

  return {
    id,
    nome,
    coordenadas,
    distanciasAcumuladas,
    distanciaTotal_m: total,
  };
}

/** Devolve as coordenadas do percurso para atualizar a source do mapa via setData */
export function desenhar(percurso: Percurso): Coord[] {
  return percurso.coordenadas;
}

/** Calcula os limites [sudoeste, nordeste] do percurso para ajustar a câmara */
export function bounds(percurso: Percurso): [Coord, Coord] {
  if (percurso.coordenadas.length === 0) {
    return [
      [32.5892, -25.9692],
      [32.5892, -25.9692],
    ];
  }

  let minLon = Infinity;
  let minLat = Infinity;
  let maxLon = -Infinity;
  let maxLat = -Infinity;

  for (const [lon, lat] of percurso.coordenadas) {
    if (lon < minLon) minLon = lon;
    if (lat < minLat) minLat = lat;
    if (lon > maxLon) maxLon = lon;
    if (lat > maxLat) maxLat = lat;
  }

  return [
    [minLon, minLat],
    [maxLon, maxLat],
  ];
}

/**
 * Calcula a coordenada e o bearing exatos ao longo do percurso para uma dada distância (m),
 * usando as distâncias acumuladas pré-calculadas e interpolação linear.
 */
export function posicaoEm(percurso: Percurso, distancia_m: number): PosicaoNoPercurso {
  const { coordenadas, distanciasAcumuladas, distanciaTotal_m } = percurso;

  if (coordenadas.length === 0) {
    return { coord: [32.5892, -25.9692], bearing: 0 };
  }
  if (coordenadas.length === 1 || distanciaTotal_m <= 0) {
    return { coord: coordenadas[0], bearing: 0 };
  }

  const clamped = Math.max(0, Math.min(distanciaTotal_m, distancia_m));

  // Pesquisa binária do segmento que contém `clamped`
  let lo = 0;
  let hi = distanciasAcumuladas.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (distanciasAcumuladas[mid] <= clamped) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  const d0 = distanciasAcumuladas[lo];
  const d1 = distanciasAcumuladas[lo + 1];
  const segLen = d1 - d0;
  const t = segLen > 0 ? (clamped - d0) / segLen : 0;

  const p0 = coordenadas[lo];
  const p1 = coordenadas[lo + 1];
  const coord: Coord = [
    p0[0] + (p1[0] - p0[0]) * t,
    p0[1] + (p1[1] - p0[1]) * t,
  ];
  const bearing = calcularBearing(p0, p1);

  return { coord, bearing };
}

/**
 * Projeta uma coordenada real sobre o segmento mais próximo do percurso (nearestPointOnLine).
 * Rejeita pontos a mais de 50 m do percurso devolvendo `null`.
 */
export function colarAoPercurso(
  percurso: Percurso,
  coord: Coord,
  distanciaMaxima_m = 50,
): ResultadoColagem | null {
  const { coordenadas, distanciasAcumuladas } = percurso;
  if (coordenadas.length < 2) return null;

  const refLatRad = (coord[1] * Math.PI) / 180;
  const mPorDegLat = 111_320;
  const mPorDegLon = 111_320 * Math.cos(refLatRad);

  let melhorDist_m = Infinity;
  let melhorCoord: Coord = coordenadas[0];
  let melhorDistPercurso_m = 0;

  for (let i = 0; i < coordenadas.length - 1; i += 1) {
    const a = coordenadas[i];
    const b = coordenadas[i + 1];

    const ax = (a[0] - coord[0]) * mPorDegLon;
    const ay = (a[1] - coord[1]) * mPorDegLat;
    const bx = (b[0] - coord[0]) * mPorDegLon;
    const by = (b[1] - coord[1]) * mPorDegLat;

    const abx = bx - ax;
    const aby = by - ay;
    const abLenSq = abx * abx + aby * aby;

    const t = abLenSq > 0 ? Math.max(0, Math.min(1, -(ax * abx + ay * aby) / abLenSq)) : 0;
    const px = ax + abx * t;
    const py = ay + aby * t;
    const dist = Math.hypot(px, py);

    if (dist < melhorDist_m) {
      melhorDist_m = dist;
      melhorCoord = [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
      ];
      const segDist = distanciasAcumuladas[i + 1] - distanciasAcumuladas[i];
      melhorDistPercurso_m = distanciasAcumuladas[i] + segDist * t;
    }
  }

  if (melhorDist_m > distanciaMaxima_m) {
    return null;
  }

  return {
    coord: melhorCoord,
    distanciaAteLinha_m: melhorDist_m,
    distanciaNoPercurso_m: melhorDistPercurso_m,
  };
}

/** Valida a qualidade geométrica de um percurso gerado face aos waypoints de origem */
export function validarPercurso(
  waypoints: Coord[],
  coordenadas: Coord[],
): ResultadoValidacao {
  const motivos: string[] = [];

  if (coordenadas.length < 2 || waypoints.length < 2) {
    return {
      estado: 'FALHOU',
      motivos: ['Percurso sem pontos suficientes para validação.'],
      maiorSalto_m: 0,
      distanciaInicio_m: Infinity,
      distanciaFim_m: Infinity,
      razaoDistancia: 0,
    };
  }

  let maiorSalto_m = 0;
  let indiceSalto = -1;
  let distanciaTotal_m = 0;

  for (let i = 1; i < coordenadas.length; i += 1) {
    const seg = distanciaMetros(coordenadas[i - 1], coordenadas[i]);
    distanciaTotal_m += seg;
    if (seg > maiorSalto_m) {
      maiorSalto_m = seg;
      indiceSalto = i;
    }
  }

  const distanciaInicio_m = distanciaMetros(waypoints[0], coordenadas[0]);
  const distanciaFim_m = distanciaMetros(
    waypoints[waypoints.length - 1],
    coordenadas[coordenadas.length - 1],
  );
  const distanciaLinhaReta_m = distanciaMetros(
    waypoints[0],
    waypoints[waypoints.length - 1],
  );
  const razaoDistancia =
    distanciaLinhaReta_m > 0 ? distanciaTotal_m / distanciaLinhaReta_m : 1;

  if (maiorSalto_m > 500) {
    motivos.push(
      `Salto de ${Math.round(maiorSalto_m)} m entre os pontos ${indiceSalto - 1} e ${indiceSalto} (> 500 m). Acrescente waypoints nesse troço (especialmente à entrada e saída de rotundas).`,
    );
  }
  if (distanciaInicio_m > 100) {
    motivos.push(
      `Primeiro ponto a ${Math.round(distanciaInicio_m)} m do waypoint inicial (> 100 m). Ajuste ou acrescente um waypoint na estrada inicial.`,
    );
  }
  if (distanciaFim_m > 100) {
    motivos.push(
      `Último ponto a ${Math.round(distanciaFim_m)} m do waypoint final (> 100 m). Ajuste ou acrescente um waypoint na estrada final.`,
    );
  }
  if (razaoDistancia < 1.0 || razaoDistancia > 3.0) {
    motivos.push(
      `Razão de distância ${razaoDistancia.toFixed(2)}× fora do intervalo 1.0×–3.0×. Acrescente waypoints intermédios (especialmente à entrada e saída de rotundas) para evitar desvios.`,
    );
  }

  return {
    estado: motivos.length === 0 ? 'OK' : 'A_REVER',
    motivos,
    maiorSalto_m,
    distanciaInicio_m,
    distanciaFim_m,
    razaoDistancia,
  };
}
