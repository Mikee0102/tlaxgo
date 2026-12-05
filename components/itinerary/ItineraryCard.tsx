'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { ChevronDown, Heart, Lightbulb, MapPin, Pencil, Trash2 } from 'lucide-react';

import { Activity, DayItinerary, Itinerary } from '@/types/itinerary';
import { buttonClasses } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { DIFFICULTY_LABELS } from '@/data/itinerarios';

interface Props {
  itinerary: Itinerary;
  isAdmin?: boolean;
  onToggleFavorite: (id: string, currentStatus: boolean) => void;
  onEdit?: (itinerary: Itinerary) => void;
  onDelete?: (id: string) => void;
}

function formatDate(value?: string) {
  if (!value) return '';
  const date = new Date(`${value}T12:00:00`);
  if (isNaN(date.getTime())) return value;
  return date.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
}

export default function ItineraryCard({ itinerary, isAdmin, onToggleFavorite, onEdit, onDelete }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const days: DayItinerary[] = itinerary.days || itinerary.itinerary_days || [];
  const stops = days.reduce((total, day) => total + (day.activities || day.items || []).length, 0);
  const dateRange =
    itinerary.start_date && itinerary.end_date && itinerary.end_date !== itinerary.start_date
      ? `${formatDate(itinerary.start_date)} – ${formatDate(itinerary.end_date)}`
      : formatDate(itinerary.start_date);

  const meta = [
    days.length > 0 ? `${days.length} día${days.length === 1 ? '' : 's'}` : null,
    stops > 0 ? `${stops} parada${stops === 1 ? '' : 's'}` : null,
    dateRange || null,
  ].filter(Boolean);

  const details = [
    itinerary.difficulty ? DIFFICULTY_LABELS[itinerary.difficulty] : null,
    itinerary.budget_mxn ? `~$${itinerary.budget_mxn.toLocaleString('es-MX')} por persona` : null,
    itinerary.municipalities?.length ? itinerary.municipalities.join(', ') : null,
  ].filter(Boolean);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.07] p-6 transition-colors duration-300 hover:border-white/[0.12]">
      {itinerary.cover_image && (
        <div className="relative -mx-6 -mt-6 mb-5 aspect-[16/7] overflow-hidden bg-white/[0.02]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={itinerary.cover_image}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
        </div>
      )}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[13px] text-slate-500">{meta.join(' · ')}</p>
          <h3 className="mt-1.5 text-lg font-medium leading-snug tracking-tight text-slate-50">{itinerary.title}</h3>
        </div>

        <button
          type="button"
          onClick={() => itinerary.id && onToggleFavorite(itinerary.id, !!itinerary.is_favorite)}
          aria-pressed={!!itinerary.is_favorite}
          aria-label={itinerary.is_favorite ? 'Quitar de guardados' : 'Guardar itinerario'}
          className={cn(
            '-mr-2 -mt-1 shrink-0 rounded-full p-2 transition-colors cursor-pointer',
            itinerary.is_favorite ? 'text-rose-300' : 'text-slate-600 hover:text-slate-200'
          )}
        >
          <motion.span
            key={String(itinerary.is_favorite)}
            initial={{ scale: 0.7 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 600, damping: 18 }}
            className="block"
          >
            <Heart className={cn('h-[18px] w-[18px]', itinerary.is_favorite && 'fill-current')} strokeWidth={1.75} />
          </motion.span>
        </button>
      </div>

      {itinerary.description && (
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-400">{itinerary.description}</p>
      )}

      {details.length > 0 && <p className="mt-3 text-[13px] text-slate-500">{details.join(' · ')}</p>}

      {itinerary.tags && itinerary.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {itinerary.tags.map((tag) => (
            <span key={tag} className="rounded-full px-2.5 py-0.5 text-xs text-slate-400 ring-1 ring-inset ring-white/10">
              {tag}
            </span>
          ))}
        </div>
      )}

      <AnimatePresence initial={false}>
        {expanded && days.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-6 space-y-6 border-t border-white/[0.06] pt-6">
              {days.map((day, idx) => {
                const activities: Activity[] = day.activities || day.items || [];
                return (
                  <section key={day.date || idx}>
                    <h4 className="text-[13px] font-medium text-slate-300">
                      {day.title || `Día ${idx + 1}`}
                      {day.date && <span className="ml-2 font-normal text-slate-600">{formatDate(day.date)}</span>}
                    </h4>
                    <ol className="mt-3 space-y-2.5 border-l border-white/[0.08] pl-5">
                      {activities.map((item, iIdx) => {
                        const time = (item.start_time || item.time || '').slice(0, 5);
                        return (
                          <li key={item.id || iIdx} className="relative flex items-baseline gap-4 text-sm">
                            <span className="absolute -left-[23.5px] top-[7px] h-[6px] w-[6px] rounded-full bg-slate-950 ring-1 ring-sky-400/70" />
                            <span className="w-11 shrink-0 font-mono text-xs tabular-nums text-slate-500">{time || '—'}</span>
                            <span className="min-w-0 flex-1">
                              <span className="text-slate-300">{item.title}</span>
                              {item.place && (
                                <Link
                                  href={`/explore?lat=${item.place.lat}&lon=${item.place.lon}&q=${encodeURIComponent(item.place.name)}`}
                                  className="mt-0.5 flex w-fit items-center gap-1 text-xs text-slate-500 transition-colors hover:text-sky-300"
                                >
                                  <MapPin className="h-3 w-3" />
                                  {item.place.category !== 'municipality' && item.place.municipality
                                    ? item.place.municipality
                                    : 'Ver en el mapa'}
                                </Link>
                              )}
                              {item.notes && (
                                <span className="mt-1 flex gap-1.5 text-xs leading-relaxed text-amber-200/70">
                                  <Lightbulb className="mt-0.5 h-3 w-3 shrink-0" />
                                  {item.notes}
                                </span>
                              )}
                            </span>
                            {item.duration_minutes ? (
                              <span className="shrink-0 text-xs tabular-nums text-slate-600">{item.duration_minutes} min</span>
                            ) : null}
                          </li>
                        );
                      })}
                    </ol>
                  </section>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-auto flex items-center justify-between gap-3 pt-6">
        {days.length > 0 ? (
          <button
            type="button"
            onClick={() => setExpanded((open) => !open)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1.5 text-[13px] text-slate-400 transition-colors hover:text-slate-100 cursor-pointer"
          >
            {expanded ? 'Ocultar recorrido' : 'Ver recorrido'}
            <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-300', expanded && 'rotate-180')} />
          </button>
        ) : (
          <span className="text-[13px] text-slate-600">Sin paradas todavía</span>
        )}

        {isAdmin && (
          <div className="flex items-center gap-1">
            {confirmingDelete ? (
              <>
                <span className="mr-1 text-[13px] text-slate-400">¿Eliminar?</span>
                <button
                  type="button"
                  onClick={() => itinerary.id && onDelete?.(itinerary.id)}
                  className={buttonClasses('danger', 'sm', 'text-red-300')}
                >
                  Sí, eliminar
                </button>
                <button type="button" onClick={() => setConfirmingDelete(false)} className={buttonClasses('ghost', 'sm')}>
                  No
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onEdit?.(itinerary)}
                  aria-label="Editar itinerario"
                  className={buttonClasses('ghost', 'icon', 'h-8 w-8')}
                >
                  <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  aria-label="Eliminar itinerario"
                  className={buttonClasses('danger', 'icon', 'h-8 w-8')}
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
