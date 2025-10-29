import { Component } from '@angular/core';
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
  IonButton,
  IonIcon,
 
  ToastController
} from '@ionic/angular/standalone';
import { MovieService } from '../services/movie';

@Component({
  selector: 'app-favorites',
  standalone: true,
  templateUrl: './favorites.page.html',
  styleUrls: ['./favorites.page.scss'],
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonImg,
    IonButton,
    IonIcon
  ]
})
export class FavoritesPage {
  favorites: any[] = [];

  constructor(private movieService: MovieService, private toastCtrl: ToastController) {}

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
}
