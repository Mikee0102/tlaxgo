import type { ItineraryDifficulty } from '@/types/itinerary';

/** Opciones que el admin elige al crear un itinerario oficial. */

export const ITINERARY_TAGS = [
  'Familiar',
  'Pulque y haciendas',
  'Religioso',
  'Arqueología',
  'Naturaleza',
  'Gastronomía',
  'Artesanías',
  'Pueblo Mágico',
] as const;

export const DIFFICULTY_LABELS: Record<ItineraryDifficulty, string> = {
  facil: 'Fácil',
  moderada: 'Moderada',
  exigente: 'Exigente',
};

/** Fotos de /public que sirven como portada (también funcionan sin conexión). */
export const COVER_OPTIONS: { src: string; label: string }[] = [
  { src: '/hero.jpg', label: 'Tlaxcala' },
  { src: '/huamantla.jpg', label: 'Huamantla' },
  { src: '/tlaxco.jpg', label: 'Tlaxco' },
  { src: '/malinche.jpg', label: 'La Malinche' },
  { src: '/cacaxtla.jpg', label: 'Cacaxtla' },
  { src: '/ixtenco.jpg', label: 'Ixtenco' },
  { src: '/luciernagas.jpg', label: 'Luciérnagas' },
  { src: '/Tlaxcala.jpg', label: 'Centro' },
];
