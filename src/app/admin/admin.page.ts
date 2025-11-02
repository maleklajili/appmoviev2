import { Component } from '@angular/core';
import { ref, set, get, push, update } from 'firebase/database';
import { database } from '../../main';
import { AuthService } from '../services/auth';
import { HttpClient } from '@angular/common/http';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonItem,
  IonLabel, IonInput, IonButton, IonList, IonItemDivider,
  IonImg, IonSegment, IonSegmentButton, IonCard, IonSelect, IonSelectOption,
  IonCardHeader, IonCardContent, IonIcon, IonBadge,
  AlertController, ToastController
} from "@ionic/angular/standalone";
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Movie } from '../models/movie.model';
import { User } from '../models/user.model';
import { addIcons } from 'ionicons';
import {
  shieldCheckmark,
  film,
  people,
  checkmarkCircle,
  filmOutline,
  peopleOutline,
  personCircleOutline,
  addCircle,
  textOutline,
  documentTextOutline,
  imageOutline,
  pricetagsOutline,
  addCircleOutline,
  cloudDownloadOutline,
  library,
  funnelOutline,
  star,
  peopleCircle,
  mailOutline,
  person,
  heart,
  closeCircle,
  mail,
  calendar,
  shield,
  logOutOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-admin',
  standalone: true,
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  imports: [
    IonCard, IonHeader, IonToolbar, IonTitle, IonContent, IonItem,
    IonLabel, IonInput, IonButton, IonList, FormsModule, CommonModule,
    IonItemDivider, IonImg, IonSegment, IonSegmentButton, IonSelect, IonSelectOption,
    IonCardHeader, IonCardContent, IonIcon, IonBadge
  ]
})
export class AdminPage {
  currentTab: 'movies' | 'users' | 'profile' = 'movies';
  newMovie: any = { 
    title: '', 
    description: '', 
    imageUrl: '', 
    genreString: '',
    genre: [],
    rating: 0,
    year: new Date().getFullYear()
  };
  movies: Movie[] = [];
  filteredMovies: Movie[] = [];
  users: User[] = [];
  categories: string[] = [];
  selectedCategory: string = '';
  loading = false;

