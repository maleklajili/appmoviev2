import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonContent, IonHeader, IonToolbar, IonTitle, IonButton, IonImg, ToastController } from '@ionic/angular/standalone';
import { AuthService } from '../services/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-profile',
  standalone: true,
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  imports: [CommonModule, IonContent, IonHeader, IonToolbar, IonTitle, IonButton, IonImg]
})
export class ProfilePage {
  user: any;

  constructor(
    private auth: AuthService,
    private router: Router,
    private toastCtrl: ToastController
  ) {}

  ionViewWillEnter() {
    this.user = this.auth.getCurrentUser();
  }

  async logout() {
    await this.auth.logout();

    // Afficher le toast de déconnexion
    const toast = await this.toastCtrl.create({
      message: 'Vous êtes déconnecté avec succès !',
      duration: 2000,
      color: 'success',
      position: 'top'
    });
    await toast.present();

    // Rediriger vers login
    this.router.navigate(['/login']);
  }
}
