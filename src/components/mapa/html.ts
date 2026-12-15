import {
  MAP_ATTRIBUTION,
  PARAGENS_AV_MOCAMBIQUE,
  TERMINAIS_COMPANHIAS,
} from '@/constants/mapa';
import type { Coord } from '@/types/mapa';

interface GerarHtmlParams {
  centroInicial: Coord;
  zoomInicial: number;
  estiloUrl: string;
  corRota: string;
}

export function gerarHtmlMapa({
  centroInicial,
  zoomInicial,
  estiloUrl,
  corRota,
}: GerarHtmlParams): string {
  const centroJson = JSON.stringify(centroInicial);
  const estiloJson = JSON.stringify(estiloUrl);
  const corRotaJson = JSON.stringify(corRota);
  const atribuicaoJson = JSON.stringify(MAP_ATTRIBUTION);
  const paragensJson = JSON.stringify(PARAGENS_AV_MOCAMBIQUE);
  const terminaisJson = JSON.stringify(TERMINAIS_COMPANHIAS);

  return `<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body, #map { width: 100%; height: 100%; overflow: hidden; background: #f4f3ee; }
    .veiculo-el {
      width: 40px;
      height: 44px;
      display: flex;
      align-items: center;
      justify-content: center;
      will-change: transform;
      filter: drop-shadow(0 3px 5px rgba(15, 23, 42, 0.35));
    }
    .veiculo-iso-el {
      width: 46px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      will-change: transform;
      filter: drop-shadow(0 3px 4px rgba(15, 23, 42, 0.3));
    }
    .paragem-el {
      display: flex;
      flex-direction: column;
      align-items: center;
      pointer-events: none;
    }
    .paragem-label {
      margin-top: 2px;
      background: rgba(255, 255, 255, 0.92);
      color: #0f172a;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 10px;
      font-weight: 700;
      padding: 1px 6px;
      border-radius: 6px;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.16);
      white-space: nowrap;
    }
    .utilizador-el {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: rgba(26, 115, 232, 0.22);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .utilizador-core {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: #1a73e8;
      border: 2.5px solid #ffffff;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js" onerror="enviarErro('Falha ao carregar o script do MapLibre.')"></script>
  <script>
    function enviarParaRN(payload) {
      if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
        window.ReactNativeWebView.postMessage(JSON.stringify(payload));
      }
    }

    function enviarErro(mensagem) {
      enviarParaRN({ type: 'erro', mensagem: mensagem || 'Erro ao carregar o mapa.' });
    }

    if (typeof maplibregl === 'undefined') {
      enviarErro('Não foi possível carregar o MapLibre GL JS. Verifique a ligação à internet.');
    } else {
      var map = new maplibregl.Map({
        container: 'map',
        style: ${estiloJson},
        center: ${centroJson},
        zoom: ${zoomInicial},
        attributionControl: false
      });

      map.addControl(new maplibregl.AttributionControl({
        compact: true,
        customAttribution: ${atribuicaoJson}
      }), 'bottom-left');

      var veiculosMap = {};
      var rotaAtual = [];
      var utilizadorMarker = null;
      var prontoEmitido = false;

      function paletaPorIdVeiculo(id) {
        if (id.indexOf('nagi') !== -1) {
          return { base: '#3b82f6', claro: '#60a5fa', escuro: '#1d4ed8' };
        }
        if (id.indexOf('capitalway') !== -1) {
          return { base: '#f97316', claro: '#fb923c', escuro: '#c2410c' };
        }
        if (id.indexOf('etrago') !== -1) {
          return { base: '#a855f7', claro: '#c084fc', escuro: '#7e22ce' };
        }
        return { base: '#4cc44c', claro: '#6ce06c', escuro: '#329632' };
      }

      function criarSvgAutocarroIsometrico(paleta) {
        // Autocarro isométrico 3/4 baseado no modelo verde enviado (sem fundo nem marca d'água)
        var p = paleta || { base: '#4cc44c', claro: '#6ce06c', escuro: '#329632' };
        return '<svg width="46" height="36" viewBox="0 0 120 94" fill="none" xmlns="http://www.w3.org/2000/svg">'
          + '<ellipse cx="62" cy="70" rx="44" ry="14" fill="rgba(15,23,42,0.16)"/>'
          // Pneus e jantes (2 traseiros + 1 dianteiro)
          + '<ellipse cx="33" cy="54" rx="6" ry="7.5" fill="#1e293b"/>'
          + '<ellipse cx="33" cy="54" rx="3.2" ry="4.2" fill="#e2e8f0"/>'
          + '<ellipse cx="43" cy="60" rx="6" ry="7.5" fill="#1e293b"/>'
          + '<ellipse cx="43" cy="60" rx="3.2" ry="4.2" fill="#e2e8f0"/>'
          + '<ellipse cx="70" cy="75" rx="6.2" ry="7.8" fill="#1e293b"/>'
          + '<ellipse cx="70" cy="75" rx="3.3" ry="4.3" fill="#e2e8f0"/>'
          // Corpo lateral e traseiro
          + '<path d="M18 30 L24 22 L86 58 L80 82 L18 46 Z" fill="' + p.base + '"/>'
          // Teto isométrico
          + '<path d="M24 22 L46 10 L108 46 L86 58 Z" fill="' + p.claro + '"/>'
          // Frente do autocarro
          + '<path d="M86 58 L108 46 L104 70 L80 82 Z" fill="' + p.escuro + '"/>'
          // Ar condicionado e escotilha no teto
          + '<path d="M35 21 L49 13 L68 24 L54 32 Z" fill="' + p.base + '" stroke="' + p.escuro + '" stroke-width="1"/>'
          + '<path d="M69 39 L78 34 L88 40 L79 45 Z" fill="' + p.base + '" stroke="' + p.escuro + '" stroke-width="1"/>'
          // Janelas laterais
          + '<path d="M23 30 L78 62 L76 70 L21 38 Z" fill="#1e293b"/>'
          + '<path d="M35 37 L37 38 L35 46 L33 45 Z" fill="' + p.base + '"/>'
          + '<path d="M51 46 L53 47 L51 55 L49 54 Z" fill="' + p.base + '"/>'
          + '<path d="M66 55 L68 56 L66 64 L64 63 Z" fill="' + p.base + '"/>'
          // Para-brisas frontal
          + '<path d="M87 56 L105 47 L102 64 L84 73 Z" fill="#1e293b"/>'
          + '<path d="M90 56 L101 50 L99 61 L88 67 Z" fill="#334155"/>'
          // Espelhos retrovisores
          + '<path d="M82 61 L78 63 L78 68 L82 66 Z" fill="' + p.base + '"/>'
          + '<path d="M107 48 L111 46 L111 51 L107 53 Z" fill="' + p.base + '"/>'
          // Faróis amarelos, grelha e lanterna traseira
          + '<path d="M83 75 L88 73 L87 77 L82 79 Z" fill="#facc15"/>'
          + '<path d="M97 68 L102 66 L101 70 L96 72 Z" fill="#facc15"/>'
          + '<path d="M89 72 L95 69 L94 73 L88 76 Z" fill="#0f172a"/>'
          + '<path d="M18 39 L20 40 L20 46 L18 45 Z" fill="#ef4444"/>'
          + '</svg>';
      }

      function criarSvgVeiculo(paleta) {
        var p = paleta || { base: '#4cc44c', claro: '#6ce06c', escuro: '#329632' };
        // Autocarro visto de cima (apontado para Norte = 0 deg) com o mesmo estilo do modelo enviado
        return '<svg width="28" height="42" viewBox="0 0 28 42" fill="none" xmlns="http://www.w3.org/2000/svg">'
          + '<rect x="1.5" y="7.5" width="2.5" height="4.5" rx="1" fill="' + p.escuro + '"/>'
          + '<rect x="24" y="7.5" width="2.5" height="4.5" rx="1" fill="' + p.escuro + '"/>'
          + '<rect x="3.5" y="2" width="21" height="38" rx="5.5" fill="' + p.base + '" stroke="' + p.escuro + '" stroke-width="1.4"/>'
          + '<rect x="5" y="4" width="18" height="33.5" rx="4" fill="' + p.claro + '"/>'
          // Para-brisas frontal
          + '<path d="M5.5 10C5.5 6.5 8.5 4.5 14 4.5C19.5 4.5 22.5 6.5 22.5 10L20.5 13.5C18 12.5 10 12.5 7.5 13.5L5.5 10Z" fill="#1e293b"/>'
          // Escotilha e ar condicionado no teto
          + '<rect x="9.5" y="15.5" width="9" height="5" rx="1.2" fill="' + p.base + '" stroke="' + p.escuro + '" stroke-width="0.8"/>'
          + '<rect x="7.5" y="23.5" width="13" height="10.5" rx="2" fill="' + p.base + '" stroke="' + p.escuro + '" stroke-width="0.9"/>'
          // Faróis dianteiros amarelos e lanternas traseiras vermelhas
          + '<rect x="6.2" y="2.2" width="4" height="1.8" rx="0.8" fill="#facc15"/>'
          + '<rect x="17.8" y="2.2" width="4" height="1.8" rx="0.8" fill="#facc15"/>'
          + '<rect x="6" y="37.5" width="4.5" height="2" rx="0.8" fill="#ef4444"/>'
          + '<rect x="17.5" y="37.5" width="4.5" height="2" rx="0.8" fill="#ef4444"/>'
          + '</svg>';
      }

      function criarSvgParagem(cor) {
        var fundo = cor || '#0b57d0';
        // Placa quadrada de paragem/terminal com poste e sombra
        return '<svg width="26" height="32" viewBox="0 0 26 32" fill="none" xmlns="http://www.w3.org/2000/svg">'
          + '<ellipse cx="13" cy="29.5" rx="5.5" ry="2" fill="rgba(15,23,42,0.22)"/>'
          + '<rect x="11.8" y="19" width="2.4" height="10.5" rx="1" fill="#64748b"/>'
          + '<rect x="3" y="1" width="20" height="19" rx="3" fill="' + fundo + '" stroke="#ffffff" stroke-width="1.4"/>'
          + '<rect x="7.5" y="4.5" width="11" height="10" rx="2" fill="#ffffff"/>'
          + '<rect x="8.8" y="6" width="8.4" height="4.2" rx="1" fill="' + fundo + '"/>'
          + '<circle cx="9.6" cy="12.4" r="1.1" fill="' + fundo + '"/>'
          + '<circle cx="16.4" cy="12.4" r="1.1" fill="' + fundo + '"/>'
          + '<rect x="8.5" y="14.2" width="2" height="1.6" rx="0.5" fill="#ffffff"/>'
          + '<rect x="15.5" y="14.2" width="2" height="1.6" rx="0.5" fill="#ffffff"/>'
          + '</svg>';
      }

      function renderizarParagens() {
        var paragens = ${paragensJson};
        for (var i = 0; i < paragens.length; i++) {
          var p = paragens[i];
          var el = document.createElement('div');
          el.className = 'paragem-el';
          el.innerHTML = criarSvgParagem('#0b57d0') + '<span class="paragem-label">' + p.nome + '</span>';
          new maplibregl.Marker({ element: el, anchor: 'bottom' })
            .setLngLat(p.coordenada)
            .addTo(map);
        }

        var terminais = ${terminaisJson};
        for (var j = 0; j < terminais.length; j++) {
          var t = terminais[j];
          var labelCurto = t.companhia === 'Nagi Investimentos' ? 'Nagi' : t.companhia;
          var tel = document.createElement('div');
          tel.className = 'paragem-el';
          tel.innerHTML = criarSvgParagem(t.cor) + '<span class="paragem-label" style="border:1px solid ' + t.cor + '">' + labelCurto + '</span>';
          new maplibregl.Marker({ element: tel, anchor: 'bottom' })
            .setLngLat(t.coordenada)
            .addTo(map);
        }
      }

      function animarVeiculo(item, destinoCoord, destinoBearing) {
        if (item.rafId) cancelAnimationFrame(item.rafId);

        var origemCoord = item.atualCoord.slice();
        var origemBearing = item.atualBearing;
        var inicio = performance.now();
        var duracao = 950;

        // Menor caminho angular para evitar rotação de 360 graus
        var diffBearing = ((destinoBearing - origemBearing + 540) % 360) - 180;

        function passo(agora) {
          var t = Math.min(1, (agora - inicio) / duracao);
          var lng = origemCoord[0] + (destinoCoord[0] - origemCoord[0]) * t;
          var lat = origemCoord[1] + (destinoCoord[1] - origemCoord[1]) * t;
          var brg = origemBearing + diffBearing * t;

          item.atualCoord = [lng, lat];
          item.atualBearing = brg;
          item.marker.setLngLat(item.atualCoord);
          item.marker.setRotation(brg);

          if (t < 1) {
            item.rafId = requestAnimationFrame(passo);
          } else {
            item.rafId = null;
          }
        }

        item.rafId = requestAnimationFrame(passo);
      }

      function atualizarVeiculos(lista) {
        var idsAtivos = {};
        for (var i = 0; i < lista.length; i++) {
          var v = lista[i];
          idsAtivos[v.id] = true;
          var bearing = typeof v.bearing === 'number' ? v.bearing : 0;

          if (!veiculosMap[v.id]) {
            var ehPontoDeCompra = v.id.indexOf('ponto-') === 0;
            var paleta = paletaPorIdVeiculo(v.id);
            var wrapper = document.createElement('div');
            wrapper.className = ehPontoDeCompra ? 'veiculo-iso-el' : 'veiculo-el';
            wrapper.innerHTML = ehPontoDeCompra
              ? criarSvgAutocarroIsometrico(paleta)
              : criarSvgVeiculo(paleta);

            var marker = new maplibregl.Marker({
              element: wrapper,
              anchor: 'center',
              rotation: ehPontoDeCompra ? 0 : bearing,
              rotationAlignment: ehPontoDeCompra ? 'viewport' : 'map',
              pitchAlignment: ehPontoDeCompra ? 'viewport' : 'map'
            })
              .setLngLat(v.coord)
              .addTo(map);

            veiculosMap[v.id] = {
              marker: marker,
              atualCoord: v.coord.slice(),
              atualBearing: bearing,
              rafId: null
            };
          } else {
            animarVeiculo(veiculosMap[v.id], v.coord, bearing);
          }
        }

        Object.keys(veiculosMap).forEach(function(id) {
          if (!idsAtivos[id]) {
            if (veiculosMap[id].rafId) cancelAnimationFrame(veiculosMap[id].rafId);
            veiculosMap[id].marker.remove();
            delete veiculosMap[id];
          }
        });
      }

      function atualizarRota(coords, cor) {
        rotaAtual = Array.isArray(coords) ? coords : [];
        var src = map.getSource('rota-source');
        if (!src) return;

        src.setData({
          type: 'FeatureCollection',
          features: rotaAtual.length >= 2 ? [{
            type: 'Feature',
            properties: {},
            geometry: { type: 'LineString', coordinates: rotaAtual }
          }] : []
        });

        if (cor && map.getLayer('rota-linha')) {
          map.setPaintProperty('rota-linha', 'line-color', cor);
        }
      }

      function atualizarUtilizador(coord) {
        if (!coord) {
          if (utilizadorMarker) {
            utilizadorMarker.remove();
            utilizadorMarker = null;
          }
          return;
        }
        if (!utilizadorMarker) {
          var el = document.createElement('div');
          el.className = 'utilizador-el';
          var core = document.createElement('div');
          core.className = 'utilizador-core';
          el.appendChild(core);
          utilizadorMarker = new maplibregl.Marker({ element: el, anchor: 'center' })
            .setLngLat(coord)
            .addTo(map);
        } else {
          utilizadorMarker.setLngLat(coord);
        }
      }

      function processarMensagem(evento) {
        try {
          var msg = typeof evento.data === 'string' ? JSON.parse(evento.data) : evento.data;
          if (!msg || !msg.type) return;

          if (msg.type === 'veiculos') {
            atualizarVeiculos(msg.veiculos || []);
          } else if (msg.type === 'rota') {
            atualizarRota(msg.rota || [], msg.corRota);
          } else if (msg.type === 'centrar' && msg.coord) {
            map.easeTo({ center: msg.coord, zoom: msg.zoom || 15, duration: 700 });
          } else if (msg.type === 'ajustar') {
            if (rotaAtual.length >= 2) {
              var bounds = new maplibregl.LngLatBounds(rotaAtual[0], rotaAtual[0]);
              for (var i = 1; i < rotaAtual.length; i++) {
                bounds.extend(rotaAtual[i]);
              }
              map.fitBounds(bounds, { padding: msg.padding || 48, duration: 700 });
            }
          } else if (msg.type === 'utilizador') {
            atualizarUtilizador(msg.coord || null);
          }
        } catch (err) {
          // Ignora mensagens malformadas
        }
      }

      // Ouvir mensagens em document (Android) e window (iOS)
      document.addEventListener('message', processarMensagem);
      window.addEventListener('message', processarMensagem);

      map.on('load', function() {
        map.addSource('rota-source', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] }
        });

        map.addLayer({
          id: 'rota-contorno',
          type: 'line',
          source: 'rota-source',
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': '#ffffff', 'line-width': 8, 'line-opacity': 0.95 }
        });

        map.addLayer({
          id: 'rota-linha',
          type: 'line',
          source: 'rota-source',
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': ${corRotaJson}, 'line-width': 5, 'line-opacity': 0.95 }
        });

        renderizarParagens();

        if (!prontoEmitido) {
          prontoEmitido = true;
          enviarParaRN({ type: 'pronto' });
        }
      });

      map.on('error', function(e) {
        if (!prontoEmitido) {
          enviarErro('Falha ao carregar o estilo do mapa. Verifique a sua ligação à internet.');
        } else if (e && e.error && e.error.message) {
          enviarErro('Erro no mapa: ' + e.error.message);
        }
      });
    }
  </script>
</body>
</html>`;
}
