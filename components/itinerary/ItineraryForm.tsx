'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowDownUp,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Lightbulb,
  MapPin,
  Plus,
  Trash2,
  X,
} from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { offlineQueueService } from '@/services/offlineQueue.service';
import { Activity, ActivityPlace, DayItinerary, Itinerary, ItineraryDifficulty } from '@/types/itinerary';
import { COVER_OPTIONS, DIFFICULTY_LABELS, ITINERARY_TAGS } from '@/data/itinerarios';
import Button from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Loader';
import PlacePicker from '@/components/itinerary/PlacePicker';
import { cn } from '@/lib/cn';

interface Props {
  initialData?: Itinerary | null;
  onSuccess: (result: 'synced' | 'queued') => void;
  onCancel: () => void;
}

interface DraftItem {
  key: string;
  title: string;
  start_time: string;
  duration_minutes: number;
  notes: string;
  place?: ActivityPlace;
}

interface DraftDay {
  key: string;
  date: string;
  title: string;
  items: DraftItem[];
}

const DEFAULT_SUBTITLE = 'Explorando Tlaxcala';

let keySeed = 0;
const newKey = () => `k${Date.now().toString(36)}${(keySeed++).toString(36)}`;

const emptyItem = (start_time: string, duration_minutes = 60): DraftItem => ({
  key: newKey(),
  title: '',
  start_time,
  duration_minutes,
  notes: '',
});

// Fechas en formato YYYY-MM-DD, calculadas en UTC para evitar saltos por zona horaria.
function addDays(isoDate: string, amount: number) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

const toMinutes = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

const fromMinutes = (total: number) => {
  const clamped = Math.min(Math.max(total, 0), 23 * 60 + 45);
  return `${String(Math.floor(clamped / 60)).padStart(2, '0')}:${String(clamped % 60).padStart(2, '0')}`;
};

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

/** Índices de paradas que empiezan antes de que termine la anterior. */
function overlappingItems(items: DraftItem[]): Set<number> {
  const result = new Set<number>();
  for (let i = 1; i < items.length; i++) {
    const prev = items[i - 1];
    if (!prev.start_time || !items[i].start_time) continue;
    if (toMinutes(items[i].start_time) < toMinutes(prev.start_time) + (prev.duration_minutes || 0)) result.add(i);
  }
  return result;
}

function draftFromItinerary(itinerary?: Itinerary | null): DraftDay[] {
  const days: DayItinerary[] = itinerary?.days || itinerary?.itinerary_days || [];
  const start = itinerary?.start_date;
  return days.map((day, idx) => ({
    key: newKey(),
    date: day.date || (start ? addDays(start, idx) : ''),
    title: day.title || `Día ${idx + 1} - ${DEFAULT_SUBTITLE}`,
    items: (day.activities || day.items || []).map((item) => ({
      key: newKey(),
      title: item.title || '',
      start_time: item.start_time || item.time || '09:00',
      duration_minutes: item.duration_minutes || 60,
      notes: item.notes || '',
      place: item.place,
    })),
  }));
}

/** Firestore no acepta `undefined`: se quitan las llaves vacías antes de guardar. */
function compact<T extends object>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined && v !== '')) as T;
}

