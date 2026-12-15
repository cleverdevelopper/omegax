import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import WebView, { type WebViewMessageEvent, type WebViewProps } from 'react-native-webview';

import { gerarHtmlMapa } from '@/components/mapa/html';
import {
  DEFAULT_MAP_STYLE,
  DEFAULT_ROUTE_COLOR,
  DEFAULT_ZOOM,
  MAPUTO_CENTER,
} from '@/constants/mapa';
import { FontFamily } from '@/constants/theme';
import { useLocalizacao } from '@/hooks/useLocalizacao';
import type { Coord, MapaProps, MapaRef, Veiculo } from '@/types/mapa';

type MensagemParaWebView =
  | { type: 'veiculos'; veiculos: Veiculo[] }
  | { type: 'rota'; rota: Coord[]; corRota: string }
  | { type: 'centrar'; coord: Coord; zoom?: number }
  | { type: 'ajustar'; padding?: number }
  | { type: 'utilizador'; coord: Coord | null };

type MensagemDaWebView =
  | { type: 'pronto' }
  | { type: 'erro'; mensagem?: string };

interface WebViewHandle {
  postMessage: (data: string) => void;
}

const TypedWebView = WebView as unknown as React.ComponentType<
  WebViewProps & { ref?: React.Ref<WebViewHandle> }
>;

