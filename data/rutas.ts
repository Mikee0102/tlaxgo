/** Rutas sugeridas de la portada (las oficiales viven en Firestore, en /itinerary). */

export interface Ruta {
  id: number;
  titulo: string;
  duracion: string;
  paradas: string[];
  descripcion: string;
  imagen: string;
  actividades: Array<{ time: string; title: string; info?: string }>;
}

export const RUTAS: Ruta[] = [
  {
    id: 1,
    titulo: 'Ruta del pulque y las haciendas',
    duracion: '2 días · 1 noche',
    paradas: ['Tlaxco', 'Nanacamilpa', 'Calpulalpan'],
    descripcion:
      'La historia pulquera del estado: cascos de haciendas centenarias, cocina local y el proceso artesanal del tlachique.',
    imagen: '/tlaxco.jpg',
    actividades: [
      { time: '09:00', title: 'Hacienda El Molino', info: 'Recorrido guiado y degustación.' },
      { time: '12:30', title: 'Comida regional', info: 'Platillos tradicionales con pulque.' },
      { time: '16:00', title: 'Taller de tlachique', info: 'Demostración del proceso artesanal.' },
    ],
  },
  {
    id: 2,
    titulo: 'Ruta de la fe y el arte tlaxcalteca',
    duracion: '1 día',
    paradas: ['Ocotlán', 'Tlaxcala Centro', 'Tepeyanco'],
    descripcion:
      'Barroco novohispano, santuarios con historia, retablos dorados y los mercados artesanales del centro.',
    imagen: '/huamantla.jpg',
    actividades: [
      { time: '10:00', title: 'Basílica de Ocotlán', info: 'Obras barrocas y retablos.' },
      { time: '12:00', title: 'Museo local', info: 'Arte y tradiciones de la región.' },
      { time: '15:00', title: 'Mercado artesanal', info: 'Artesanías y textiles.' },
    ],
  },
  {
    id: 3,
    titulo: 'Ruta de los volcanes',
    duracion: '3 días · 2 noches',
    paradas: ['La Malinche', 'Huamantla', 'Ixtenco'],
    descripcion:
      'Bosques de alta montaña, campamentos bajo las estrellas y ascensos guiados por las faldas de la Malinche.',
    imagen: '/malinche.jpg',
    actividades: [
      { time: '07:00', title: 'Ascenso guiado', info: 'Senderismo con guía local.' },
      { time: '13:00', title: 'Comida en el mirador', info: 'Vistas panorámicas del valle.' },
      { time: '20:00', title: 'Campamento', info: 'Noche bajo las estrellas.' },
    ],
  },
];
