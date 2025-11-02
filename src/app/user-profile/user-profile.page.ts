import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButton,
  IonImg,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  IonBackButton,
  IonButtons
} from '@ionic/angular/standalone';
import { User } from '../models/user.model';
import { UserService } from '../services/user';
import { MovieService } from '../services/movie';
import { Movie } from '../models/movie.model';
import { addIcons } from 'ionicons';
import { arrowBack, heart, film } from 'ionicons/icons';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  templateUrl: './user-profile.page.html',
  styleUrls: ['./user-profile.page.scss'],
  imports: [
    CommonModule,
    IonContent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButton,
    IonImg,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonIcon,
    IonBackButton,
    IonButtons
  ]
})
export class UserProfilePage implements OnInit {
  user: User | null = null;
  userFavorites: Movie[] = [];
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService,
    private movieService: MovieService
  ) {
    addIcons({ arrowBack, heart, film });
  }

  async ngOnInit() {
    const userEmail = this.route.snapshot.paramMap.get('email');
    if (userEmail) {
      await this.loadUserProfile(userEmail);
    }
  }

  async loadUserProfile(email: string) {
    try {
      const allUsers = await this.userService.getAllUsers();
      this.user = allUsers.find(u => u.email === email) || null;

      if (this.user) {
        // Load user's favorites
        await this.loadUserFavorites();
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
    } finally {
      this.loading = false;
    }
  }

  async loadUserFavorites() {
    if (!this.user) return;

    try {
      // Get the user's favorites array
      const favorites = Array.isArray(this.user.favorites)
        ? this.user.favorites
        : Object.values(this.user.favorites || {});

      // Éliminer les doublons basés sur l'ID
      const seenIds = new Set<string>();
      this.userFavorites = (favorites as Movie[]).filter(movie => {
        if (!movie.id) return true;
        if (seenIds.has(movie.id)) return false;
        seenIds.add(movie.id);
        return true;
      });
    } catch (error) {
      console.error('Error loading favorites:', error);
      this.userFavorites = [];
    }
  }

  goBack() {
    this.router.navigate(['/home/matching']);
  }

  getGenresString(movie: any): string {
    if (movie.genre && Array.isArray(movie.genre)) {
      return movie.genre.join(', ');
    }
    return 'N/A';
  }

  trackByMovieId(index: number, movie: any): string {
    return movie.id || index.toString();
  }
}
