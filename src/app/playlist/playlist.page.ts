import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonImg,
  IonIcon,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonCard,
  IonCardContent,
  IonButton
} from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { MovieService } from '../services/movie';
import { Movie } from '../models/movie.model';
import { addIcons } from 'ionicons';
import { filmOutline, funnelOutline, pricetagOutline, star, heart, heartOutline } from 'ionicons/icons';

@Component({
  selector: 'app-playlist',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonImg,
    IonIcon,
    IonSearchbar,
    IonSelect,
    IonSelectOption,
    IonCard,
    IonCardContent,
    IonButton
  ],
  templateUrl: './playlist.page.html',
  styleUrls: ['./playlist.page.scss']
})
export class PlaylistPage implements OnInit {
  playlist: Movie[] = [];
  filteredPlaylist: Movie[] = [];
  favorites: Movie[] = [];
  categories: string[] = [];
  selectedCategory: string = '';
  searchTerm: string = '';

  constructor(private movieService: MovieService) {
    addIcons({ filmOutline, funnelOutline, pricetagOutline, star, heart, heartOutline });
  }

  async ngOnInit() {
    await this.loadPlaylist();
    await this.loadFavorites();
  }

  async loadPlaylist() {
    this.playlist = await this.movieService.getPlaylist();

    // 🔹 Récupération de tous les genres et suppression des doublons
    const allGenres: string[] = this.playlist
      .map((m: Movie) => Array.isArray(m.genre) ? m.genre : [])
      .reduce((acc: string[], curr: string[]) => acc.concat(curr), [])
      .filter((g: unknown): g is string => typeof g === 'string' && g.trim().length > 0);

    this.categories = Array.from(new Set(allGenres)).sort();

    // 🔹 Supprime les doublons dans la playlist
    const seenIds = new Set<string>();
    this.filteredPlaylist = this.playlist.filter((movie: Movie) => {
      if (!movie.id) return false;
      if (seenIds.has(movie.id)) return false;
      seenIds.add(movie.id);
      return true;
    });
  }

  async loadFavorites() {
    this.favorites = await this.movieService.getFavorites();
  }

  isFavorite(movie: Movie): boolean {
    return this.favorites.some((fav: Movie) => fav.id === movie.id);
  }

  async toggleFavorite(movie: Movie) {
    this.favorites = await this.movieService.toggleFavorite(movie);
  }

  filterMovies() {
    const seenIds = new Set<string>();

    this.filteredPlaylist = this.playlist.filter((movie: Movie) => {
      if (!movie.id) return false;

      // 🔹 Filtrage par catégorie
      const matchesCategory = this.selectedCategory
        ? movie.genre?.includes(this.selectedCategory)
        : true;

      // 🔹 Filtrage par terme de recherche
      const matchesSearch = movie.title
        .toLowerCase()
        .includes(this.searchTerm.toLowerCase());

      // 🔹 Supprime les doublons
      if (matchesCategory && matchesSearch) {
        if (seenIds.has(movie.id)) return false;
        seenIds.add(movie.id);
        return true;
      }

      return false;
    });
  }

  trackByMovieId(index: number, movie: Movie): string {
    return movie.id || index.toString();
  }
}
