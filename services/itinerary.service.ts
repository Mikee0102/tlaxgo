import { db } from '@/lib/firebase/config';
import {
  collection,
  doc,
  addDoc,
  getDocs,
  deleteDoc,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { Itinerary } from '@/types/itinerary';

/**
 * Modelo de datos
 * ----------------
 * - `itineraries/{id}`: catálogo de rutas OFICIALES. Solo los administradores
 *   pueden crear, editar o borrar (ver `firestore.rules`). Todos los usuarios
 *   autenticados pueden leerlo: es el contenido que la app ofrece al turista.
 * - `users/{uid}/itinerary_favorites/{itineraryId}`: los itinerarios que cada
 *   usuario guardó. Es privado: solo su dueño lo lee y lo escribe.
 *
 * Es la única colección de itinerarios de la app; la cola offline
 * (`offlineQueue.service.ts`) también escribe aquí a través de este servicio.
 */
export const ITINERARIES_COLLECTION = 'itineraries';

const itinerariesCollection = collection(db, ITINERARIES_COLLECTION);
const userFavoritesCollection = (userId: string) =>
  collection(db, 'users', userId, 'itinerary_favorites');

// createdAt puede ser string ISO (formulario) o Timestamp (panel admin).
function toMillis(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'string') return new Date(value).getTime() || 0;
  if (typeof (value as { toMillis?: () => number }).toMillis === 'function') {
    return (value as { toMillis: () => number }).toMillis();
  }
  return 0;
}

export type ItineraryInput = Omit<Itinerary, 'id' | 'createdAt' | 'userId' | 'is_favorite'>;

export const itineraryService = {
  async createFullItinerary(userId: string, itineraryData: ItineraryInput) {
    return await addDoc(itinerariesCollection, {
      ...itineraryData,
      userId,
      createdAt: new Date().toISOString(),
    });
  },

  async updateFullItinerary(itineraryId: string, itineraryData: Partial<Itinerary>) {
    const docRef = doc(itinerariesCollection, itineraryId);
    return await updateDoc(docRef, {
      ...itineraryData,
      updatedAt: new Date().toISOString(),
    });
  },

  /**
   * Catálogo oficial + la marca de favorito del usuario actual.
   * Los favoritos se leen solo de la subcolección privada del usuario, así que
   * nunca se mezclan los guardados de una cuenta con los de otra.
   */
  async getItinerariesForUser(userId: string): Promise<Itinerary[]> {
    const [itinerariesSnapshot, favoritesSnapshot] = await Promise.all([
      getDocs(itinerariesCollection),
      getDocs(userFavoritesCollection(userId)),
    ]);
    const favoriteIds = new Set(favoritesSnapshot.docs.map((favorite) => favorite.id));

    const itineraries = itinerariesSnapshot.docs.map((snapshot) => ({
      ...(snapshot.data() as Itinerary),
      id: snapshot.id,
      is_favorite: favoriteIds.has(snapshot.id),
    }));

    return itineraries.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
  },

  /** Solo los itinerarios que este usuario guardó en favoritos. */
  async getUserFavoriteItineraries(userId: string): Promise<Itinerary[]> {
    const itineraries = await this.getItinerariesForUser(userId);
    return itineraries.filter((itinerary) => itinerary.is_favorite);
  },

  async deleteItinerary(itineraryId: string) {
    const docRef = doc(itinerariesCollection, itineraryId);
    return await deleteDoc(docRef);
  },

  async toggleFavorite(userId: string, itineraryId: string, currentStatus: boolean) {
    const favoriteRef = doc(userFavoritesCollection(userId), itineraryId);
    if (currentStatus) {
      return await deleteDoc(favoriteRef);
    }
    return await setDoc(favoriteRef, { createdAt: new Date().toISOString() });
  },
};
