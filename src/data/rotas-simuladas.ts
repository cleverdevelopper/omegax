import type { Coord } from '@/types/mapa';

export interface RotaBase {
  id: string;
  nome: string;
  waypoints: Coord[]; // [longitude, latitude] por ordem ao longo da EN1
}

export interface FonteDeRotas {
  obterRotas(): Promise<RotaBase[]>;
}

/**
 * Rotas simuladas ao longo da EN1 (Avenida de Moçambique) e ligações principais.
 * Cada rota possui 6 a 12 waypoints posicionados sobre a faixa de rodagem.
 */
export const ROTAS_SIMULADAS: RotaBase[] = [
  {
    id: 'en1-choupal-marracuene',
    nome: 'Choupal → Marracuene (EN1)',
    waypoints: [
      [32.55906, -25.92524], // Choupal
      [32.56552, -25.90472], // Benfica
      [32.56548, -25.87351], // Missão Roque
      [32.5684, -25.8516], // Zimpeto
      [32.57449, -25.80276], // Púngoè / Kumbeza
      [32.59885, -25.78343], // Michafutene
      [32.62803, -25.76559], // Ricatla
      [32.65893, -25.74738], // Entrada Marracuene
      [32.67519, -25.7365], // Terminal Marracuene
    ],
  },
  {
    id: 'en1-junta-zimpeto',
    nome: 'Junta → Terminal do Zimpeto (EN1)',
    waypoints: [
      [32.5522, -25.9348], // Praça da OMM / Junta
      [32.55906, -25.92524], // Choupal
      [32.56524, -25.91779], // Jardim / Luís Cabral
      [32.56552, -25.90472], // Benfica
      [32.5637, -25.89327], // George Dimitrov
      [32.56548, -25.87351], // Missão Roque
      [32.5684, -25.8516], // Terminal do Zimpeto
    ],
  },
];

export class FonteDeRotasSimuladas implements FonteDeRotas {
  async obterRotas(): Promise<RotaBase[]> {
    return ROTAS_SIMULADAS;
  }
}
