/// <reference types="node" />
import fs from 'node:fs/promises';
import path from 'node:path';

import { FonteDeRotasSimuladas, type RotaBase } from '../src/data/rotas-simuladas';
import { bounds, carregarPercurso, validarPercurso } from '../src/lib/percurso';
import type { Coord } from '../src/types/mapa';

/**
 * URL do motor de routing baseado em OpenStreetMap.
 * ATENÇÃO: O servidor público router.project-osrm.org destina-se apenas a uso leve em desenvolvimento.
 * Para uso intensivo ou produção, defina a variável de ambiente ROUTING_URL para uma instância própria.
 */
const ROUTING_URL = (process.env.ROUTING_URL || 'https://router.project-osrm.org').replace(
  /\/+$/,
  '',
);
const TAMANHO_BLOCO = 20;
const PAUSA_ENTRE_PEDIDOS_MS = 1000;
const MAX_TENTATIVAS = 3;
const RAIO_SNAP_M = 50;

interface OsrmRoute {
  geometry: {
    type: 'LineString';
    coordinates: Coord[];
  };
  distance: number;
  duration: number;
}

interface OsrmResponse {
  code: string;
  routes?: OsrmRoute[];
  message?: string;
}

interface IndicePercursoItem {
  id: string;
  nome: string;
  distancia_m: number;
  duracao_s: number;
  bbox: [number, number, number, number];
}

