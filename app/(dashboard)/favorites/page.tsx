'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Heart } from 'lucide-react';

import { useAuth } from '@/hooks/useAuth';
import { favoritesService } from '@/services/favorites.service';
import { offlineQueueService } from '@/services/offlineQueue.service';
import { CATEGORY_META } from '@/components/explore/categories';
import Container from '@/components/shared/Container';
import PageHeader from '@/components/shared/PageHeader';
import EmptyState from '@/components/shared/EmptyState';
import PageLoader from '@/components/ui/Loader';
import { buttonClasses } from '@/components/ui/Button';
import { PlaceCategory } from '@/types/place';

interface FavoriteItem {
  id: string;
  name: string;
  description?: string;
  location?: string;
  address?: string;
  lat?: number;
  lon?: number;
  category?: string;
  createdAt?: string;
}

const LOCAL_FAVS_KEY = 'tlaxgo_favorites';

function removeFromLocalCache(id: string) {
  try {
    const saved: Array<{ id: string | number }> = JSON.parse(localStorage.getItem(LOCAL_FAVS_KEY) || '[]');
    localStorage.setItem(LOCAL_FAVS_KEY, JSON.stringify(saved.filter((fav) => String(fav.id) !== id)));
  } catch {
    /* caché corrupta: se ignora */
  }
}

export default function FavoritesPage() {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<string>('all');

  useEffect(() => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const data = (await favoritesService.getUserFavorites(user.uid)) as FavoriteItem[];
        if (!cancelled) {
          setFavorites(data.sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? ''))));
        }
      } catch (error) {
        console.error('Error al cargar favoritos:', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const removeFavorite = async (id: string) => {
    if (!user?.uid) return;
    const previous = favorites;
    setFavorites((prev) => prev.filter((item) => item.id !== id));
    removeFromLocalCache(id);
    try {
      await offlineQueueService.runOrEnqueue({ type: 'REMOVE_FAVORITE', userId: user.uid, payload: { placeId: id } });
    } catch (error) {
      console.error('Error al eliminar favorito:', error);
      setFavorites(previous);
    }
  };

  if (loading) return <PageLoader label="Cargando tus lugares…" />;

  const categories = Array.from(new Set(favorites.map((f) => f.category || 'other')));
  const visible = category === 'all' ? favorites : favorites.filter((f) => (f.category || 'other') === category);

  return (
    <Container className="py-12 sm:py-16">
      <PageHeader
        eyebrow="Favoritos"
        title="Lugares guardados"
        description={
          favorites.length > 0
            ? `${favorites.length} lugar${favorites.length === 1 ? '' : 'es'} en tu cuenta. Disponibles también sin conexión.`
            : undefined
        }
        actions={
          <Link href="/explore" className={buttonClasses('secondary')}>
            Abrir el mapa
          </Link>
        }
      />

      {categories.length > 1 && (
        <div className="no-scrollbar mt-10 flex gap-1.5 overflow-x-auto">
          {['all', ...categories].map((cat) => {
            const active = category === cat;
            const label = cat === 'all' ? 'Todos' : CATEGORY_META[cat as PlaceCategory]?.label ?? 'Otros';
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={active}
                className={
                  active
                    ? 'shrink-0 rounded-full bg-slate-100 px-3.5 py-1.5 text-[13px] text-slate-950'
                    : 'shrink-0 rounded-full border border-white/10 px-3.5 py-1.5 text-[13px] text-slate-400 transition-colors hover:text-slate-100 cursor-pointer'
                }
              >
                {label}
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-8">
        {visible.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-6 w-6" strokeWidth={1.5} />}
            title="Aún no guardas lugares"
            description="En el mapa, abre un lugar y toca el corazón para tenerlo aquí."
            action={
              <Link href="/explore" className={buttonClasses('primary')}>
                Explorar el mapa
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-white/[0.06] border-y border-white/[0.06]">
            <AnimatePresence initial={false}>
              {visible.map((item) => {
                const meta = CATEGORY_META[(item.category as PlaceCategory) || 'other'] ?? CATEGORY_META.other;
                return (
                  <motion.li
                    key={item.id}
                    layout
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="flex items-center gap-4 py-5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/[0.07] text-slate-400">
                        <meta.icon className="h-4 w-4" strokeWidth={1.5} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] text-slate-100">{item.name}</p>
                        <p className="mt-0.5 truncate text-[13px] text-slate-500">
                          {meta.label} · {item.address || item.location || 'Tlaxcala'}
                        </p>
                      </div>
                      {item.lat && item.lon ? (
                        <Link
                          href={`/explore?lat=${item.lat}&lon=${item.lon}`}
                          className="hidden items-center gap-1 text-[13px] text-slate-400 transition-colors hover:text-sky-300 sm:inline-flex"
                        >
                          Ver en mapa <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => removeFavorite(item.id)}
                        aria-label={`Quitar ${item.name} de favoritos`}
                        className="rounded-full p-2 text-rose-300 transition-colors hover:bg-white/[0.05] hover:text-rose-200 cursor-pointer"
                      >
                        <Heart className="h-4 w-4 fill-current" strokeWidth={1.75} />
                      </button>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </Container>
  );
}
