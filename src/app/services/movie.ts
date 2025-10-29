import { Injectable } from '@angular/core';
import { ref, get, set, push, remove } from 'firebase/database';
import { database } from '../../main';
import { AuthService } from './auth';
import { Movie } from '../models/movie.model';

@Injectable({ providedIn: 'root' })
export class MovieService {
  constructor(private authService: AuthService) {}

  async getAllMovies(): Promise<Movie[]> {
    const snap = await get(ref(database, 'movies'));
    if (!snap.exists()) return [];
    return Object.entries(snap.val()).map(([id, movie]: any) => ({ id, ...movie }));
  }

  async getPlaylist(): Promise<Movie[]> {
    return this.getAllMovies();
  }

  async getFavorites(): Promise<Movie[]> {
    const user = this.authService.getCurrentUser();
    if (!user) return [];
    const snap = await get(ref(database, `users/${user.uid}/favorites`));
    if (!snap.exists()) return [];
    return Object.entries(snap.val()).map(([key, movie]: any) => ({ id: key, ...movie }));
  }

  async toggleFavorite(movie: Movie) {
    const user = this.authService.getCurrentUser();
    if (!user) throw new Error('Utilisateur non connecté');

    const favoritesRef = ref(database, `users/${user.uid}/favorites`);
    const snap = await get(favoritesRef);

    let existingEntryKey: string | null = null;

    if (snap.exists()) {
      const entries = Object.entries(snap.val()) as [string, any][];
      const found = entries.find(([key, m]) => m.id === movie.id);
      if (found) existingEntryKey = found[0];
    }

    if (existingEntryKey) {
      await remove(ref(database, `users/${user.uid}/favorites/${existingEntryKey}`));
    } else {
      const newRef = push(favoritesRef);
      await set(newRef, { ...movie });
    }

    const updatedSnap = await get(favoritesRef);
    return updatedSnap.exists()
      ? Object.entries(updatedSnap.val()).map(([key, m]: any) => ({ id: key, ...m }))
      : [];
  }
}
