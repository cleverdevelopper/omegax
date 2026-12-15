import React, { forwardRef } from 'react';

// Para migrar para build nativo (@maplibre/maplibre-react-native),
// basta criar MapaNativo.tsx com as mesmas props e trocar a importação abaixo.
import { MapaWebView } from '@/components/mapa/MapaWebView';
import type { MapaProps, MapaRef } from '@/types/mapa';

export type { Coord, MapaProps, MapaRef, Veiculo } from '@/types/mapa';

export const Mapa = forwardRef<MapaRef, MapaProps>(function Mapa(props, ref) {
  return <MapaWebView ref={ref} {...props} />;
});
