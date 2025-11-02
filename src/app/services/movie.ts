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
    
    const moviesMap = new Map<string, Movie>();
    
    Object.entries(snap.val()).forEach(([id, movie]: any) => {
      // Utiliser l'ID Firebase comme identifiant unique
      if (!moviesMap.has(id)) {
        moviesMap.set(id, { id, ...movie });
      }
    });
    
    return Array.from(moviesMap.values());
  }

  async getPlaylist(): Promise<Movie[]> {
    return this.getAllMovies();
  }

  async getFavorites(): Promise<Movie[]> {
    const user = this.authService.getCurrentUser();
    if (!user) return [];
    const snap = await get(ref(database, `users/${user.uid}/favorites`));
    if (!snap.exists()) return [];
    
    // Utiliser un Set pour éviter les doublons basés sur l'ID du film
    const moviesMap = new Map<string, Movie>();
    
    Object.entries(snap.val()).forEach(([key, movie]: any) => {
      const movieId = movie.id || key; // Utiliser l'ID du film si disponible, sinon la clé Firebase
      if (!moviesMap.has(movieId)) {
        moviesMap.set(movieId, { ...movie, id: movieId });
      }
    });
    
    return Array.from(moviesMap.values());
  }

  async toggleFavorite(movie: Movie) {
    const user = this.authService.getCurrentUser();
    if (!user) throw new Error('Utilisateur non connecté');

    const favoritesRef = ref(database, `users/${user.uid}/favorites`);
    const snap = await get(favoritesRef);

    let existingEntryKey: string | null = null;

    if (snap.exists()) {
      const entries = Object.entries(snap.val()) as [string, any][];
      // Trouver le film basé sur son ID original, pas la clé Firebase
      const found = entries.find(([key, m]) => {
        const movieId = m.id || key;
        return movieId === movie.id;
      });
      if (found) existingEntryKey = found[0];
    }

    if (existingEntryKey) {
      await remove(ref(database, `users/${user.uid}/favorites/${existingEntryKey}`));
    } else {
      const newRef = push(favoritesRef);
      await set(newRef, { ...movie });
    }

    return await this.getFavorites();
  }
}