function esperar(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function dividirEmBlocos(waypoints: Coord[], tamanhoBloco: number): Coord[][] {
  if (waypoints.length <= tamanhoBloco) {
    return [waypoints];
  }
  const blocos: Coord[][] = [];
  let i = 0;
  while (i < waypoints.length - 1) {
    const fim = Math.min(i + tamanhoBloco, waypoints.length);
    blocos.push(waypoints.slice(i, fim));
    if (fim >= waypoints.length) break;
    i = fim - 1; // sobreposição de 1 ponto na junção
  }
  return blocos;
}

async function pedirBlocoOsrm(bloco: Coord[]): Promise<OsrmRoute> {
  const coordsStr = bloco.map(([lon, lat]) => `${lon},${lat}`).join(';');
  const radiuses = bloco.map(() => String(RAIO_SNAP_M)).join(';');
  const url = `${ROUTING_URL}/route/v1/driving/${coordsStr}?overview=full&geometries=geojson&continue_straight=true&radiuses=${radiuses}`;

  let ultimoErro = 'Erro desconhecido';
  for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa += 1) {
    try {
      const resp = await fetch(url);
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status} ${resp.statusText}`);
      }
      const data = (await resp.json()) as OsrmResponse;
      if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
        throw new Error(data.message || `Resposta OSRM inválida (${data.code})`);
      }
      return data.routes[0];
    } catch (err) {
      ultimoErro = err instanceof Error ? err.message : String(err);
      if (tentativa < MAX_TENTATIVAS) {
        await esperar(1000 * tentativa);
      }
    }
  }

  throw new Error(`Falha após ${MAX_TENTATIVAS} tentativas: ${ultimoErro}`);
}

function juntarBlocosSemDuplicados(rotas: OsrmRoute[]): {
  coordenadas: Coord[];
  distancia_m: number;
  duracao_s: number;
} {
  const coordenadas: Coord[] = [];
  let distancia_m = 0;
  let duracao_s = 0;

  for (const rota of rotas) {
    distancia_m += rota.distance;
    duracao_s += rota.duration;

    for (const pt of rota.geometry.coordinates) {
      const ultimo = coordenadas[coordenadas.length - 1];
      if (!ultimo || ultimo[0] !== pt[0] || ultimo[1] !== pt[1]) {
        coordenadas.push(pt);
      }
    }
  }

  return { coordenadas, distancia_m, duracao_s };
}

function obterFiltroRota(argv: string[]): string | null {
  const idx = argv.indexOf('--rota');
  if (idx !== -1 && argv[idx + 1]) {
    return argv[idx + 1];
  }
  return null;
}

async function processarRota(
  rota: RotaBase,
  pastaSaida: string,
): Promise<{
  id: string;
  estado: 'OK' | 'A_REVER' | 'FALHOU';
  motivos: string[];
  itemIndice?: IndicePercursoItem;
}> {
  const blocos = dividirEmBlocos(rota.waypoints, TAMANHO_BLOCO);
  const resultadosBlocos: OsrmRoute[] = [];

  try {
    for (let i = 0; i < blocos.length; i += 1) {
      if (i > 0) {
        await esperar(PAUSA_ENTRE_PEDIDOS_MS);
      }
      const res = await pedirBlocoOsrm(blocos[i]);
      resultadosBlocos.push(res);
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      id: rota.id,
      estado: 'FALHOU',
      motivos: [`Motor de rotas falhou (não foi gravada linha reta): ${msg}`],
    };
  }

  const { coordenadas, distancia_m, duracao_s } = juntarBlocosSemDuplicados(resultadosBlocos);
  const geojson = {
    type: 'LineString' as const,
    coordinates: coordenadas,
  };

  const validacao = validarPercurso(rota.waypoints, coordenadas);
  const percurso = carregarPercurso(rota.id, rota.nome, geojson);
  const [[minLon, minLat], [maxLon, maxLat]] = bounds(percurso);

  const destinoGeojson = path.join(pastaSaida, `${rota.id}.geojson`);
  const destinoJson = path.join(pastaSaida, `${rota.id}.json`);
  const conteudo = `${JSON.stringify(geojson, null, 2)}\n`;
  await fs.writeFile(destinoGeojson, conteudo, 'utf8');
  await fs.writeFile(destinoJson, conteudo, 'utf8');

  return {
    id: rota.id,
    estado: validacao.estado,
    motivos: validacao.motivos,
    itemIndice: {
      id: rota.id,
      nome: rota.nome,
      distancia_m: Math.round(distancia_m),
      duracao_s: Math.round(duracao_s),
      bbox: [minLon, minLat, maxLon, maxLat],
    },
  };
}

async function main() {
  const filtroRota = obterFiltroRota(process.argv.slice(2));
  const fonte = new FonteDeRotasSimuladas();
  const todasRotas = await fonte.obterRotas();
  const rotasAlvo = filtroRota
    ? todasRotas.filter((r) => r.id === filtroRota)
    : todasRotas;

  if (rotasAlvo.length === 0) {
    console.error(`Nenhuma rota encontrada${filtroRota ? ` com id "${filtroRota}"` : ''}.`);
    process.exitCode = 1;
    return;
  }

  const pastaSaida = path.resolve(process.cwd(), 'assets', 'percursos');
  await fs.mkdir(pastaSaida, { recursive: true });

  const indexPath = path.join(pastaSaida, 'index.json');
  let indiceExistente: IndicePercursoItem[] = [];
  if (filtroRota) {
    try {
      const raw = await fs.readFile(indexPath, 'utf8');
      indiceExistente = JSON.parse(raw) as IndicePercursoItem[];
    } catch {
      indiceExistente = [];
    }
  }

  console.log(`A gerar ${rotasAlvo.length} percurso(s) via ${ROUTING_URL}...\n`);

  const relatorio: { id: string; estado: string; motivos: string[] }[] = [];
  const novosItens = new Map<string, IndicePercursoItem>();

  for (let i = 0; i < rotasAlvo.length; i += 1) {
    if (i > 0) {
      await esperar(PAUSA_ENTRE_PEDIDOS_MS);
    }
    const r = await processarRota(rotasAlvo[i], pastaSaida);
    relatorio.push({ id: r.id, estado: r.estado, motivos: r.motivos });
    if (r.itemIndice) {
      novosItens.set(r.id, r.itemIndice);
    }
  }

  const indiceFinal: IndicePercursoItem[] = filtroRota
    ? [
        ...indiceExistente.filter((item) => !novosItens.has(item.id)),
        ...Array.from(novosItens.values()),
      ]
    : Array.from(novosItens.values());

  await fs.writeFile(indexPath, `${JSON.stringify(indiceFinal, null, 2)}\n`, 'utf8');

  console.log('=== RELATÓRIO DE PERCURSOS ===');
  let houveFalha = false;
  for (const item of relatorio) {
    const tag = item.estado === 'OK' ? '[OK]' : item.estado === 'A_REVER' ? '[A REVER]' : '[FALHOU]';
    console.log(`${tag} ${item.id}`);
    for (const motivo of item.motivos) {
      console.log(`   - ${motivo}`);
    }
    if (item.estado === 'FALHOU') {
      houveFalha = true;
    }
  }

  if (houveFalha) {
    process.exitCode = 1;
  }
}

void main();
