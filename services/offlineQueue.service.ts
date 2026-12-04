import { favoritesService } from '@/services/favorites.service';
import { itineraryService, ItineraryInput } from '@/services/itinerary.service';
import type { Itinerary } from '@/types/itinerary';

/**
 * Cola de acciones hechas sin conexión.
 *
 * Firestore (con persistencia en IndexedDB) guarda las escrituras offline, pero
 * la promesa de `addDoc`/`setDoc` no se resuelve hasta que el servidor confirma,
 * así que la interfaz se quedaría esperando. Por eso encolamos aquí la acción,
 * respondemos al instante en la UI y la subimos al reconectar.
 *
 * Todas las acciones de itinerarios pasan por `itineraryService`, de modo que
 * escriben exactamente en las mismas rutas que la app en línea
 * (`itineraries/{id}` y `users/{uid}/itinerary_favorites/{id}`).
 */

type PendingPayloads = {
  ADD_FAVORITE: { placeId: string; placeData?: Record<string, unknown> };
  REMOVE_FAVORITE: { placeId: string };
  CREATE_ITINERARY: { itinerary: ItineraryInput };
  UPDATE_ITINERARY: { itineraryId: string; itinerary: Partial<Itinerary> };
  TOGGLE_ITINERARY_FAVORITE: { itineraryId: string; currentStatus: boolean };
};

export type PendingActionType = keyof PendingPayloads;

export type PendingAction = {
  [K in PendingActionType]: {
    id: string;
    type: K;
    userId: string;
    payload: PendingPayloads[K];
    createdAt: string;
  };
}[PendingActionType];

type NewPendingAction = {
  [K in PendingActionType]: { type: K; userId: string; payload: PendingPayloads[K] };
}[PendingActionType];

const QUEUE_KEY = 'tlaxgo_offline_queue_v1';
export const QUEUE_EVENT = 'tlaxgo-queue-updated';

const notifyQueueUpdated = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(QUEUE_EVENT));
  }
};

/** Ejecuta una acción contra Firestore usando los servicios normales. */
async function runAction(item: PendingAction) {
  switch (item.type) {
    case 'ADD_FAVORITE':
      return favoritesService.addFavorite(item.userId, item.payload.placeId, item.payload.placeData);
    case 'REMOVE_FAVORITE':
      return favoritesService.removeFavorite(item.userId, item.payload.placeId);
    case 'CREATE_ITINERARY':
      return itineraryService.createFullItinerary(item.userId, item.payload.itinerary);
    case 'UPDATE_ITINERARY':
      return itineraryService.updateFullItinerary(item.payload.itineraryId, item.payload.itinerary);
    case 'TOGGLE_ITINERARY_FAVORITE':
      return itineraryService.toggleFavorite(
        item.userId,
        item.payload.itineraryId,
        item.payload.currentStatus
      );
  }
}

let flushing: Promise<{ synced: number; remaining: number }> | null = null;

export const offlineQueueService = {
  getQueue(): PendingAction[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw: PendingAction[] = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
      // Compatibilidad: versiones anteriores guardaban el itinerario directo en payload.
      return raw.map((item) =>
        item.type === 'CREATE_ITINERARY' && !('itinerary' in (item.payload ?? {}))
          ? { ...item, payload: { itinerary: item.payload as unknown as ItineraryInput } }
          : item
      );
    } catch {
      return [];
    }
  },

  enqueue(action: NewPendingAction): PendingAction {
    const queue = this.getQueue();
    const newItem = {
      ...action,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
    } as PendingAction;
    queue.push(newItem);
    this.saveQueue(queue);
    return newItem;
  },

  saveQueue(queue: PendingAction[]) {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
    notifyQueueUpdated();
  },

  /**
   * Intenta la acción en línea; si no hay red (o falla por red), la encola.
   * Devuelve `'synced'` o `'queued'` para que la UI pueda informarlo.
   */
  async runOrEnqueue(action: NewPendingAction): Promise<'synced' | 'queued'> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      this.enqueue(action);
      return 'queued';
    }
    try {
      await runAction({ ...action, id: 'inline', createdAt: '' } as PendingAction);
      return 'synced';
    } catch (err) {
      const code = (err as { code?: string })?.code;
      // Errores de permisos o validación no se arreglan reintentando.
      if (code === 'permission-denied' || code === 'invalid-argument') throw err;
      console.warn('Sin conexión estable, la acción se subirá después:', err);
      this.enqueue(action);
      return 'queued';
    }
  },

  /**
   * Sube las acciones pendientes. Si se indica `userId`, solo procesa las de esa
   * cuenta (las de otra sesión necesitan sus propios permisos y se conservan).
   */
  async flushQueue(userId?: string): Promise<{ synced: number; remaining: number }> {
    if (typeof window === 'undefined' || !navigator.onLine) {
      return { synced: 0, remaining: this.getQueue().length };
    }
    // Evita dos sincronizaciones simultáneas (evento online + cambio de sesión).
    if (flushing) return flushing;

    flushing = (async () => {
      const queue = this.getQueue();
      if (queue.length === 0) return { synced: 0, remaining: 0 };

      const failed: PendingAction[] = [];
      let synced = 0;

      for (const item of queue) {
        if (userId && item.userId !== userId) {
          failed.push(item);
          continue;
        }
        try {
          await runAction(item);
          synced += 1;
        } catch (err) {
          console.error('Error sincronizando acción pendiente, se reintentará luego:', err);
          failed.push(item);
        }
      }

      // Conserva lo que se haya encolado mientras sincronizábamos.
      const processedIds = new Set(queue.map((item) => item.id));
      const addedMeanwhile = this.getQueue().filter((item) => !processedIds.has(item.id));
      const remaining = [...failed, ...addedMeanwhile];
      this.saveQueue(remaining);
      return { synced, remaining: remaining.length };
    })();

    try {
      return await flushing;
    } finally {
      flushing = null;
    }
  },
};
