'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

import Reveal from '@/components/shared/Reveal';
import { cn } from '@/lib/cn';

type CategoriaKey = 'todos' | 'naturaleza' | 'cultura' | 'aventura';

interface Destino {
  id: number;
  nombre: string;
  categoria: Exclude<CategoriaKey, 'todos'>;
  region: string;
  busqueda: string;
  descripcion: string;
  imagen: string;
}

const destinosData: Destino[] = [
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

const categorias: { key: CategoriaKey; label: string }[] = [
  { key: 'todos', label: 'Todos' },
  { key: 'naturaleza', label: 'Naturaleza' },
  { key: 'cultura', label: 'Cultura' },
  { key: 'aventura', label: 'Aventura' },
];

export default function Lugares() {
  const [filtro, setFiltro] = useState<CategoriaKey>('todos');

  const destinos = filtro === 'todos' ? destinosData : destinosData.filter((d) => d.categoria === filtro);

  return (
    <section id="destinos" className="scroll-mt-20 border-t border-white/[0.06]">
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <Reveal className="max-w-xl">
            <p className="mb-4 text-xs font-medium uppercase tracking-[0.18em] text-slate-500">Destinos</p>
            <h2 className="font-display text-4xl leading-tight text-slate-50 sm:text-5xl">
              Lugares que no te puedes perder.
            </h2>
          </Reveal>

          <div role="tablist" aria-label="Filtrar destinos" className="flex gap-1 rounded-full border border-white/[0.07] p-1">
            {categorias.map((cat) => {
              const active = filtro === cat.key;
              return (
                <button
                  key={cat.key}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFiltro(cat.key)}
                  className={cn(
                    'relative rounded-full px-4 py-1.5 text-[13px] transition-colors duration-200 cursor-pointer',
                    active ? 'text-slate-950' : 'text-slate-400 hover:text-slate-100'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="lugares-tab"
                      className="absolute inset-0 rounded-full bg-slate-100"
                      transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                    />
                  )}
                  <span className="relative">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div layout className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {destinos.map((item) => (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link href={`/explore?q=${encodeURIComponent(item.busqueda)}`} className="group block">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-slate-900">
                    <Image
                      src={item.imagen}
                      alt={item.nombre}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-[1200ms] ease-out-soft group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="mt-5 flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-500">{item.region}</p>
                      <h3 className="mt-1 text-lg font-medium text-slate-100">{item.nombre}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-500">{item.descripcion}</p>
                    </div>
                    <ArrowUpRight
                      className="mt-5 h-4 w-4 shrink-0 text-slate-600 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sky-300"
                      strokeWidth={1.75}
                    />
                  </div>
                </Link>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
