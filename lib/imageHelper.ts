import { PlaceCategory } from '../types/place';

// Fotos de respaldo por categoría: son fotos de Tlaxcala guardadas en /public, así que
// también se ven sin conexión (antes eran fotos genéricas de Unsplash, como una playa para "parque").
const CATEGORY_FALLBACKS: Record<PlaceCategory | 'default', string[]> = {
  museum: ['/cacaxtla.jpg', '/Tlaxcala.jpg'],
  church: ['/Tlaxcala.jpg', '/huamantla.jpg'],
  park: ['/malinche.jpg', '/luciernagas.jpg'],
  viewpoint: ['/malinche.jpg', '/hero.jpg'],
  restaurant: ['/tlaxco.jpg', '/huamantla.jpg'],
  hotel: ['/tlaxco.jpg', '/hero.jpg'],
  other: ['/hero.jpg', '/ixtenco.jpg'],
  default: ['/hero.jpg'],
};

interface PlaceForImage {
  id: string;
  category: PlaceCategory;
  image?: string;
  wikipedia?: string;
}

/**
 * Devuelve un arreglo de URLs de imagen específicas para cada lugar.
 */
export function getPlaceImages(place: PlaceForImage): string[] {
  // 1. Imagen directa si el nodo de OpenStreetMap incluye la etiqueta 'image' o 'wikimedia_commons'
  if (place.image) {
    return [place.image];
  }

  // 2. Imagen desde Wikipedia si el lugar tiene la etiqueta 'wikipedia'
  if (place.wikipedia) {
    const wikiTitle = place.wikipedia.split(':')[1] || place.wikipedia;
    const wikiImageUrl = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(wikiTitle)}.jpg`;
    return [wikiImageUrl];
  }

  // 3. Foto local de la categoría (el ID decide cuál, para variar entre lugares cercanos)
  const fallbacks = CATEGORY_FALLBACKS[place.category] || CATEGORY_FALLBACKS.default;
  const hash = place.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const primaryFallback = fallbacks[hash % fallbacks.length];

  return [primaryFallback];
}