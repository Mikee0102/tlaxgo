/* Service worker de Tlax.go (escrito a mano y registrado en components/pwa/ServiceWorkerRegister.tsx). */
const CACHE_VERSION = 'v8';
const PAGES_CACHE = `tlaxgo-pages-${CACHE_VERSION}`;
const ASSETS_CACHE = `tlaxgo-assets-${CACHE_VERSION}`;
const OFFLINE_URL = '/offline.html';

// Pantallas que deben abrir aunque no haya red.
const PRECACHE_PAGES = [
  '/',
  '/login',
  '/register',
  '/explore',
  '/itinerary',
  '/favorites',
  '/dashboard',
  '/profile',
];

const PRECACHE_ASSETS = [
  OFFLINE_URL,
  '/manifest.webmanifest',
  '/icons/tlaxgo-192.png',
  '/icons/tlaxgo-512.png',
  '/hero.jpg',
];

// Extrae los JS/CSS de Next que necesita cada página para funcionar sin red.
const NEXT_ASSET_RE = /\/_next\/static\/[^"'\s)]+/g;

async function precache() {
  const pages = await caches.open(PAGES_CACHE);
  const assets = await caches.open(ASSETS_CACHE);
  const discovered = new Set(PRECACHE_ASSETS);

  // Una página que falle no debe tumbar la instalación completa.
  await Promise.all(
    PRECACHE_PAGES.map(async (url) => {
      try {
        const response = await fetch(url, { cache: 'reload' });
        if (!response.ok) return;
        const html = await response.clone().text();
        (html.match(NEXT_ASSET_RE) || []).forEach((asset) => discovered.add(asset));
        await pages.put(url, response);
      } catch (error) {
        console.warn('[sw] No se pudo precargar', url, error);
      }
    })
  );

  await Promise.all(
    [...discovered].map((url) =>
      assets.add(url).catch((error) => console.warn('[sw] No se pudo precargar', url, error))
    )
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith('tlaxgo-') && name !== PAGES_CACHE && name !== ASSETS_CACHE)
            .map((name) => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isCacheable(response) {
  return response && response.status === 200 && response.type === 'basic';
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Solo GET del mismo origen. Firebase, Overpass y los mosaicos del mapa van directo.
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname === '/sw.js' || url.pathname.startsWith('/_next/webpack-hmr')) return;

  // 1. Navegación: red primero, luego copia guardada, luego página offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (isCacheable(response)) {
            const copy = response.clone();
            caches.open(PAGES_CACHE).then((cache) => cache.put(url.pathname, copy));
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(PAGES_CACHE);
          return (
            (await cache.match(url.pathname)) ||
            (await caches.match(OFFLINE_URL)) ||
            new Response('Sin conexión', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
          );
        })
    );
    return;
  }

  // 2. Payload RSC de navegaciones del cliente: red primero, sin guardar.
  if (url.searchParams.has('_rsc')) return;

  // 3. Archivos de Next con hash en el nombre: inmutables, caché primero.
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (isCacheable(response)) {
              const copy = response.clone();
              caches.open(ASSETS_CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          })
      )
    );
    return;
  }

  // 4. Resto de estáticos (imágenes de /public, iconos, fuentes): caché y actualización en segundo plano.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (isCacheable(response)) {
            const copy = response.clone();
            caches.open(ASSETS_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached || new Response('', { status: 408, statusText: 'Offline' }));
      return cached || network;
    })
  );
});