function LocateMeIcon({ color = '#0F172A' }: { color?: string }) {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="4" stroke={color} strokeWidth={2} />
      <Path
        d="M12 2V5M12 19V22M2 12H5M19 12H22"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export const MapaWebView = forwardRef<MapaRef, MapaProps>(function MapaWebView(
  {
    centroInicial = MAPUTO_CENTER,
    zoomInicial = DEFAULT_ZOOM,
    veiculos = [],
    rota = [],
    corRota = DEFAULT_ROUTE_COLOR,
    mostrarUtilizador = true,
    onPronto,
    onErro,
  },
  ref,
) {
  const webViewRef = useRef<WebViewHandle | null>(null);
  const prontoRef = useRef(false);
  const bufferRef = useRef<Record<string, MensagemParaWebView>>({});

  const [carregando, setCarregando] = useState(true);
  const [erroMapa, setErroMapa] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const { coords, status, erroMensagem, recarregarLocalizacao } = useLocalizacao(
    mostrarUtilizador,
    onErro,
  );

  const html = useMemo(
    () =>
      gerarHtmlMapa({
        centroInicial,
        zoomInicial,
        estiloUrl: DEFAULT_MAP_STYLE,
        corRota,
      }),
    [centroInicial, zoomInicial, corRota],
  );

  const enviarOuGuardar = useCallback((msg: MensagemParaWebView) => {
    if (!prontoRef.current || !webViewRef.current) {
      bufferRef.current[msg.type] = msg;
      return;
    }
    webViewRef.current.postMessage(JSON.stringify(msg));
  }, []);

  const descarregarBuffer = useCallback(() => {
    const fila = Object.values(bufferRef.current);
    bufferRef.current = {};
    fila.forEach((msg) => {
      webViewRef.current?.postMessage(JSON.stringify(msg));
    });
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      centrarEm: (coord: Coord, zoom?: number) => {
        enviarOuGuardar({ type: 'centrar', coord, zoom });
      },
      ajustarARota: (padding?: number) => {
        enviarOuGuardar({ type: 'ajustar', padding });
      },
    }),
    [enviarOuGuardar],
  );

  useEffect(() => {
    enviarOuGuardar({ type: 'veiculos', veiculos });
  }, [veiculos, enviarOuGuardar]);

  useEffect(() => {
    enviarOuGuardar({ type: 'rota', rota, corRota });
  }, [rota, corRota, enviarOuGuardar]);

  useEffect(() => {
    enviarOuGuardar({
      type: 'utilizador',
      coord: mostrarUtilizador ? coords : null,
    });
  }, [coords, mostrarUtilizador, enviarOuGuardar]);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const dados = JSON.parse(event.nativeEvent.data) as MensagemDaWebView;
      if (dados.type === 'pronto') {
        prontoRef.current = true;
        setCarregando(false);
        setErroMapa(null);
        descarregarBuffer();
        onPronto?.();
      } else if (dados.type === 'erro') {
        const msg = dados.mensagem || 'Não foi possível carregar o mapa.';
        setCarregando(false);
        setErroMapa(msg);
        onErro?.(msg);
      }
    } catch {
      // Ignora mensagens desconhecidas
    }
  };

  const handleTentarNovamente = () => {
    prontoRef.current = false;
    setErroMapa(null);
    setCarregando(true);
    setReloadKey((k) => k + 1);
  };

  const handleCentrarEmMim = () => {
    if (status !== 'granted' || !coords) {
      void recarregarLocalizacao();
      return;
    }
    enviarOuGuardar({ type: 'centrar', coord: coords, zoom: 15 });
  };

  return (
    <View style={styles.container}>
      <TypedWebView
        key={reloadKey}
        ref={webViewRef}
        source={{ html }}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        style={styles.webview}
        onMessage={handleMessage}
        onError={() => {
          const msg = 'Falha na ligação ao carregar o mapa.';
          setCarregando(false);
          setErroMapa(msg);
          onErro?.(msg);
        }}
      />

      {/* Botão flutuante "Centrar em mim" */}
      {mostrarUtilizador && (
        <Pressable
          onPress={handleCentrarEmMim}
          accessibilityRole="button"
          accessibilityLabel="Centrar em mim"
          style={({ pressed }) => [styles.centerMeBtn, pressed && styles.pressed]}>
          <LocateMeIcon color={status === 'granted' ? '#1a73e8' : '#0F172A'} />
        </Pressable>
      )}

      {/* Aviso não bloqueante caso a permissão de localização falhe ou GPS desligado */}
      {mostrarUtilizador && erroMensagem && !erroMapa && (
        <View style={styles.locationBanner}>
          <Text style={styles.bannerText}>{erroMensagem}</Text>
          <Pressable
            onPress={() => {
              void recarregarLocalizacao();
            }}
            accessibilityRole="button"
            style={({ pressed }) => [styles.retrySmallBtn, pressed && styles.pressed]}>
            <Text style={styles.retrySmallText}>Tentar outra vez</Text>
          </Pressable>
        </View>
      )}

      {/* Indicador de carregamento até chegar "pronto" */}
      {carregando && !erroMapa && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#1a73e8" />
          <Text style={styles.loadingText}>A carregar mapa...</Text>
        </View>
      )}

      {/* Estado de erro de carregamento do estilo/script */}
      {erroMapa && (
        <View style={styles.errorOverlay}>
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>Não foi possível carregar o mapa</Text>
            <Text style={styles.errorDesc}>{erroMapa}</Text>
            <Pressable
              onPress={handleTentarNovamente}
              accessibilityRole="button"
              style={({ pressed }) => [styles.retryBtn, pressed && styles.pressed]}>
              <Text style={styles.retryBtnText}>Tentar outra vez</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    backgroundColor: '#F4F3EE',
    position: 'relative',
  },
  webview: {
    flex: 1,
    backgroundColor: '#F4F3EE',
  },
  centerMeBtn: {
    position: 'absolute',
    right: 16,
    bottom: 148,
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 5,
  },
  locationBanner: {
    position: 'absolute',
    top: 126,
    left: 16,
    right: 16,
    backgroundColor: '#FEF2F2',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  bannerText: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: '#991B1B',
  },
  retrySmallBtn: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  retrySmallText: {
    fontFamily: FontFamily.semibold,
    fontSize: 11,
    color: '#FFFFFF',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(244, 243, 238, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: '#334155',
  },
  errorOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(248, 250, 252, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    maxWidth: 320,
  },
  errorTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: '#0F172A',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorDesc: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 16,
  },
  retryBtn: {
    backgroundColor: '#1a73e8',
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 14,
  },
  retryBtnText: {
    fontFamily: FontFamily.semibold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.8,
  },
});
