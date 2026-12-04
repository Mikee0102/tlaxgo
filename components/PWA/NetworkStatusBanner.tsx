'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CloudOff, RefreshCw, X } from 'lucide-react';

import { offlineQueueService, QUEUE_EVENT } from '@/services/offlineQueue.service';
import { useAuth } from '@/providers/auth-provider';

type Notice =
  | { kind: 'offline'; pending: number }
  | { kind: 'syncing'; pending: number }
  | { kind: 'synced'; count: number };

export default function NetworkStatusBanner() {
  const { user } = useAuth();
  const userId = user?.uid;
  const [isOnline, setIsOnline] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const [syncedCount, setSyncedCount] = useState<number | null>(null);
  const [dismissedOffline, setDismissedOffline] = useState(false);

  const refreshPendingCount = useCallback(() => {
    const queue = offlineQueueService.getQueue();
    setPendingCount(userId ? queue.filter((item) => item.userId === userId).length : queue.length);
  }, [userId]);

  // Sube la cola solo cuando hay red Y sesión: sin sesión, Firestore rechazaría las escrituras.
  const syncNow = useCallback(async () => {
    if (!navigator.onLine || !userId) return;
    const { synced } = await offlineQueueService.flushQueue(userId);
    refreshPendingCount();
    if (synced > 0) {
      setSyncedCount(synced);
      setTimeout(() => setSyncedCount(null), 3500);
    }
  }, [refreshPendingCount, userId]);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    refreshPendingCount();

    const handleOnline = () => {
      setIsOnline(true);
      setDismissedOffline(false);
      void syncNow();
    };
    const handleOffline = () => {
      setIsOnline(false);
      setDismissedOffline(false);
      refreshPendingCount();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener(QUEUE_EVENT, refreshPendingCount);

    void syncNow();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener(QUEUE_EVENT, refreshPendingCount);
    };
  }, [refreshPendingCount, syncNow]);

  let notice: Notice | null = null;
  if (!isOnline && !dismissedOffline) notice = { kind: 'offline', pending: pendingCount };
  else if (isOnline && pendingCount > 0 && userId) notice = { kind: 'syncing', pending: pendingCount };
  else if (syncedCount) notice = { kind: 'synced', count: syncedCount };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[2000] flex justify-center px-4">
      <AnimatePresence mode="wait">
        {notice && (
          <motion.div
            key={notice.kind}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto flex items-center gap-3 rounded-full border border-white/10 bg-slate-900/95 py-2 pl-4 pr-2 text-[13px] text-slate-300 backdrop-blur-xl"
          >
            {notice.kind === 'offline' && (
              <>
                <CloudOff className="h-4 w-4 text-amber-300" strokeWidth={1.75} />
                <span>
                  Sin conexión.{' '}
                  <span className="text-slate-500">
                    {notice.pending > 0
                      ? `${notice.pending} cambio${notice.pending === 1 ? '' : 's'} por subir.`
                      : 'Tus cambios se guardarán aquí.'}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setDismissedOffline(true)}
                  aria-label="Ocultar aviso"
                  className="rounded-full p-1.5 text-slate-500 transition-colors hover:bg-white/[0.06] hover:text-slate-200 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </>
            )}

            {notice.kind === 'syncing' && (
              <button type="button" onClick={() => void syncNow()} className="flex items-center gap-3 pr-2 cursor-pointer">
                <RefreshCw className="h-4 w-4 animate-spin text-sky-300" strokeWidth={1.75} />
                <span>
                  Subiendo {notice.pending} cambio{notice.pending === 1 ? '' : 's'}…
                </span>
              </button>
            )}

            {notice.kind === 'synced' && (
              <span className="flex items-center gap-3 pr-2">
                <Check className="h-4 w-4 text-emerald-300" strokeWidth={2} />
                {notice.count === 1 ? 'Se subió 1 cambio.' : `Se subieron ${notice.count} cambios.`}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
