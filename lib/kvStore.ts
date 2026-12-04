/**
 * Almacén clave-valor mínimo sobre IndexedDB (sin dependencias).
 * Se usa para guardar respuestas grandes (p. ej. los lugares de Overpass),
 * que no caben con holgura en los ~5 MB de localStorage.
 */
const DB_NAME = 'tlaxgo-cache';
const STORE = 'kv';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function isAvailable() {
  return typeof window !== 'undefined' && 'indexedDB' in window;
}

export async function kvGet<T>(key: string): Promise<T | undefined> {
  if (!isAvailable()) return undefined;
  try {
    const db = await openDb();
    return await new Promise<T | undefined>((resolve, reject) => {
      const request = db.transaction(STORE, 'readonly').objectStore(STORE).get(key);
      request.onsuccess = () => resolve(request.result as T | undefined);
      request.onerror = () => reject(request.error);
    }).finally(() => db.close());
  } catch (error) {
    console.warn('No se pudo leer la caché local:', error);
    return undefined;
  }
}

export async function kvSet<T>(key: string, value: T): Promise<void> {
  if (!isAvailable()) return;
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    }).finally(() => db.close());
  } catch (error) {
    console.warn('No se pudo guardar en la caché local:', error);
  }
}
