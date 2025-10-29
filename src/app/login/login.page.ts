import { Component, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonInput,
  IonButton, IonItem, IonLabel, ToastController, AlertController, IonRow, IonCol, IonGrid
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonInput,
    IonButton,
    IonItem,
    IonLabel,
    IonRow,
    IonCol,
    IonGrid
  ]
})
export class LoginPage {
  email = '';
  password = '';

  @ViewChild('emailInput') emailInput!: ElementRef<HTMLInputElement>;

  constructor(
    private auth: AuthService,
    private router: Router,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {}

  ionViewDidEnter() {
    setTimeout(() => this.emailInput?.nativeElement.focus(), 300);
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

  async login() {
    try {
      (document.activeElement as HTMLElement | null)?.blur();
      const user = await this.auth.login(this.email, this.password);
      if (!user) {
        await this.showAlert('Erreur', ' Utilisateur non trouvé');
        return;
      }

      await this.showToast('Connexion réussie !', 'success');

      if (user.role === 'admin') this.router.navigate(['/admin']);
      else this.router.navigate(['/home']);
    } catch (err: any) {
      await this.showAlert('Erreur', ' ' + (err?.message || err));
    }
  }

  // 🔹 Rediriger vers la page d'inscription
  goToRegister() {
    this.router.navigate(['/register']);
  }
}
