export type Coord = [number, number]; // [longitude, latitude]

export type Veiculo = {
  id: string;
  coord: Coord;
  bearing?: number;
};

export type MapaProps = {
  centroInicial?: Coord; // por omissão Maputo [32.5892, -25.9692]
  zoomInicial?: number; // por omissão 13
  veiculos?: Veiculo[];
  rota?: Coord[]; // linha a desenhar
  corRota?: string; // por omissão "#1a73e8"
  mostrarUtilizador?: boolean; // por omissão true
  onPronto?: () => void;
  onErro?: (mensagem: string) => void;
};

export type MapaRef = {
  centrarEm: (coord: Coord, zoom?: number) => void;
  ajustarARota: (padding?: number) => void;
};
