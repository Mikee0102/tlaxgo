'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Route } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { itineraryService } from '@/services/itinerary.service';
import { offlineQueueService } from '@/services/offlineQueue.service';
import { Itinerary } from '@/types/itinerary';
import ItineraryCard from '@/components/intinerary/intinerarycard';
import ItineraryForm from '@/components/intinerary/intineraryform';
import Container from '@/components/shared/Container';
import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';
import Button from '@/components/ui/Button';
import PageLoader from '@/components/ui/Loader';
import { cn } from '@/lib/cn';

type Tab = 'available' | 'favorites';

function ItinerariesContent() {
  const { user, isAdmin } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>('available');
  const [editing, setEditing] = useState<Itinerary | null>(null);
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setItineraries(await itineraryService.getItinerariesForUser(user.uid));
    } catch (err) {
      console.error('Error al cargar itinerarios:', err);
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Accesos directos desde el panel admin: ?new=1 y ?edit=<id>.
  useEffect(() => {
    if (!isAdmin) return;
    if (searchParams.get('new')) setCreating(true);
    const editId = searchParams.get('edit');
    if (editId && itineraries.length > 0) {
      const match = itineraries.find((it) => it.id === editId);
      if (match) setEditing(match);
    }
  }, [isAdmin, searchParams, itineraries]);

  const flash = (message: string) => {
    setNotice(message);
    setTimeout(() => setNotice(null), 4000);
  };

  const closeForm = () => {
    setCreating(false);
    setEditing(null);
    if (searchParams.get('new') || searchParams.get('edit')) router.replace('/itinerary');
  };

  const handleToggleFavorite = async (id: string, currentStatus: boolean) => {
    if (!user?.uid) return;
    setItineraries((prev) => prev.map((it) => (it.id === id ? { ...it, is_favorite: !currentStatus } : it)));
    try {
      await offlineQueueService.runOrEnqueue({
        type: 'TOGGLE_ITINERARY_FAVORITE',
        userId: user.uid,
        payload: { itineraryId: id, currentStatus },
      });
    } catch (err) {
      console.error(err);
      void loadData();
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setItineraries((prev) => prev.filter((it) => it.id !== id));
      await itineraryService.deleteItinerary(id);
    } catch (err) {
      flash(`No se pudo eliminar: ${(err as Error).message}`);
      void loadData();
    }
  };

  const isFormVisible = creating || !!editing;
  const favoritesCount = itineraries.filter((it) => it.is_favorite).length;
  const displayed = activeTab === 'favorites' ? itineraries.filter((it) => it.is_favorite) : itineraries;

  return (
    <Container className="py-12 sm:py-16">
      <AnimatePresence mode="wait" initial={false}>
        {isFormVisible ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <ItineraryForm
              key={editing?.id ?? 'new'}
              initialData={editing}
              onSuccess={(result) => {
                closeForm();
                flash(
                  result === 'queued'
                    ? 'Sin conexión: el itinerario se publicará al reconectar.'
                    : 'Itinerario guardado.'
                );
                void loadData();
              }}
              onCancel={closeForm}
            />
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <PageHeader
              eyebrow="Itinerarios"
              title="Rutas oficiales de Tlaxcala"
              description="Recorridos día por día preparados por el equipo de Tlax.go. Guarda los que te interesen."
              actions={
                isAdmin && (
                  <Button onClick={() => setCreating(true)}>
                    <Plus className="h-4 w-4" /> Nuevo itinerario
                  </Button>
                )
              }
            />

            <div role="tablist" className="mt-12 flex gap-6 border-b border-white/[0.06]">
              {(
                [
                  { id: 'available', label: 'Todos', count: itineraries.length },
                  { id: 'favorites', label: 'Guardados', count: favoritesCount },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'relative -mb-px pb-3 text-sm transition-colors cursor-pointer',
                      active ? 'text-slate-50' : 'text-slate-500 hover:text-slate-200'
                    )}
                  >
                    {tab.label}
                    <span className="ml-1.5 tabular-nums text-slate-600">{tab.count}</span>
                    {active && (
                      <motion.span layoutId="itinerary-tab" className="absolute inset-x-0 bottom-0 h-px bg-sky-400" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-8">
              {loading ? (
                <PageLoader className="min-h-[30vh]" />
              ) : displayed.length === 0 ? (
                <EmptyState
                  icon={<Route className="h-6 w-6" strokeWidth={1.5} />}
                  title={activeTab === 'favorites' ? 'Aún no guardas itinerarios' : 'Todavía no hay itinerarios'}
                  description={
                    activeTab === 'favorites'
                      ? 'Toca el corazón de una ruta para tenerla aquí, también sin conexión.'
                      : isAdmin
                        ? 'Crea el primero para que los turistas lo vean.'
                        : 'Pronto publicaremos nuevas rutas.'
                  }
                />
              ) : (
                <motion.div layout className="grid gap-4 md:grid-cols-2">
                  {displayed.map((itinerary) => (
                    <motion.div key={itinerary.id} layout className="h-full" transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
                      <ItineraryCard
                        itinerary={itinerary}
                        isAdmin={isAdmin}
                        onToggleFavorite={handleToggleFavorite}
                        onEdit={(it) => setEditing(it)}
                        onDelete={handleDelete}
                      />
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {notice && (
          <motion.p
            role="status"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-20 left-1/2 z-[1500] -translate-x-1/2 rounded-full border border-white/10 bg-slate-900/95 px-4 py-2 text-[13px] text-slate-200 backdrop-blur-xl"
          >
            {notice}
          </motion.p>
        )}
      </AnimatePresence>
    </Container>
  );
}

export default function ItinerariesPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <ItinerariesContent />
    </Suspense>
  );
}
