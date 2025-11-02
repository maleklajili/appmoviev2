import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonImg,
  IonButton,
  IonIcon,
  IonCard,
  IonCardContent,
  ToastController
} from '@ionic/angular/standalone';
import { MovieService } from '../services/movie';
import { addIcons } from 'ionicons';
import { heart, heartOutline, pricetagOutline, star, closeCircle, addCircleOutline } from 'ionicons/icons';

@Component({
  selector: 'app-favorites',
  standalone: true,
  templateUrl: './favorites.page.html',
  styleUrls: ['./favorites.page.scss'],
  imports: [
    CommonModule,
    RouterModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonImg,
    IonButton,
    IonIcon,
    IonCard,
    IonCardContent
  ]
})
export class FavoritesPage {
  favorites: any[] = [];

  constructor(private movieService: MovieService, private toastCtrl: ToastController) {
    addIcons({ heart, heartOutline, pricetagOutline, star, closeCircle, addCircleOutline });
  }

  async ngOnInit() {
    this.favorites = await this.movieService.getFavorites();
  }

  async removeFavorite(movie: any) {
    this.favorites = await this.movieService.toggleFavorite(movie);

    const toast = await this.toastCtrl.create({
      message: `${movie.title} retiré des favoris`,
      duration: 2000,
      position: 'top',
      color: 'danger'
    });
    await toast.present();
  }

  trackByMovieId(index: number, movie: any): string {
    return movie.id || index.toString();
  }
}