export default function ItineraryForm({ initialData, onSuccess, onCancel }: Props) {
  const { user } = useAuth();
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [startDate, setStartDate] = useState(initialData?.start_date || '');
  const [coverImage, setCoverImage] = useState(initialData?.cover_image || '');
  const [difficulty, setDifficulty] = useState<ItineraryDifficulty | ''>(initialData?.difficulty || '');
  const [budget, setBudget] = useState(initialData?.budget_mxn ? String(initialData.budget_mxn) : '');
  const [tags, setTags] = useState<string[]>(initialData?.tags || []);
  const [days, setDays] = useState<DraftDay[]>(() => draftFromItinerary(initialData));
  const [openNotes, setOpenNotes] = useState<Set<string>>(
    () => new Set(days.flatMap((day) => day.items.filter((item) => item.notes).map((item) => item.key)))
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const endDate = days.length > 0 ? days[days.length - 1].date : startDate;
  const municipalities = Array.from(
    new Set(days.flatMap((day) => day.items.map((item) => item.place?.municipality).filter(Boolean) as string[]))
  );

  // Reasigna fecha y número de día a partir de la fecha de inicio.
  const renumber = (list: DraftDay[], start: string) =>
    list.map((day, idx) => {
      const subtitle = day.title.includes(' - ') ? day.title.split(' - ').slice(1).join(' - ') : DEFAULT_SUBTITLE;
      return { ...day, date: start ? addDays(start, idx) : day.date, title: `Día ${idx + 1} - ${subtitle}` };
    });

  const updateDay = (dayIndex: number, patch: Partial<DraftDay>) =>
    setDays((prev) => prev.map((day, idx) => (idx === dayIndex ? { ...day, ...patch } : day)));

  const updateItems = (dayIndex: number, change: (items: DraftItem[]) => DraftItem[]) =>
    setDays((prev) => prev.map((day, idx) => (idx === dayIndex ? { ...day, items: change(day.items) } : day)));

  const updateItem = (dayIndex: number, itemIndex: number, patch: Partial<DraftItem>) =>
    updateItems(dayIndex, (items) => items.map((item, i) => (i === itemIndex ? { ...item, ...patch } : item)));

  const handleStartDateChange = (value: string) => {
    setStartDate(value);
    if (value) setDays((prev) => renumber(prev, value));
  };

  const requireStartDate = () => {
    if (!startDate) {
      setError('Elige primero la fecha de inicio.');
      return false;
    }
    setError(null);
    return true;
  };

  const handleAddDay = () => {
    if (!requireStartDate()) return;
    setDays((prev) =>
      renumber(
        [...prev, { key: newKey(), date: '', title: `Día ${prev.length + 1} - ${DEFAULT_SUBTITLE}`, items: [emptyItem('09:00', 90)] }],
        startDate
      )
    );
  };

  const handleDuplicateDay = (dayIndex: number) => {
    if (!requireStartDate()) return;
    setDays((prev) => {
      const source = prev[dayIndex];
      const copy: DraftDay = { ...source, key: newKey(), items: source.items.map((item) => ({ ...item, key: newKey() })) };
      const next = [...prev];
      next.splice(dayIndex + 1, 0, copy);
      return renumber(next, startDate);
    });
  };

  const handleMoveDay = (dayIndex: number, direction: -1 | 1) =>
    setDays((prev) => renumber(move(prev, dayIndex, dayIndex + direction), startDate));

  const handleRemoveDay = (dayIndex: number) =>
    setDays((prev) => renumber(prev.filter((_, idx) => idx !== dayIndex), startDate));

  // La nueva parada empieza cuando termina la anterior.
  const addItem = (dayIndex: number) =>
    updateItems(dayIndex, (items) => {
      const last = items[items.length - 1];
      const start = last ? fromMinutes(toMinutes(last.start_time) + (last.duration_minutes || 0)) : '09:00';
      return [...items, emptyItem(start)];
    });

  const removeItem = (dayIndex: number, itemIndex: number) =>
    updateItems(dayIndex, (items) => items.filter((_, i) => i !== itemIndex));

  const moveItem = (dayIndex: number, itemIndex: number, direction: -1 | 1) =>
    updateItems(dayIndex, (items) => move(items, itemIndex, itemIndex + direction));

  const sortByTime = (dayIndex: number) =>
    updateItems(dayIndex, (items) => [...items].sort((a, b) => toMinutes(a.start_time) - toMinutes(b.start_time)));

  const toggleNotes = (key: string) =>
    setOpenNotes((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const toggleTag = (tag: string) =>
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user?.uid) return;
    if (days.length === 0) {
      setError('Agrega al menos un día al itinerario.');
      return;
    }

    const itinerary = {
      title: title.trim(),
      description: description.trim(),
      start_date: startDate,
      end_date: endDate || startDate,
      cover_image: coverImage.trim(),
      difficulty: difficulty || '',
      budget_mxn: budget ? Number(budget) : 0,
      tags,
      municipalities,
      days: days.map((day, idx) => ({
        day_number: idx + 1,
        date: day.date,
        title: day.title,
        activities: day.items
          .filter((item) => item.title.trim())
          .map((item) =>
            compact<Activity>({
              title: item.title.trim(),
              time: item.start_time,
              duration_minutes: item.duration_minutes,
              notes: item.notes.trim(),
              place: item.place ? compact(item.place) : undefined,
            })
          ),
      })),
    } as Omit<Itinerary, 'id' | 'createdAt' | 'userId' | 'is_favorite'>;

    try {
      setSaving(true);
      setError(null);
      // Sin red, la cola lo guarda y lo publica al reconectar (misma colección `itineraries`).
      const result = initialData?.id
        ? await offlineQueueService.runOrEnqueue({
            type: 'UPDATE_ITINERARY',
            userId: user.uid,
            payload: { itineraryId: initialData.id, itinerary },
          })
        : await offlineQueueService.runOrEnqueue({
            type: 'CREATE_ITINERARY',
            userId: user.uid,
            payload: { itinerary },
          });
      onSuccess(result);
    } catch (err) {
      setError(`No se pudo guardar: ${(err as Error).message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
      <div className="flex items-start justify-between gap-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-500">
            {initialData ? 'Editar itinerario' : 'Nuevo itinerario'}
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-50">{title || 'Sin título'}</h2>
        </div>
        <Button variant="ghost" size="icon" onClick={onCancel} aria-label="Cancelar">
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <Field label="Título" htmlFor="it-title" className="sm:col-span-2">
          <Input
            id="it-title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ruta del maguey y las haciendas"
          />
        </Field>
        <Field label="Descripción" htmlFor="it-desc" className="sm:col-span-2">
          <Textarea
            id="it-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Qué se vive en esta ruta y a quién se la recomiendas."
          />
        </Field>
        <Field label="Fecha de inicio" htmlFor="it-start">
          <Input id="it-start" type="date" required value={startDate} onChange={(e) => handleStartDateChange(e.target.value)} />
        </Field>
        <Field label="Fecha de fin" htmlFor="it-end" hint="Se calcula con el número de días.">
          <Input id="it-end" type="date" disabled value={endDate || ''} />
        </Field>
      </div>

      {/* Portada y datos para el turista */}
      <div className="mt-14">
        <h3 className="text-sm font-medium text-slate-300">Portada y detalles</h3>
        <div className="mt-4 grid gap-6 sm:grid-cols-[220px_1fr]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02]">
            {coverImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={coverImage} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="absolute inset-0 grid place-items-center text-xs text-slate-600">Sin portada</span>
            )}
          </div>
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {COVER_OPTIONS.map((option) => (
                <button
                  key={option.src}
                  type="button"
                  onClick={() => setCoverImage(option.src)}
                  aria-pressed={coverImage === option.src}
                  className={cn(
                    'h-12 w-16 cursor-pointer overflow-hidden rounded-lg ring-1 transition',
                    coverImage === option.src ? 'ring-2 ring-sky-400' : 'ring-white/10 opacity-70 hover:opacity-100'
                  )}
                  title={option.label}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={option.src} alt={option.label} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
            <Input
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="…o pega la URL de una foto"
              aria-label="URL de la portada"
              className="h-10"
            />
          </div>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <Field label="Dificultad" htmlFor="it-difficulty">
            <div id="it-difficulty" className="flex gap-2">
              {(Object.keys(DIFFICULTY_LABELS) as ItineraryDifficulty[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDifficulty((current) => (current === level ? '' : level))}
                  aria-pressed={difficulty === level}
                  className={cn(
                    'h-10 flex-1 cursor-pointer rounded-xl border text-[13px] transition-colors',
                    difficulty === level
                      ? 'border-sky-400/60 bg-sky-400/10 text-sky-200'
                      : 'border-white/10 text-slate-400 hover:border-white/20 hover:text-slate-200'
                  )}
                >
                  {DIFFICULTY_LABELS[level]}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Presupuesto aproximado" htmlFor="it-budget" hint="Por persona, sin hospedaje.">
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-500">$</span>
              <Input
                id="it-budget"
                type="number"
                min={0}
                step={50}
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="800"
                className="pl-7 pr-14"
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-500">MXN</span>
            </div>
          </Field>
          <Field label="Etiquetas" className="sm:col-span-2">
            <div className="flex flex-wrap gap-2">
              {ITINERARY_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  aria-pressed={tags.includes(tag)}
                  className={cn(
                    'cursor-pointer rounded-full px-3 py-1 text-[13px] ring-1 ring-inset transition-colors',
                    tags.includes(tag)
                      ? 'bg-sky-400/10 text-sky-200 ring-sky-400/40'
                      : 'text-slate-400 ring-white/10 hover:text-slate-200 hover:ring-white/20'
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>
          </Field>
          {municipalities.length > 0 && (
            <p className="text-[13px] text-slate-500 sm:col-span-2">
              <MapPin className="mr-1.5 inline h-3.5 w-3.5 text-slate-600" />
              Recorre: {municipalities.join(', ')}
            </p>
          )}
        </div>
      </div>

      <div className="mt-14">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-slate-300">
            Recorrido <span className="text-slate-600">· {days.length} día{days.length === 1 ? '' : 's'}</span>
          </h3>
          <Button variant="secondary" size="sm" onClick={handleAddDay}>
            <Plus className="h-3.5 w-3.5" /> Agregar día
          </Button>
        </div>

        {days.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-white/10 px-6 py-10 text-center text-sm text-slate-500">
            Elige la fecha de inicio y agrega el primer día.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            <AnimatePresence initial={false}>
              {days.map((day, dIdx) => {
                const overlaps = overlappingItems(day.items);
                return (
                  <motion.section
                    key={day.key}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="rounded-2xl border border-white/[0.07] p-5"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        value={day.title}
                        onChange={(e) => updateDay(dIdx, { title: e.target.value })}
                        aria-label={`Título del día ${dIdx + 1}`}
                        className="min-w-0 flex-1 bg-transparent text-[15px] font-medium text-slate-100 outline-none placeholder:text-slate-600"
                      />
                      <span className="hidden shrink-0 font-mono text-xs text-slate-600 sm:inline">{day.date}</span>
                      <div className="flex shrink-0 items-center">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleMoveDay(dIdx, -1)} disabled={dIdx === 0} aria-label="Subir día">
                          <ChevronUp className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleMoveDay(dIdx, 1)} disabled={dIdx === days.length - 1} aria-label="Bajar día">
                          <ChevronDown className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDuplicateDay(dIdx)} aria-label="Duplicar día" title="Duplicar día">
                          <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </Button>
                        <Button variant="danger" size="icon" className="h-8 w-8" onClick={() => handleRemoveDay(dIdx)} aria-label="Eliminar día">
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </Button>
                      </div>
                    </div>

                    <ol className="mt-4 space-y-3">
                      {day.items.map((item, iIdx) => (
                        <li key={item.key} className="rounded-xl bg-white/[0.015] p-2 ring-1 ring-inset ring-white/[0.04]">
                          <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                            <div className="flex shrink-0 flex-col">
                              <button
                                type="button"
                                onClick={() => moveItem(dIdx, iIdx, -1)}
                                disabled={iIdx === 0}
                                aria-label="Subir parada"
                                className="cursor-pointer rounded p-0.5 text-slate-500 hover:text-slate-200 disabled:cursor-default disabled:opacity-30"
                              >
                                <ChevronUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveItem(dIdx, iIdx, 1)}
                                disabled={iIdx === day.items.length - 1}
                                aria-label="Bajar parada"
                                className="cursor-pointer rounded p-0.5 text-slate-500 hover:text-slate-200 disabled:cursor-default disabled:opacity-30"
                              >
                                <ChevronDown className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <PlacePicker
                              value={item.title}
                              place={item.place}
                              onChange={(value) => updateItem(dIdx, iIdx, { title: value })}
                              onSelect={(place) => updateItem(dIdx, iIdx, { place, title: place.name })}
                              className="min-w-0 flex-1"
                            />
                            <label className="relative">
                              <span className="sr-only">Hora</span>
                              <Clock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-600" />
                              <Input
                                type="time"
                                value={item.start_time}
                                onChange={(e) => updateItem(dIdx, iIdx, { start_time: e.target.value })}
                                className={cn('h-10 w-[128px] pl-8', overlaps.has(iIdx) && 'border-amber-400/50')}
                              />
                            </label>
                            <label className="relative">
                              <span className="sr-only">Duración en minutos</span>
                              <Input
                                type="number"
                                min={0}
                                step={15}
                                value={item.duration_minutes}
                                onChange={(e) => updateItem(dIdx, iIdx, { duration_minutes: Number(e.target.value) })}
                                className="h-10 w-[104px] pr-10"
                              />
                              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-600">min</span>
                            </label>
                            <Button variant="danger" size="icon" className="h-9 w-9" onClick={() => removeItem(dIdx, iIdx)} aria-label="Eliminar parada">
                              <X className="h-3.5 w-3.5" />
                            </Button>
                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 pl-7 text-xs">
                            {item.place ? (
                              <span className="inline-flex items-center gap-1.5 text-sky-300/90">
                                <MapPin className="h-3 w-3" />
                                {item.place.category === 'municipality'
                                  ? item.place.name
                                  : `${item.place.name}${item.place.municipality ? ` · ${item.place.municipality}` : ''}`}
                                <button
                                  type="button"
                                  onClick={() => updateItem(dIdx, iIdx, { place: undefined })}
                                  aria-label="Quitar ubicación"
                                  className="cursor-pointer text-slate-500 hover:text-slate-200"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </span>
                            ) : (
                              <span className="text-slate-600">Sin ubicación en el mapa</span>
                            )}
                            <button
                              type="button"
                              onClick={() => toggleNotes(item.key)}
                              className={cn(
                                'inline-flex cursor-pointer items-center gap-1 transition-colors',
                                item.notes ? 'text-amber-300/90' : 'text-slate-500 hover:text-slate-200'
                              )}
                            >
                              <Lightbulb className="h-3 w-3" />
                              {item.notes ? 'Consejo del guía' : 'Agregar consejo'}
                            </button>
                            {overlaps.has(iIdx) && (
                              <span className="inline-flex items-center gap-1 text-amber-300/90">
                                <AlertTriangle className="h-3 w-3" /> Empieza antes de que termine la parada anterior
                              </span>
                            )}
                          </div>

                          {openNotes.has(item.key) && (
                            <Textarea
                              rows={2}
                              value={item.notes}
                              onChange={(e) => updateItem(dIdx, iIdx, { notes: e.target.value })}
                              placeholder="Ej. Llega antes de las 10 para evitar fila; lleva efectivo."
                              aria-label="Consejo del guía"
                              className="mt-2 text-[13px]"
                            />
                          )}
                        </li>
                      ))}
                    </ol>

                    <div className="mt-3 flex items-center gap-5">
                      <button
                        type="button"
                        onClick={() => addItem(dIdx)}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] text-slate-400 transition-colors hover:text-sky-300"
                      >
                        <Plus className="h-3.5 w-3.5" /> Agregar parada
                      </button>
                      {day.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => sortByTime(dIdx)}
                          className="inline-flex cursor-pointer items-center gap-1.5 text-[13px] text-slate-500 transition-colors hover:text-slate-200"
                        >
                          <ArrowDownUp className="h-3.5 w-3.5" /> Ordenar por hora
                        </button>
                      )}
                    </div>
                  </motion.section>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      <AnimatePresence>
        {error && (
          <motion.p role="alert" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-8 text-sm text-red-300">
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      <div className="mt-10 flex items-center justify-end gap-3 border-t border-white/[0.06] pt-6">
        <Button variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={saving || !title.trim() || !startDate}>
          {saving && <Spinner className="h-4 w-4 border-slate-950/30 border-t-slate-950" />}
          {initialData ? 'Guardar cambios' : 'Publicar itinerario'}
        </Button>
      </div>
    </form>
  );
}
