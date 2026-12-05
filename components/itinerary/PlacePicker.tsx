'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';

import type { ActivityPlace } from '@/types/itinerary';
import { getCachedPlaces, loadPlaces, TLAXCALA_MUNICIPALITIES } from '@/services/places.service';
import { CATEGORY_META } from '@/components/explore/categories';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/cn';

interface Props {
  value: string;
  place?: ActivityPlace;
  onChange: (title: string) => void;
  onSelect: (place: ActivityPlace) => void;
  className?: string;
}

const MUNICIPALITY_OPTIONS: ActivityPlace[] = TLAXCALA_MUNICIPALITIES.map((m) => ({
  id: `mun-${m.name}`,
  name: m.name,
  lat: m.lat,
  lon: m.lon,
  category: 'municipality',
  municipality: m.name,
}));

// Los lugares se cargan una sola vez por sesión y se comparten entre todas las paradas.
let placesPromise: Promise<ActivityPlace[]> | null = null;
function getPlaceOptions(): Promise<ActivityPlace[]> {
  if (!placesPromise) {
    placesPromise = (async () => {
      const result = (await getCachedPlaces()) ?? (await loadPlaces());
      return result.places
        .filter((p) => p.name && p.name !== 'Lugar sin nombre' && !isNaN(p.lat) && !isNaN(p.lon))
        .map((p) => ({
          id: String(p.id),
          name: p.name,
          lat: p.lat,
          lon: p.lon,
          category: p.category,
          municipality: p.municipality,
        }));
    })().catch((err) => {
      placesPromise = null;
      console.error('No se pudieron cargar los lugares para el buscador:', err);
      return [];
    });
  }
  return placesPromise;
}

const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

function placeLabel(place: ActivityPlace) {
  if (place.category === 'municipality') return 'Municipio';
  return place.category ? CATEGORY_META[place.category]?.label ?? 'Lugar' : 'Lugar';
}

/** Campo de texto de la parada con sugerencias de lugares del mapa y municipios. */
export default function PlacePicker({ value, place, onChange, onSelect, className }: Props) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [places, setPlaces] = useState<ActivityPlace[]>([]);
  const [highlight, setHighlight] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || places.length > 0) return;
    let active = true;
    void getPlaceOptions().then((list) => active && setPlaces(list));
    return () => {
      active = false;
    };
  }, [open, places.length]);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const suggestions = useMemo(() => {
    const query = normalize(value.trim());
    if (query.length < 2) return [];
    const matches = (option: ActivityPlace) =>
      normalize(option.name).includes(query) || normalize(option.municipality ?? '').includes(query);
    return [...places.filter(matches).slice(0, 6), ...MUNICIPALITY_OPTIONS.filter(matches).slice(0, 3)];
  }, [value, places]);

  const choose = (option: ActivityPlace) => {
    onSelect(option);
    setOpen(false);
  };

  const showList = open && suggestions.length > 0;

  return (
    <div ref={wrapperRef} className={cn('relative', className)}>
      <MapPin
        className={cn(
          'pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2',
          place ? 'text-sky-400' : 'text-slate-600'
        )}
      />
      <Input
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setHighlight(0);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (!showList) return;
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlight((h) => (h + 1) % suggestions.length);
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlight((h) => (h - 1 + suggestions.length) % suggestions.length);
          } else if (e.key === 'Enter') {
            e.preventDefault();
            choose(suggestions[highlight]);
          } else if (e.key === 'Escape') {
            setOpen(false);
          }
        }}
        placeholder="Busca un lugar o escribe la actividad"
        aria-label="Parada o actividad"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        className="h-10 pl-8"
      />
      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-30 mt-1.5 max-h-72 overflow-y-auto rounded-xl border border-white/10 bg-slate-900/95 p-1 shadow-2xl shadow-black/40 backdrop-blur-xl"
        >
          {suggestions.map((option, idx) => (
            <li key={option.id} role="option" aria-selected={idx === highlight}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(option)}
                onMouseEnter={() => setHighlight(idx)}
                className={cn(
                  'flex w-full cursor-pointer items-baseline justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm',
                  idx === highlight ? 'bg-white/[0.06] text-slate-50' : 'text-slate-300'
                )}
              >
                <span className="min-w-0 truncate">{option.name}</span>
                <span className="shrink-0 text-xs text-slate-500">
                  {placeLabel(option)}
                  {option.category !== 'municipality' && option.municipality ? ` · ${option.municipality}` : ''}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
