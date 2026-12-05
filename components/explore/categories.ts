import {
  BedDouble,
  Church,
  Heart,
  Landmark,
  LayoutGrid,
  Mountain,
  Trees,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';
import { PlaceCategory } from '@/types/place';

export type FilterId = PlaceCategory | 'all' | 'favorites';

export const CATEGORY_META: Record<PlaceCategory, { label: string; icon: LucideIcon }> = {
  museum: { label: 'Museo', icon: Landmark },
  church: { label: 'Templo', icon: Church },
  park: { label: 'Parque', icon: Trees },
  viewpoint: { label: 'Mirador', icon: Mountain },
  restaurant: { label: 'Comida', icon: UtensilsCrossed },
  hotel: { label: 'Hospedaje', icon: BedDouble },
  other: { label: 'Atractivo', icon: LayoutGrid },
};

export const FILTER_OPTIONS: { id: FilterId; label: string; icon: LucideIcon }[] = [
  { id: 'all', label: 'Todo', icon: LayoutGrid },
  { id: 'favorites', label: 'Guardados', icon: Heart },
  { id: 'museum', label: 'Museos', icon: Landmark },
  { id: 'church', label: 'Templos', icon: Church },
  { id: 'park', label: 'Parques', icon: Trees },
  { id: 'viewpoint', label: 'Miradores', icon: Mountain },
  { id: 'restaurant', label: 'Comida', icon: UtensilsCrossed },
  { id: 'hotel', label: 'Hospedaje', icon: BedDouble },
];
