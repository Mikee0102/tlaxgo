/** Destinos destacados de la portada. `busqueda` es el texto que se abre en el mapa. */

export type CategoriaKey = 'todos' | 'naturaleza' | 'cultura' | 'aventura';

export interface Destino {
  id: number;
  nombre: string;
  categoria: Exclude<CategoriaKey, 'todos'>;
  region: string;
  busqueda: string;
  descripcion: string;
  imagen: string;
}

export const DESTINOS: Destino[] = [
  {
    id: 1,
    nombre: 'Santuario de las Luciérnagas',
    categoria: 'naturaleza',
    region: 'Nanacamilpa',
    busqueda: 'Nanacamilpa',
    descripcion: 'Bosques de coníferas que se iluminan con miles de luciérnagas durante el verano.',
    imagen: '/luciernagas.jpg',
  },
  {
    id: 2,
    nombre: 'Huamantla y su tradición',
    categoria: 'cultura',
    region: 'Huamantla',
    busqueda: 'Huamantla',
    descripcion: 'Pueblo Mágico de alfombras de aserrín y la noche que nadie duerme.',
    imagen: '/huamantla.jpg',
  },
  {
    id: 3,
    nombre: 'Haciendas pulqueras de Tlaxco',
    categoria: 'aventura',
    region: 'Tlaxco',
    busqueda: 'Tlaxco',
    descripcion: 'Arquitectura colonial, pulque artesanal y paisajes boscosos de altura.',
    imagen: '/tlaxco.jpg',
  },
  {
    id: 4,
    nombre: 'Zona arqueológica de Cacaxtla',
    categoria: 'cultura',
    region: 'Nativitas',
    busqueda: 'Natívitas',
    descripcion: 'Murales prehispánicos que conservan sus colores originales.',
    imagen: '/cacaxtla.jpg',
  },
  {
    id: 5,
    nombre: 'La Malinche',
    categoria: 'naturaleza',
    region: 'Centro · Huamantla',
    busqueda: 'Malinche',
    descripcion: 'Parque nacional para senderismo de montaña y campamentos entre bosques.',
    imagen: '/malinche.jpg',
  },
  {
    id: 6,
    nombre: 'Ixtenco y el maíz nativo',
    categoria: 'cultura',
    region: 'Ixtenco',
    busqueda: 'Ixtenco',
    descripcion: 'Último bastión otomí, famoso por sus cuadros hechos con semillas.',
    imagen: '/ixtenco.jpg',
  },
];
