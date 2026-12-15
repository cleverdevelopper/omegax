import * as Location from 'expo-location';
import { useCallback, useEffect, useState } from 'react';

import type { Coord } from '@/types/mapa';

export type LocalizacaoStatus =
  | 'loading'
  | 'granted'
  | 'denied'
  | 'gps_disabled'
  | 'error';

export interface LocalizacaoState {
  coords: Coord | null;
  status: LocalizacaoStatus;
  erroMensagem: string | null;
  recarregarLocalizacao: () => Promise<void>;
}

export function useLocalizacao(
  ativo = true,
  onErro?: (mensagem: string) => void,
): LocalizacaoState {
  const [coords, setCoords] = useState<Coord | null>(null);
  const [status, setStatus] = useState<LocalizacaoStatus>('loading');
  const [erroMensagem, setErroMensagem] = useState<string | null>(null);

  const obterLocalizacao = useCallback(async () => {
    if (!ativo) return;

    setStatus('loading');
    setErroMensagem(null);

    try {
      const gpsAtivo = await Location.hasServicesEnabledAsync();
      if (!gpsAtivo) {
        const msg = 'O GPS está desligado. Ative a localização do dispositivo.';
        setStatus('gps_disabled');
        setErroMensagem(msg);
        onErro?.(msg);
        return;
      }

      const { status: permStatus } = await Location.requestForegroundPermissionsAsync();
      if (permStatus !== Location.PermissionStatus.GRANTED) {
        const msg = 'Permissão de localização negada. Ative nas definições para ver a sua posição.';
        setStatus('denied');
        setErroMensagem(msg);
        onErro?.(msg);
        return;
      }

      const atual = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setCoords([atual.coords.longitude, atual.coords.latitude]);
      setStatus('granted');
    } catch {
      const msg = 'Não foi possível obter a sua localização atual.';
      setStatus('error');
      setErroMensagem(msg);
      onErro?.(msg);
    }
  }, [ativo, onErro]);

  useEffect(() => {
    if (!ativo) return undefined;

    let subscription: Location.LocationSubscription | null = null;
    let montado = true;

    const iniciar = async () => {
      await obterLocalizacao();

      try {
        const perm = await Location.getForegroundPermissionsAsync();
        if (perm.status !== Location.PermissionStatus.GRANTED || !montado) return;

        subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            distanceInterval: 5,
          },
          (loc) => {
            if (montado) {
              setCoords([loc.coords.longitude, loc.coords.latitude]);
            }
          },
        );
      } catch {
        // Ignora erro secundário do watch caso o GPS seja desligado entretanto
      }
    };

    void iniciar();

    return () => {
      montado = false;
      subscription?.remove();
    };
  }, [ativo, obterLocalizacao]);

  return {
    coords,
    status,
    erroMensagem,
    recarregarLocalizacao: obterLocalizacao,
  };
}
