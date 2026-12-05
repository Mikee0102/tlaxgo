'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Plus, Trash2, X } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { offlineQueueService } from '@/services/offlineQueue.service';
import { DayItinerary, Itinerary } from '@/types/itinerary';
import Button from '@/components/ui/Button';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Loader';

interface Props {
  initialData?: Itinerary | null;
  onSuccess: (result: 'synced' | 'queued') => void;
  onCancel: () => void;
}

interface DraftItem {
  title: string;
  start_time: string;
  duration_minutes: number;
  notes: string;
}

interface DraftDay {
  date: string;
  title: string;
  items: DraftItem[];
}

const DEFAULT_SUBTITLE = 'Explorando Tlaxcala';

// Fechas en formato YYYY-MM-DD, calculadas en UTC para evitar saltos por zona horaria.
function addDays(isoDate: string, amount: number) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

function draftFromItinerary(itinerary?: Itinerary | null): DraftDay[] {
  const days: DayItinerary[] = itinerary?.days || itinerary?.itinerary_days || [];
  const start = itinerary?.start_date;
  return days.map((day, idx) => ({
    date: day.date || (start ? addDays(start, idx) : ''),
    title: day.title || `Día ${idx + 1} - ${DEFAULT_SUBTITLE}`,
    items: (day.activities || day.items || []).map((item) => ({
      title: item.title || '',
      start_time: item.start_time || item.time || '09:00',
      duration_minutes: item.duration_minutes || 60,
      notes: item.notes || '',
    })),
  }));
}

export default function ItineraryForm({ initialData, onSuccess, onCancel }: Props) {
  const { user } = useAuth();
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [startDate, setStartDate] = useState(initialData?.start_date || '');
  const [days, setDays] = useState<DraftDay[]>(() => draftFromItinerary(initialData));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const endDate = days.length > 0 ? days[days.length - 1].date : startDate;

  // Reasigna fecha y número de día a partir de la fecha de inicio.
  const renumber = (list: DraftDay[], start: string) =>
    list.map((day, idx) => {
      const subtitle = day.title.includes(' - ') ? day.title.split(' - ').slice(1).join(' - ') : DEFAULT_SUBTITLE;
      return { ...day, date: start ? addDays(start, idx) : day.date, title: `Día ${idx + 1} - ${subtitle}` };
    });

  const updateDay = (dayIndex: number, patch: Partial<DraftDay>) =>
    setDays((prev) => prev.map((day, idx) => (idx === dayIndex ? { ...day, ...patch } : day)));

  const updateItem = (dayIndex: number, itemIndex: number, patch: Partial<DraftItem>) =>
    setDays((prev) =>
      prev.map((day, idx) =>
        idx === dayIndex
          ? { ...day, items: day.items.map((item, i) => (i === itemIndex ? { ...item, ...patch } : item)) }
          : day
      )
    );

  const handleStartDateChange = (value: string) => {
    setStartDate(value);
    if (value) setDays((prev) => renumber(prev, value));
  };

  const handleAddDay = () => {
    if (!startDate) {
      setError('Elige primero la fecha de inicio.');
      return;
    }
    setError(null);
    setDays((prev) =>
      renumber(
        [
          ...prev,
          {
            date: '',
            title: `Día ${prev.length + 1} - ${DEFAULT_SUBTITLE}`,
            items: [{ title: '', start_time: '09:00', duration_minutes: 90, notes: '' }],
          },
        ],
        startDate
      )
    );
  };

  const handleRemoveDay = (dayIndex: number) =>
    setDays((prev) => renumber(prev.filter((_, idx) => idx !== dayIndex), startDate));

  const addItem = (dayIndex: number) =>
    updateDay(dayIndex, {
      items: [...days[dayIndex].items, { title: '', start_time: '12:00', duration_minutes: 60, notes: '' }],
    });

  const removeItem = (dayIndex: number, itemIndex: number) =>
    updateDay(dayIndex, { items: days[dayIndex].items.filter((_, i) => i !== itemIndex) });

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
      days: days.map((day, idx) => ({
        day_number: idx + 1,
        date: day.date,
        title: day.title,
        activities: day.items
          .filter((item) => item.title.trim())
          .map((item) => ({
            title: item.title.trim(),
            time: item.start_time,
            duration_minutes: item.duration_minutes,
            notes: item.notes,
          })),
      })),
    };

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
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-50">
            {title || 'Sin título'}
          </h2>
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
              {days.map((day, dIdx) => (
                <motion.section
                  key={dIdx}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-2xl border border-white/[0.07] p-5"
                >
                  <div className="flex items-center gap-3">
                    <input
                      value={day.title}
                      onChange={(e) => updateDay(dIdx, { title: e.target.value })}
                      aria-label={`Título del día ${dIdx + 1}`}
                      className="min-w-0 flex-1 bg-transparent text-[15px] font-medium text-slate-100 outline-none placeholder:text-slate-600"
                    />
                    <span className="shrink-0 font-mono text-xs text-slate-600">{day.date}</span>
                    <Button variant="danger" size="icon" className="h-8 w-8" onClick={() => handleRemoveDay(dIdx)} aria-label="Eliminar día">
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </Button>
                  </div>

                  <div className="mt-4 space-y-2">
                    {day.items.map((item, iIdx) => (
                      <div key={iIdx} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                        <Input
                          value={item.title}
                          onChange={(e) => updateItem(dIdx, iIdx, { title: e.target.value })}
                          placeholder="Parada o actividad"
                          aria-label="Parada o actividad"
                          className="h-10 min-w-0 flex-1"
                        />
                        <label className="relative">
                          <span className="sr-only">Hora</span>
                          <Clock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-600" />
                          <Input
                            type="time"
                            value={item.start_time}
                            onChange={(e) => updateItem(dIdx, iIdx, { start_time: e.target.value })}
                            className="h-10 w-[118px] pl-8"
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
                            className="h-10 w-[92px] pr-10"
                          />
                          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-600">min</span>
                        </label>
                        <Button variant="danger" size="icon" className="h-9 w-9" onClick={() => removeItem(dIdx, iIdx)} aria-label="Eliminar parada">
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => addItem(dIdx)}
                    className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-slate-400 transition-colors hover:text-sky-300 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Agregar parada
                  </button>
                </motion.section>
              ))}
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
