import { Component } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonInput,
  IonButton, IonItem, IonLabel, IonGrid, IonRow, IonCol,
  IonButtons, AlertController,IonIcon
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { AuthService } from '../services/auth';
import { UserRegistration } from '../models/user.model';
import { logoIonic } from 'ionicons/icons';

@Component({
  selector: 'app-register',
  standalone: true,
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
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
    IonGrid,
    IonRow,
    IonCol,
    IonButtons,
    IonIcon 
  ]
})
export class RegisterPage {
  firstName = '';
  lastName = '';
  age: number | null = null;
  email = '';
  password = '';
  photo: string | null = null;

  constructor(
    private authService: AuthService,
    private router: Router,
    private location: Location,
    private alertCtrl: AlertController
  ) {}

  async showAlert(header: string, message: string) {
    const alert = await this.alertCtrl.create({
      header,
      message,
      buttons: ['OK'],
      cssClass: 'custom-alert'
    });
    await alert.present();
  }

  async takePhoto() {
    const image = await Camera.getPhoto({
      quality: 80,
      allowEditing: true,
      resultType: CameraResultType.Base64,
      source: CameraSource.Camera
    });
    this.photo = 'data:image/jpeg;base64,' + image.base64String;
  }

  async register() {
    if (!this.photo) {
      await this.showAlert('Erreur', 'Prenez une photo avant de continuer.');
      return;
    }

    const userReg: UserRegistration = {
      firstName: this.firstName,
      lastName: this.lastName,
      age: this.age!,
      email: this.email,
      password: this.password
    };

    try {
      await this.authService.register(userReg, this.photo);
      await this.showAlert('Succès', 'Inscription réussie !');
      this.location.back(); // revenir à la page précédente
    } catch (err: any) {
      await this.showAlert('Erreur', ' ' + (err?.message || err));
    }
  }

  goBack() {
    this.location.back(); 
  }
}
