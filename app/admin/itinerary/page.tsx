'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Pencil, Plus, Trash2 } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { itineraryService } from '@/services/itinerary.service';
import { Itinerary } from '@/types/itinerary';
import Container from '@/components/shared/Container';
import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';
import Badge from '@/components/ui/Badge';
import PageLoader from '@/components/ui/Loader';
import { buttonClasses } from '@/components/ui/Button';

function toDate(value: unknown): Date | null {
  if (!value) return null;
  if (typeof value === 'string') return new Date(value);
  if (typeof (value as { toDate?: () => Date }).toDate === 'function') return (value as { toDate: () => Date }).toDate();
  return null;
}

export default function AdminItineraryPage() {
  const { user } = useAuth();
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user?.uid) return;
    setLoading(true);
    try {
      setItineraries(await itineraryService.getItinerariesForUser(user.uid));
    } catch (err) {
      console.error('Error al cargar itinerarios:', err);
      setError('No se pudieron cargar los itinerarios.');
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleDelete = async (id: string) => {
    setConfirmId(null);
    const previous = itineraries;
    setItineraries((prev) => prev.filter((it) => it.id !== id));
    try {
      await itineraryService.deleteItinerary(id);
    } catch (err) {
      setError(`No se pudo eliminar: ${(err as Error).message}`);
      setItineraries(previous);
    }
  };

  return (
    <Container className="py-12 sm:py-16">
      <PageHeader
        eyebrow={<Badge tone="amber">Administración</Badge>}
        title="Itinerarios oficiales"
        description="Todos los itinerarios publicados. Los turistas los ven en la sección Itinerarios."
        actions={
          <Link href="/itinerary?new=1" className={buttonClasses('primary')}>
            <Plus className="h-4 w-4" /> Nuevo itinerario
          </Link>
        }
      />

      {error && <p className="mt-8 text-sm text-red-300">{error}</p>}

      <div className="mt-12">
        {loading ? (
          <PageLoader className="min-h-[30vh]" />
        ) : itineraries.length === 0 ? (
          <EmptyState title="No hay itinerarios" description="Crea el primero desde el botón de arriba." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-[13px] text-slate-500">
                  <th className="pb-3 font-normal">Título</th>
                  <th className="pb-3 font-normal">Días</th>
                  <th className="pb-3 font-normal">Creado</th>
                  <th className="pb-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                <AnimatePresence initial={false}>
                  {itineraries.map((it) => {
                    const created = toDate(it.createdAt);
                    return (
                      <motion.tr key={it.id} layout exit={{ opacity: 0 }} className="group">
                        <td className="py-4 pr-4 text-slate-100">{it.title}</td>
                        <td className="py-4 pr-4 tabular-nums text-slate-400">
                          {it.days?.length || it.itinerary_days?.length || 0}
                        </td>
                        <td className="py-4 pr-4 text-slate-400">
                          {created ? created.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                        </td>
                        <td className="py-4 text-right">
                          {confirmId === it.id ? (
                            <span className="inline-flex items-center gap-1">
                              <span className="mr-1 text-[13px] text-slate-400">¿Eliminar?</span>
                              <button type="button" onClick={() => it.id && handleDelete(it.id)} className={buttonClasses('danger', 'sm', 'text-red-300')}>
                                Sí
                              </button>
                              <button type="button" onClick={() => setConfirmId(null)} className={buttonClasses('ghost', 'sm')}>
                                No
                              </button>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 opacity-70 transition-opacity group-hover:opacity-100">
                              <Link
                                href={`/itinerary?edit=${it.id}`}
                                aria-label={`Editar ${it.title}`}
                                className={buttonClasses('ghost', 'icon', 'h-8 w-8')}
                              >
                                <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                              </Link>
                              <button
                                type="button"
                                onClick={() => setConfirmId(it.id ?? null)}
                                aria-label={`Eliminar ${it.title}`}
                                className={buttonClasses('danger', 'icon', 'h-8 w-8')}
                              >
                                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                              </button>
                            </span>
                          )}
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Container>
  );
}
