'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

import Reveal from '@/components/shared/Reveal';
import { cn } from '@/lib/cn';

interface Ruta {
  id: number;
  titulo: string;
  duracion: string;
  paradas: string[];
  descripcion: string;
  imagen: string;
  actividades: Array<{ time: string; title: string; info?: string }>;
}

const rutasData: Ruta[] = [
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

const FAVORITES_KEY = 'tlaxgo_favorites';

function FavoriteButton({ ruta }: { ruta: Ruta }) {
  const [isFavorite, setIsFavorite] = useState(false);
  const favId = `ruta:${ruta.id}`;

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
      setIsFavorite(saved.some((f: { id: string }) => f.id === favId));
    } catch {
      setIsFavorite(false);
    }
  }, [favId]);

  const toggle = () => {
    const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
    const updated = isFavorite
      ? saved.filter((f: { id: string }) => f.id !== favId)
      : [...saved, { id: favId, type: 'ruta', titulo: ruta.titulo, imagen: ruta.imagen }];
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    setIsFavorite(!isFavorite);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={isFavorite}
      aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
      className={cn(
        'inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] transition-colors duration-200 cursor-pointer',
        isFavorite ? 'text-rose-300' : 'text-slate-500 hover:text-slate-200'
      )}
    >
      <motion.span animate={{ scale: isFavorite ? [1, 1.25, 1] : 1 }} transition={{ duration: 0.3 }}>
        <Heart className={cn('h-4 w-4', isFavorite && 'fill-current')} strokeWidth={1.75} />
      </motion.span>
      {isFavorite ? 'Guardada' : 'Guardar'}
    </button>
  );
}

export default function Rutas() {
  return (
    <section id="rutas" className="scroll-mt-20 border-t border-white/[0.06]">
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
        <Reveal className="max-w-xl">
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.18em] text-slate-500">Rutas sugeridas</p>
          <h2 className="font-display text-4xl leading-tight text-slate-50 sm:text-5xl">
            Recorridos pensados para aprovechar cada día.
          </h2>
        </Reveal>

        <div className="mt-16 divide-y divide-white/[0.06] border-y border-white/[0.06]">
          {rutasData.map((ruta, index) => (
            <Reveal key={ruta.id} delay={index * 0.04}>
              <article className="grid gap-8 py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-900">
                  <Image
                    src={ruta.imagen}
                    alt={ruta.titulo}
                    fill
                    sizes="(min-width: 768px) 40vw, 100vw"
                    className="object-cover"
                  />
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-[13px] text-slate-500">{ruta.duracion}</p>
                    <FavoriteButton ruta={ruta} />
                  </div>
                  <h3 className="mt-2 text-2xl font-medium tracking-tight text-slate-50">{ruta.titulo}</h3>
                  <p className="mt-2 text-sm text-sky-300/90">{ruta.paradas.join(' · ')}</p>
                  <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-slate-400">{ruta.descripcion}</p>

                  <ol className="mt-8 space-y-4 border-l border-white/[0.08] pl-6">
                    {ruta.actividades.map((act) => (
                      <li key={act.time} className="relative">
                        <span className="absolute -left-[27px] top-1.5 h-[7px] w-[7px] rounded-full bg-slate-950 ring-1 ring-sky-400/70" />
                        <div className="flex items-baseline gap-4">
                          <span className="w-12 shrink-0 font-mono text-xs tabular-nums text-slate-500">{act.time}</span>
                          <div>
                            <p className="text-sm text-slate-200">{act.title}</p>
                            {act.info && <p className="mt-0.5 text-[13px] text-slate-500">{act.info}</p>}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
