'use client';

import { useEffect, useMemo, useState } from 'react';
import { CircleMarker, MapContainer, Marker, TileLayer, Tooltip, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Layers, LocateFixed, Minus, Plus } from 'lucide-react';

import { Place } from '@/types/place';
import { cn } from '@/lib/cn';

type TileProvider = 'dark' | 'standard' | 'satellite';

// Los mapas de CARTO (dark_all) ya piden API key y solo devolvían "API KEY REQUIRED", por eso el
// mapa no cargaba en producción. Ahora todo sale de OpenStreetMap; el modo oscuro es el mismo
// mapa con un filtro CSS (.tlaxgo-tiles-dark en app/globals.css), así no depende de ninguna llave.
const OSM_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

const TILE_LAYERS: Record<TileProvider, { label: string; url: string; attribution: string; className?: string }> = {
  dark: { label: 'Oscuro', url: OSM_URL, attribution: OSM_ATTRIBUTION, className: 'tlaxgo-tiles-dark' },
  standard: { label: 'Estándar', url: OSM_URL, attribution: OSM_ATTRIBUTION },
  satellite: {
    label: 'Satélite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
  },
};

const DEFAULT_CENTER: [number, number] = [19.3182, -98.2396]; // Zócalo de Tlaxcala

// Marcador de "tu ubicación" hecho con CSS: no depende de imágenes externas (funciona offline).
const userIcon = L.divIcon({
  className: '',
  iconSize: [18, 18],
  html: `<span style="position:relative;display:block;width:18px;height:18px">
    <span style="position:absolute;inset:0;border-radius:999px;background:rgb(56 189 248 / .35);animation:tlaxgo-ping 1.6s cubic-bezier(0,0,.2,1) infinite"></span>
    <span style="position:absolute;inset:4px;border-radius:999px;background:#38bdf8;box-shadow:0 0 0 2px #020617"></span>
  </span>`,
});

