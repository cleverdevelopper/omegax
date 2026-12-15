# Geração de Percursos (OpenStreetMap / OSRM)

Este script gera os ficheiros GeoJSON das rotas em `assets/percursos/` no computador de desenvolvimento, para que o app móvel leia a geometria localmente sem depender de chamadas ao motor de routing.

## Comandos

Gerar todas as rotas:
```bash
npx tsx scripts/gerar-percursos.ts
```

Recalcular apenas uma rota específica:
```bash
npx tsx scripts/gerar-percursos.ts --rota en1-choupal-marracuene
```

Usar uma instância OSRM própria (recomendado para produção ou muitas rotas):
```bash
ROUTING_URL=https://o-seu-servidor-osrm.com npx tsx scripts/gerar-percursos.ts
```

> **Nota:** Por omissão é usado `https://router.project-osrm.org`, que é um servidor público destinado apenas a uso leve em desenvolvimento.

## Migração para paragens reais da API

Quando as paragens estiverem cadastradas na base de dados:
1. Crie uma implementação `FonteDeRotasApi implements FonteDeRotas` (mesma interface definida em `src/data/rotas-simuladas.ts`) que devolva `RotaBase[]` a partir da API.
2. Troque `new FonteDeRotasSimuladas()` por `new FonteDeRotasApi()` em `scripts/gerar-percursos.ts`.
3. Volte a executar `npx tsx scripts/gerar-percursos.ts` (ou `--rota <id>`) e versione os ficheiros atualizados em `assets/percursos/`.
