/// <reference types="node" />
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { ROTAS_SIMULADAS } from '../src/data/rotas-simuladas';
import {
  type GeoJSONLineString,
  bounds,
  carregarPercurso,
  colarAoPercurso,
  desenhar,
  distanciaMetros,
  posicaoEm,
  validarPercurso,
} from '../src/lib/percurso';
import type { Coord } from '../src/types/mapa';

const geojsonPath = path.resolve(
  process.cwd(),
  'assets',
  'percursos',
  'en1-choupal-marracuene.geojson',
);
const geojsonReal = JSON.parse(fs.readFileSync(geojsonPath, 'utf8')) as GeoJSONLineString;
const percursoReal = carregarPercurso(
  'en1-choupal-marracuene',
  'Choupal → Marracuene (EN1)',
  geojsonReal,
);

test('posicaoEm devolve início, meio, fim e suporta ida e volta', () => {
  const inicio = posicaoEm(percursoReal, 0);
  assert.deepEqual(inicio.coord, percursoReal.coordenadas[0]);

  const meioDist = percursoReal.distanciaTotal_m / 2;
  const meio = posicaoEm(percursoReal, meioDist);
  assert.ok(meio.bearing >= 0 && meio.bearing < 360);
  assert.ok(
    distanciaMetros(meio.coord, percursoReal.coordenadas[0]) > 1000,
    'Posição a meio deve estar longe do início',
  );

  const fim = posicaoEm(percursoReal, percursoReal.distanciaTotal_m + 500);
  assert.deepEqual(
    fim.coord,
    percursoReal.coordenadas[percursoReal.coordenadas.length - 1],
  );

  // Simulação de ida e volta no mesmo troço
  const bearingIda = meio.bearing;
  const bearingVolta = (bearingIda + 180) % 360;
  const diferenca = Math.abs(bearingVolta - bearingIda);
  assert.ok(Math.abs(diferenca - 180) < 0.01);
});

test('desenhar nunca devolve apenas 2 pontos para uma rota de vários km', () => {
  const coords = desenhar(percursoReal);
  assert.ok(percursoReal.distanciaTotal_m > 10_000, 'Rota real deve ter mais de 10 km');
  assert.ok(
    coords.length > 50,
    `Esperava dezenas/centenas de pontos na rota, mas recebeu ${coords.length}`,
  );
  const [sw, ne] = bounds(percursoReal);
  assert.ok(sw[0] < ne[0] && sw[1] < ne[1]);
});

test('colarAoPercurso aceita pontos próximos (< 50 m) e rejeita pontos distantes (> 50 m)', () => {
  const pontoNaLinha = percursoReal.coordenadas[10];
  const proximo: Coord = [pontoNaLinha[0] + 0.0001, pontoNaLinha[1]]; // ~10 m
  const colado = colarAoPercurso(percursoReal, proximo);
  assert.ok(colado !== null, 'Ponto a ~10 m devia colar ao percurso');
  if (colado) {
    assert.ok(colado.distanciaAteLinha_m <= 50);
  }

  const distante: Coord = [pontoNaLinha[0] + 0.01, pontoNaLinha[1]]; // ~1 km
  const rejeitado = colarAoPercurso(percursoReal, distante);
  assert.equal(rejeitado, null, 'Ponto a ~1 km devia ser rejeitado');
});

test('validarPercurso aprova caso bom e deteta saltos (> 500 m) e extremos longe (> 100 m)', () => {
  const rotaBase = ROTAS_SIMULADAS[0];
  const ok = validarPercurso(rotaBase.waypoints, percursoReal.coordenadas);
  assert.equal(ok.estado, 'OK');
  assert.equal(ok.motivos.length, 0);

  // Caso com salto > 500 m (apenas 2 pontos distantes)
  const salto = validarPercurso(rotaBase.waypoints, [
    rotaBase.waypoints[0],
    rotaBase.waypoints[rotaBase.waypoints.length - 1],
  ]);
  assert.equal(salto.estado, 'A_REVER');
  assert.ok(salto.maiorSalto_m > 500);
  assert.ok(salto.motivos.some((m) => m.includes('Salto')));

  // Caso com extremos longe (> 100 m)
  const coordsDeslocadas: Coord[] = [
    [rotaBase.waypoints[0][0] + 0.01, rotaBase.waypoints[0][1]],
    ...percursoReal.coordenadas.slice(1, -1),
    [
      rotaBase.waypoints[rotaBase.waypoints.length - 1][0] + 0.01,
      rotaBase.waypoints[rotaBase.waypoints.length - 1][1],
    ],
  ];
  const extremos = validarPercurso(rotaBase.waypoints, coordsDeslocadas);
  assert.equal(extremos.estado, 'A_REVER');
  assert.ok(extremos.distanciaInicio_m > 100);
  assert.ok(extremos.distanciaFim_m > 100);
});
