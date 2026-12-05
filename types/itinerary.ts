// types/itinerary.ts
import type { PlaceCategory } from './place';

/** Lugar del mapa al que apunta una parada (copia ligera para no depender de Overpass). */
export interface ActivityPlace {
  id: string;
  name: string;
  lat: number;
  lon: number;
  category?: PlaceCategory | 'municipality';
  municipality?: string;
}

export interface Activity {
  id?: string;
  title: string;
  description?: string;
  time?: string;
  start_time?: string;
  duration_minutes?: number;
  location?: string;
  /** Consejo del guía para esta parada. */
  notes?: string;
  place?: ActivityPlace;
}

export interface DayItinerary {
  day_number?: number;
  date?: string;
  title?: string;
  activities?: Activity[];
  items?: Activity[];
}

export type ItineraryDifficulty = 'facil' | 'moderada' | 'exigente';

export interface Itinerary {
  id?: string;
  userId?: string;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  is_favorite?: boolean;
  days?: DayItinerary[];
  itinerary_days?: DayItinerary[]; // Opcional por compatibilidad
  /** Foto de portada: ruta en /public o URL. */
  cover_image?: string;
  /** Se calcula al guardar a partir de las paradas ligadas a un lugar. */
  municipalities?: string[];
  difficulty?: ItineraryDifficulty;
  /** Presupuesto aproximado por persona, en pesos. */
  budget_mxn?: number;
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
}
