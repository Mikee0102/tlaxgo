'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Globe, Heart, MapPin, Navigation, Phone, Share2, X } from 'lucide-react';

import { Place } from '@/types/place';
import { getPlaceImages } from '@/utils/imageHelper';
import { useAuth } from '@/hooks/useAuth';
import { favoritesService } from '@/services/favorites.service';
import { offlineQueueService } from '@/services/offlineQueue.service';
import { buttonClasses } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { CATEGORY_META } from './categories';

interface PlaceCardProps {
  place: Place | null;
  onClose: () => void;
}

const LOCAL_FAVS_KEY = 'tlaxgo_favorites';
const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1512813195386-6cf811ad3542?auto=format&fit=crop&w=600&q=80';

function readLocalFavorites(): Place[] {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_FAVS_KEY) || '[]');
  } catch {
    return [];
  }
}

function updateLocalFavoritesCache(target: Place, shouldBeFav: boolean) {
  const saved = readLocalFavorites();
  const id = String(target.id);
  const updated = shouldBeFav
    ? saved.some((fav) => String(fav.id) === id)
      ? saved
      : [...saved, target]
    : saved.filter((fav) => String(fav.id) !== id);
  localStorage.setItem(LOCAL_FAVS_KEY, JSON.stringify(updated));
}

export default function PlaceCard({ place, onClose }: PlaceCardProps) {
  return (
    <AnimatePresence>
      {place && <PlaceSheet key={place.id} place={place} onClose={onClose} />}
    </AnimatePresence>
  );
}

function PlaceSheet({ place, onClose }: { place: Place; onClose: () => void }) {
  const { user } = useAuth();
  const [isFavorite, setIsFavorite] = useState(false);
  const [copied, setCopied] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [needsLogin, setNeedsLogin] = useState(false);

  useEffect(() => {
    // Caché local primero (respuesta instantánea y modo offline), luego la nube.
    setIsFavorite(readLocalFavorites().some((fav) => String(fav.id) === String(place.id)));
    if (!user?.uid || !navigator.onLine) return;

    let cancelled = false;
    favoritesService
      .getUserFavorites(user.uid)
      .then((favs) => {
        if (!cancelled) setIsFavorite(favs.some((fav) => fav.id === String(place.id)));
      })
      .catch((err) => console.error('Error al verificar favorito:', err));
    return () => {
      cancelled = true;
    };
  }, [place, user]);

  // Escape cierra la ficha.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const images = getPlaceImages(place);
  const meta = CATEGORY_META[place.category] ?? CATEGORY_META.other;

  const toggleFavorite = async () => {
    if (!user?.uid) {
      setNeedsLogin(true);
      return;
    }

    const next = !isFavorite;
    const placeId = String(place.id);
    setIsFavorite(next);
    updateLocalFavoritesCache(place, next);

    try {
      await offlineQueueService.runOrEnqueue(
        next
          ? {
              type: 'ADD_FAVORITE',
              userId: user.uid,
              payload: {
                placeId,
                placeData: {
                  name: place.name,
                  category: place.category,
                  description: place.description || '',
                  location: place.address || 'Tlaxcala',
                  address: place.address || 'Tlaxcala',
                  lat: place.lat,
                  lon: place.lon,
                  type: 'place',
                },
              },
            }
          : { type: 'REMOVE_FAVORITE', userId: user.uid, payload: { placeId } }
      );
    } catch (err) {
      console.error('No se pudo guardar el favorito:', err);
      setIsFavorite(!next);
      updateLocalFavoritesCache(place, !next);
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/explore?lat=${place.lat}&lon=${place.lon}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: place.name, text: `${place.name} · Tlaxcala`, url });
      } catch {
        /* el usuario canceló */
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lon}`;

  return (
    <motion.aside
      role="dialog"
      aria-label={place.name}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-x-3 bottom-3 z-[1100] overflow-hidden rounded-3xl border border-white/10 bg-slate-950/95 backdrop-blur-xl md:inset-x-auto md:bottom-6 md:left-6 md:w-[360px]"
    >
      <div className="relative aspect-[16/9] bg-slate-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={images[imageIndex] || images[0]}
          alt=""
          className="h-full w-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
          }}
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute right-3 top-3 rounded-full bg-slate-950/70 p-2 text-slate-200 backdrop-blur-md transition-colors hover:bg-slate-950 hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
        {images.length > 1 && (
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setImageIndex(idx)}
                aria-label={`Imagen ${idx + 1}`}
                className={cn(
                  'h-1.5 rounded-full transition-all duration-300 cursor-pointer',
                  imageIndex === idx ? 'w-5 bg-white' : 'w-1.5 bg-white/50'
                )}
              />
            ))}
          </div>
        )}
      </div>

      <div className="p-5">
        <p className="flex items-center gap-1.5 text-xs text-slate-500">
          <meta.icon className="h-3.5 w-3.5" strokeWidth={1.75} />
          {meta.label}
          {place.municipality ? ` · ${place.municipality}` : ''}
        </p>
        <h2 className="mt-1.5 text-lg font-medium leading-snug tracking-tight text-slate-50">{place.name}</h2>
        {place.description && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-400">{place.description}</p>
        )}

        <ul className="mt-4 space-y-2 text-[13px] text-slate-400">
          {place.address && (
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-600" />
              <span className="line-clamp-1">{place.address}</span>
            </li>
          )}
          {place.phone && (
            <li className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 shrink-0 text-slate-600" />
              <a href={`tel:${place.phone}`} className="hover:text-slate-200">
                {place.phone}
              </a>
            </li>
          )}
          {place.website && (
            <li className="flex items-center gap-2">
              <Globe className="h-3.5 w-3.5 shrink-0 text-slate-600" />
              <a href={place.website} target="_blank" rel="noopener noreferrer" className="truncate hover:text-slate-200">
                {place.website.replace(/^https?:\/\//, '')}
              </a>
            </li>
          )}
        </ul>

        {needsLogin && (
          <p className="mt-4 text-[13px] text-amber-300/90">Inicia sesión para guardar lugares en tu cuenta.</p>
        )}

        <div className="mt-5 flex items-center gap-2">
          <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses('primary', 'md', 'flex-1')}>
            <Navigation className="h-4 w-4" /> Cómo llegar
          </a>
          <button
            type="button"
            onClick={toggleFavorite}
            aria-pressed={isFavorite}
            aria-label={isFavorite ? 'Quitar de guardados' : 'Guardar'}
            className={buttonClasses('secondary', 'icon', cn('h-10 w-10', isFavorite && 'border-rose-400/30 text-rose-300'))}
          >
            <motion.span key={String(isFavorite)} initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 600, damping: 18 }}>
              <Heart className={cn('h-4 w-4', isFavorite && 'fill-current')} strokeWidth={1.75} />
            </motion.span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label="Compartir"
            className={buttonClasses('secondary', 'icon', 'h-10 w-10')}
          >
            {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Share2 className="h-4 w-4" strokeWidth={1.75} />}
          </button>
        </div>
      </div>
    </motion.aside>
  );
}