function MapController({ center, fitPlaces, fitKey }: { center: [number, number] | null; fitPlaces: Place[]; fitKey?: string }) {
  const map = useMap();

  useEffect(() => {
    if (center) map.flyTo(center, Math.max(map.getZoom(), 15), { duration: 1.1 });
  }, [center, map]);

  // Al buscar, encuadra los resultados.
  useEffect(() => {
    if (!fitKey || fitPlaces.length === 0 || fitPlaces.length > 800) return;
    const bounds = L.latLngBounds(fitPlaces.map((p) => [p.lat, p.lon] as [number, number]));
    map.flyToBounds(bounds.pad(0.2), { duration: 0.9, maxZoom: 15 });
    // Solo cuando cambia la búsqueda, no en cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey, map]);

  return null;
}

function ZoomControls() {
  const map = useMap();
  return (
    <div className="flex flex-col overflow-hidden rounded-full border border-white/10 bg-slate-950/85 backdrop-blur-xl">
      <button type="button" onClick={() => map.zoomIn()} aria-label="Acercar" className="p-2.5 text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer">
        <Plus className="h-4 w-4" strokeWidth={1.75} />
      </button>
      <span className="mx-2 h-px bg-white/10" />
      <button type="button" onClick={() => map.zoomOut()} aria-label="Alejar" className="p-2.5 text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer">
        <Minus className="h-4 w-4" strokeWidth={1.75} />
      </button>
    </div>
  );
}

interface MapProps {
  places: Place[];
  selectedPlace: Place | null;
  onSelectPlace: (place: Place | null) => void;
  fitKey?: string;
}

export default function Map({ places, selectedPlace, onSelectPlace, fitKey }: MapProps) {
  const [mapCenter, setMapCenter] = useState<[number, number] | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [currentLayer, setCurrentLayer] = useState<TileProvider>('dark');
  const [showLayerMenu, setShowLayerMenu] = useState(false);

  useEffect(() => {
    if (selectedPlace) setMapCenter([selectedPlace.lat, selectedPlace.lon]);
  }, [selectedPlace]);

  const handleGetLocation = () => {
    if (!('geolocation' in navigator)) {
      setLocationError('Tu navegador no permite obtener la ubicación.');
      return;
    }
    setLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const loc: [number, number] = [position.coords.latitude, position.coords.longitude];
        setUserLocation(loc);
        setMapCenter(loc);
        setLocating(false);
      },
      () => {
        setLocationError('No pudimos obtener tu ubicación. Activa el GPS e inténtalo de nuevo.');
        setLocating(false);
        setTimeout(() => setLocationError(null), 4000);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // El marcador seleccionado se dibuja aparte, encima del resto.
  const otherPlaces = useMemo(
    () => (selectedPlace ? places.filter((p) => p.id !== selectedPlace.id) : places),
    [places, selectedPlace]
  );

  return (
    <div className="relative h-full w-full">
      <MapContainer center={DEFAULT_CENTER} zoom={13} preferCanvas className="z-0 h-full w-full" zoomControl={false}>
        <TileLayer
          key={currentLayer}
          url={TILE_LAYERS[currentLayer].url}
          attribution={TILE_LAYERS[currentLayer].attribution}
          className={TILE_LAYERS[currentLayer].className}
          maxZoom={19}
        />

        <MapController center={mapCenter} fitPlaces={places} fitKey={fitKey} />

        {otherPlaces.map((place) => (
          <CircleMarker
            key={place.id}
            center={[place.lat, place.lon]}
            radius={5}
            pathOptions={{ color: '#020617', weight: 1.5, fillColor: '#38bdf8', fillOpacity: 0.9 }}
            eventHandlers={{ click: () => onSelectPlace(place) }}
          >
            <Tooltip direction="top" offset={[0, -6]} opacity={1}>
              {place.name}
            </Tooltip>
          </CircleMarker>
        ))}

        {selectedPlace && (
          <CircleMarker
            key={`selected-${selectedPlace.id}`}
            center={[selectedPlace.lat, selectedPlace.lon]}
            radius={9}
            pathOptions={{ color: '#38bdf8', weight: 3, fillColor: '#f8fafc', fillOpacity: 1 }}
          />
        )}

        {userLocation && <Marker position={userLocation} icon={userIcon} />}

        <div
          ref={(el) => {
            // Evita que los clics y la rueda sobre los controles muevan el mapa.
            if (el) {
              L.DomEvent.disableClickPropagation(el);
              L.DomEvent.disableScrollPropagation(el);
            }
          }}
          className="pointer-events-none absolute bottom-6 right-4 z-[1000] flex flex-col items-end gap-2 md:bottom-8"
        >
          <div className="pointer-events-auto relative">
            <button
              type="button"
              onClick={() => setShowLayerMenu((open) => !open)}
              aria-label="Cambiar capa del mapa"
              aria-expanded={showLayerMenu}
              className={cn(
                'rounded-full border border-white/10 bg-slate-950/85 p-2.5 backdrop-blur-xl transition-colors hover:text-white cursor-pointer',
                showLayerMenu ? 'text-white' : 'text-slate-300'
              )}
            >
              <Layers className="h-4 w-4" strokeWidth={1.75} />
            </button>
            {showLayerMenu && (
              <div className="absolute bottom-0 right-12 w-36 rounded-2xl border border-white/10 bg-slate-950/95 p-1 backdrop-blur-xl">
                {(Object.keys(TILE_LAYERS) as TileProvider[]).map((layer) => (
                  <button
                    key={layer}
                    type="button"
                    onClick={() => {
                      setCurrentLayer(layer);
                      setShowLayerMenu(false);
                    }}
                    className={cn(
                      'block w-full rounded-xl px-3 py-2 text-left text-[13px] transition-colors cursor-pointer',
                      currentLayer === layer ? 'bg-white/[0.08] text-white' : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                    )}
                  >
                    {TILE_LAYERS[layer].label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="pointer-events-auto">
            <ZoomControls />
          </div>
          <button
            type="button"
            onClick={handleGetLocation}
            aria-label="Mi ubicación"
            className="pointer-events-auto rounded-full bg-sky-400 p-2.5 text-slate-950 transition-colors hover:bg-sky-300 cursor-pointer"
          >
            <LocateFixed className={cn('h-4 w-4', locating && 'animate-pulse')} strokeWidth={2} />
          </button>
        </div>
      </MapContainer>

      {locationError && (
        <p role="alert" className="absolute bottom-6 left-1/2 z-[1000] -translate-x-1/2 rounded-full border border-white/10 bg-slate-950/95 px-4 py-2 text-[13px] text-slate-300 backdrop-blur-xl">
          {locationError}
        </p>
      )}
    </div>
  );
}