  constructor(
    private authService: AuthService,
    private http: HttpClient,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {
    addIcons({
      shieldCheckmark, film, people, checkmarkCircle, filmOutline, peopleOutline,
      personCircleOutline, addCircle, textOutline, documentTextOutline, imageOutline,
      pricetagsOutline, addCircleOutline, cloudDownloadOutline, library, funnelOutline,
      star, peopleCircle, mailOutline, person, heart, closeCircle, mail, calendar,
      shield, logOutOutline
    });
    this.loadUsers();
    this.loadMovies();
  }

  get activeUsersCount(): number {
    return this.users.filter(u => u.active).length;
  }

  async showAlert(header: string, message: string) {
    const alert = await this.alertCtrl.create({
      header,
      message,
      buttons: ['OK'],
      cssClass: 'custom-alert'
    });
    await alert.present();
  }

  async showToast(message: string, color: 'success' | 'danger' = 'success') {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2000,
      color,
      position: 'top'
    });
    await toast.present();
  }

  switchTab(tab: any) {
    if (tab === 'movies' || tab === 'users' || tab === 'profile') {
      this.currentTab = tab;
    }
  }

  // 🔹 Charger films depuis Firebase et mettre à jour catégories
  async loadMovies() {
    const snapshot = await get(ref(database, 'movies'));
    this.movies = snapshot.exists()
      ? Object.entries(snapshot.val()).map(([id, movie]: any) => ({ id, ...movie }))
      : [];

    // Extraire toutes les catégories uniques
    const allGenres: string[] = [];
    this.movies.forEach(movie => {
      if (Array.isArray(movie.genre)) {
        movie.genre.forEach(g => {
          if (g && !allGenres.includes(g)) allGenres.push(g);
        });
      }
    });

    this.categories = allGenres.sort();
    this.filterMovies();
  }

  // 🔹 Ajouter un film
  async addMovie() {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
      await this.showAlert('Erreur', 'Seul l\'admin peut ajouter des films.');
      return;
    }
    if (!this.newMovie.title || !this.newMovie.description) {
      await this.showAlert('Erreur', 'Remplissez tous les champs du film.');
      return;
    }

    // Convertir genreString en tableau
    const genres = this.newMovie.genreString
      ? this.newMovie.genreString.split(',').map((g: string) => g.trim()).filter((g: string) => g.length > 0)
      : [];

    // Si imageUrl vide, mettre image par défaut
    const imageUrl = this.newMovie.imageUrl || '/assets/default-movie.jpg';

    // Créer l'objet film propre
    const movieToAdd: any = {
      title: this.newMovie.title,
      description: this.newMovie.description,
      imageUrl: imageUrl,
      genre: genres,
      rating: this.newMovie.rating || 0,
      year: this.newMovie.year || new Date().getFullYear()
    };

    const newMovieRef = push(ref(database, 'movies'));
    await set(newMovieRef, movieToAdd);
    await this.showToast('Film ajouté avec succès !', 'success');

    // Réinitialiser le formulaire
    this.newMovie = { 
      title: '', 
      description: '', 
      imageUrl: '', 
      genreString: '',
      genre: [],
      rating: 0,
      year: new Date().getFullYear()
    };
    await this.loadMovies();
  }

  // 🔹 Importer films top depuis API
  async importTopMovies() {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
      await this.showAlert('Erreur', 'Seul l\'admin peut importer des films.');
      return;
    }
    this.loading = true;

    const url = 'https://movie-database-api1.p.rapidapi.com/list_movies.json?limit=20&page=1&quality=all&genre=all&minimum_rating=0&query_term=0&sort_by=date_added&order_by=desc&with_rt_ratings=false';
    const headers = {
      'X-Rapidapi-Key': 'c87fd505dbmsh85b21df94d2d62dp18f825jsn52af97d97ef8',
      'X-Rapidapi-Host': 'movie-database-api1.p.rapidapi.com'
    };

    this.http.get<any>(url, { headers }).subscribe({
      next: async (res) => {
        const movies = res.data?.movies || [];
        for (const movie of movies) {
          const newRef = push(ref(database, 'movies'));
          await set(newRef, {
            title: movie.title,
            description: movie.description || movie.summary || 'Aucune description disponible',
            imageUrl: movie.large_cover_image || movie.medium_cover_image || '/assets/default-movie.jpg',
            rating: movie.rating,
            genre: movie.genres || []
          });
        }
        await this.showToast('Films importés avec succès !', 'success');
        await this.loadMovies();
        this.loading = false;
      },
      error: async (err) => {
        console.error(err);
        await this.showAlert('Erreur', 'Erreur lors de l\'importation des films.');
        this.loading = false;
      }
    });
  }

  // 🔹 Filtrer films selon catégorie
  filterMovies() {
    const seenIds = new Set<string>();
    
    this.filteredMovies = this.movies.filter(movie => {
      // Éliminer les doublons
      if (movie.id && seenIds.has(movie.id)) return false;
      if (movie.id) seenIds.add(movie.id);
      
      if (!movie.genre || movie.genre.length === 0) return !this.selectedCategory;
      return this.selectedCategory
        ? movie.genre.some(g => g === this.selectedCategory)
        : true;
    });
  }

  trackByMovieId(index: number, movie: any): string {
    return movie.id || index.toString();
  }

  // 🔹 Charger utilisateurs
  async loadUsers() {
    const snapshot = await get(ref(database, 'users'));
    this.users = snapshot.exists()
      ? Object.entries(snapshot.val()).map(([uid, val]: any) => ({ uid, ...val }))
      : [];
  }

  // 🔹 Activer / désactiver utilisateur
  async toggleUserActive(user: any) {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
      await this.showAlert('Erreur', 'Seul l\'admin peut modifier le statut des utilisateurs.');
      return;
    }
    const newStatus = !user.active;
    await update(ref(database, `users/${user.uid}`), { active: newStatus });
    await this.showToast(`Utilisateur ${user.firstName} ${newStatus ? 'activé' : 'désactivé'} !`);
    await this.loadUsers();
  }

  // 🔹 Profil admin
  get adminProfile() {
    return this.authService.getCurrentUser();
  }

  // 🔹 Logout avec toast
  async logout() {
    await this.authService.logout();
    await this.showToast('Vous êtes déconnecté avec succès !', 'success');
    window.location.href = '/login';
  }
}
