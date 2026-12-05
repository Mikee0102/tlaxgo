'use client';

import { Suspense, useEffect, useMemo, useState, useDeferredValue } from 'react';
import { useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { CloudOff, History } from 'lucide-react';

import { Place } from '@/types/place';
import { getCachedPlaces, loadPlaces, PlacesSource } from '@/services/places.service';
import SearchBar from '@/components/explore/SearchBar';
import Filters from '@/components/explore/CategoryFilters';
import PlaceCard from '@/components/explore/PlaceSheet';
import { FilterId } from '@/components/explore/categories';
import PageLoader from '@/components/ui/Loader';

const Map = dynamic(() => import('@/components/explore/Map'), {
  ssr: false,
  loading: () => <PageLoader className="h-full min-h-0" label="Preparando el mapa…" />,
});

const normalizeText = (text?: string) =>
  (text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();

function readFavoriteIds(): Set<string> {
  try {
    const saved: Array<{ id: string | number }> = JSON.parse(localStorage.getItem('tlaxgo_favorites') || '[]');
    return new Set(saved.map((fav) => String(fav.id)));
  } catch {
    return new Set();
  }
}

function formatSavedAt(iso?: string) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
}

function ExploreContent() {
  const searchParams = useSearchParams();
  const latParam = searchParams.get('lat');
  const lonParam = searchParams.get('lon');
  const queryParam = searchParams.get('q') ?? '';

  const [allPlaces, setAllPlaces] = useState<Place[]>([]);
  const [source, setSource] = useState<PlacesSource>('network');
  const [savedAt, setSavedAt] = useState<string | undefined>();
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [searchTerm, setSearchTerm] = useState(queryParam);
  const [activeCategory, setActiveCategory] = useState<FilterId>('all');
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const deferredSearch = useDeferredValue(searchTerm);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      // Pinta primero la copia guardada (si hay) y luego la reemplaza con datos frescos.
      const cached = await getCachedPlaces();
      if (cached && !cancelled) {
        setAllPlaces(cached.places);
        setSource('network');
        setIsLoading(false);
      }
      const result = await loadPlaces();
      if (cancelled) return;
      setAllPlaces(result.places);
      setSource(result.source);
      setSavedAt(result.savedAt);

      // Llegada desde "Ver en mapa": selecciona el lugar por coordenadas.
      const lat = latParam ? parseFloat(latParam) : NaN;
      const lon = lonParam ? parseFloat(lonParam) : NaN;
      if (!isNaN(lat) && !isNaN(lon)) {
        const match = result.places.find((p) => Math.abs(p.lat - lat) < 0.0001 && Math.abs(p.lon - lon) < 0.0001);
        setSelectedPlace(
          match ??
            ({
              id: 'custom-view-place',
              name: 'Lugar guardado',
              category: 'other',
              description: 'Ubicación seleccionada desde tu panel.',
              lat,
              lon,
              address: 'Tlaxcala, México',
            } as Place)
        );
      }
      setIsLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [latParam, lonParam]);

  useEffect(() => {
    if (activeCategory === 'favorites') setFavoriteIds(readFavoriteIds());
  }, [activeCategory, selectedPlace]);

  const filteredPlaces = useMemo(() => {
    let result = allPlaces;
    if (activeCategory === 'favorites') {
      result = result.filter((place) => favoriteIds.has(String(place.id)));
    } else if (activeCategory !== 'all') {
      result = result.filter((place) => place.category === activeCategory);
    }

    const query = normalizeText(deferredSearch);
    if (query) {
      result = result.filter((place) =>
        [place.name, place.description, place.address, place.municipality].some((field) =>
          normalizeText(field).includes(query)
        )
      );
    }
    return result;
  }, [allPlaces, activeCategory, favoriteIds, deferredSearch]);

  const fitKey = deferredSearch.trim() ? `${deferredSearch}|${activeCategory}` : undefined;

  return (
    <div className="relative h-[calc(100dvh-4rem)] w-full overflow-hidden bg-slate-950">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[1000] p-3 sm:p-4">
        <div className="pointer-events-auto mx-auto flex max-w-xl flex-col gap-2">
          <SearchBar value={searchTerm} onChange={setSearchTerm} resultCount={filteredPlaces.length} />
          <Filters activeCategory={activeCategory} onCategoryChange={setActiveCategory} />
          {!isLoading && source !== 'network' && (
            <p className="flex w-fit items-center gap-2 rounded-full border border-white/10 bg-slate-950/85 px-3 py-1.5 text-xs text-slate-400 backdrop-blur-xl">
              {source === 'cache' ? (
                <>
                  <History className="h-3.5 w-3.5 text-amber-300" strokeWidth={1.75} />
                  Mostrando lugares guardados el {formatSavedAt(savedAt)}
                </>
              ) : (
                <>
                  <CloudOff className="h-3.5 w-3.5 text-amber-300" strokeWidth={1.75} />
                  No se pudieron cargar todos los lugares; mostramos algunos
                </>
              )}
            </p>
          )}
        </div>
      </div>

      {isLoading ? (
        <PageLoader className="h-full min-h-0" label="Buscando atractivos de Tlaxcala…" />
      ) : (
        <Map places={filteredPlaces} selectedPlace={selectedPlace} onSelectPlace={setSelectedPlace} fitKey={fitKey} />
      )}

      <PlaceCard place={selectedPlace} onClose={() => setSelectedPlace(null)} />
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<PageLoader className="h-[calc(100dvh-4rem)]" label="Cargando…" />}>
      <ExploreContent />
    </Suspense>
  );
}
