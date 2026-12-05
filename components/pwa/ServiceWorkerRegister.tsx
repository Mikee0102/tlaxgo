'use client';

import { useEffect } from 'react';

/**
 * Registra /sw.js solo en producción. En desarrollo el SW cachearía los
 * chunks de Next (que cambian en cada guardado) y provocaría recargas raras,
 * así que además se desregistra cualquier SW que haya quedado de antes.
 */
export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    if (process.env.NODE_ENV !== 'production') {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        registrations.forEach((registration) => registration.unregister());
      });
      return;
    }

    let registration: ServiceWorkerRegistration | null = null;

    const checkForUpdates = () => {
      if (navigator.onLine && registration) {
        registration.update().catch((error) => {
          console.error('Falló la comprobación de actualizaciones:', error);
        });
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') checkForUpdates();
    };

    const registerSW = () => {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((serviceWorkerRegistration) => {
          registration = serviceWorkerRegistration;
        })
        .catch((error) => {
          console.error('Falló el registro del Service Worker:', error);
        });
    };

    window.addEventListener('online', checkForUpdates);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (document.readyState === 'complete') {
      registerSW();
    } else {
      window.addEventListener('load', registerSW, { once: true });
    }

    return () => {
      window.removeEventListener('load', registerSW);
      window.removeEventListener('online', checkForUpdates);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return null;
}
