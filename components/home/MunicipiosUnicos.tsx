'use client';
import { useMemo, useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowUpRight, Search } from 'lucide-react';

import Reveal from '@/components/shared/Reveal';
import { cn } from '@/lib/cn';
import {
  ESTACIONES as estaciones,
  MUNICIPIOS as los60Municipios,
  normalizar,
  obtenerEstacion,
  obtenerImagenMunicipio,
  type Estacion,
} from '@/data/municipios';

export default function MunicipiosUnicos() {
  const [busqueda, setBusqueda] = useState('');
  const [estacionSeleccionada, setEstacionSeleccionada] = useState<Estacion>('todas');

  const filtrados = useMemo(() => {
    const q = normalizar(busqueda.trim());
    return los60Municipios.filter((m) => {
      const coincideBusqueda =
        q === '' ||
        [m.municipio, m.lugarUnico, m.descripcion, m.mejorEpoca, m.feriaFecha].some((campo) =>
          normalizar(campo).includes(q)
        );
      const coincideEstacion =
        estacionSeleccionada === 'todas' || obtenerEstacion(m.mejorEpoca) === estacionSeleccionada;
      return coincideBusqueda && coincideEstacion;
    });
  }, [busqueda, estacionSeleccionada]);

  return (
    <section id="municipios" className="scroll-mt-20 border-t border-white/[0.06]">
      <div className="mx-auto max-w-6xl px-5 pt-24 sm:px-8 sm:pt-32">
        <Reveal className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="mb-4 text-xs font-medium uppercase tracking-[0.18em] text-slate-500">Los 60 municipios</p>
            <h2 className="font-display text-4xl leading-tight text-slate-50 sm:text-5xl">
              Cada municipio tiene su temporada.
            </h2>
          </div>

          <label className="relative block w-full lg:max-w-xs">
            <span className="sr-only">Buscar municipio</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" strokeWidth={1.75} />
            <input
              type="search"
              placeholder="Buscar municipio, lugar o feria"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="h-11 w-full rounded-full border border-white/10 bg-white/[0.02] pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 transition-colors hover:border-white/15 focus:border-sky-400/60 focus:outline-none"
            />
          </label>
        </Reveal>

        <div className="mt-10 flex items-center justify-between gap-6">
          <div role="tablist" aria-label="Filtrar por temporada" className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1">
            {estaciones.map((estacion) => {
              const activo = estacionSeleccionada === estacion.id;
              return (
                <button
                  key={estacion.id}
                  type="button"
                  role="tab"
                  aria-selected={activo}
                  onClick={() => setEstacionSeleccionada(estacion.id)}
                  className={cn(
                    'relative shrink-0 rounded-full px-4 py-1.5 text-[13px] transition-colors duration-200 cursor-pointer',
                    activo ? 'text-slate-950' : 'text-slate-400 hover:text-slate-100'
                  )}
                >
                  {activo && (
                    <motion.span
                      layoutId="estacion-tab"
                      className="absolute inset-0 rounded-full bg-slate-100"
                      transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                    />
                  )}
                  <span className="relative">{estacion.label}</span>
                </button>
              );
            })}
          </div>
          <p className="hidden shrink-0 text-[13px] tabular-nums text-slate-500 sm:block">
            {filtrados.length} de {los60Municipios.length}
          </p>
        </div>
      </div>

      {filtrados.length > 0 ? (
        <div className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pb-24 sm:scroll-px-8 sm:px-8 sm:pb-32 lg:px-[max(2rem,calc((100vw-72rem)/2+2rem))]">
          {filtrados.map((item) => {
            const imageSrc = obtenerImagenMunicipio(item.municipio, item.imagen);
            return (
              <article key={item.id} className="group w-[272px] shrink-0 snap-start">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-slate-900">
                  <Image
                    src={imageSrc}
                    alt={item.municipio}
                    fill
                    sizes="272px"
                    className="object-cover transition-transform duration-[1200ms] ease-out-soft group-hover:scale-[1.04]"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>

                <div className="mt-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-[15px] font-medium leading-snug text-slate-100">{item.municipio}</h3>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${item.municipio}, Tlaxcala`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Ver ${item.municipio} en el mapa`}
                      className="-mr-1 rounded-full p-1 text-slate-600 transition-colors hover:text-sky-300"
                    >
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                    </a>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-400">{item.lugarUnico}</p>
                  <dl className="mt-4 space-y-1 border-t border-white/[0.06] pt-3 text-[13px]">
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-600">Feria</dt>
                      <dd className="text-right text-slate-300">{item.feriaFecha}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-600">Mejor época</dt>
                      <dd className="text-right text-slate-300">{item.mejorEpoca}</dd>
                    </div>
                  </dl>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mx-auto max-w-6xl px-5 pb-24 pt-8 sm:px-8 sm:pb-32">
          <p className="rounded-2xl border border-dashed border-white/10 py-14 text-center text-sm text-slate-500">
            Ningún municipio coincide con esa búsqueda o temporada.
          </p>
        </div>
      )}
    </section>
  );
}
