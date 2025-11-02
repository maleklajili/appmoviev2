import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { 
  IonContent, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonButton, 
  IonImg, 
  IonIcon,
  IonBadge,
  IonFab,
  IonFabButton,
  ToastController,
  AlertController 
} from '@ionic/angular/standalone';
import { AuthService } from '../services/auth';
import { UserService } from '../services/user';
import { CameraService } from '../services/camera.service';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { 
  personCircleOutline, 
  mailOutline, 
  calendarOutline, 
  heartOutline, 
  listOutline, 
  logOutOutline,
  shieldCheckmark,
  person,
  camera,
  images
} from 'ionicons/icons';

@Component({
  selector: 'app-profile',
  standalone: true,
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  imports: [
    CommonModule, 
    IonContent, 
    IonHeader, 
    IonToolbar, 
    IonTitle, 
    IonButton, 
    IonImg,
    IonIcon,
    IonBadge,
    IonFab,
    IonFabButton
  ]
})
export class ProfilePage {
  user: any;

  constructor(
    private auth: AuthService,
    private userService: UserService,
    private cameraService: CameraService,
    private router: Router,
    private toastCtrl: ToastController,
    private alertCtrl: AlertController
  ) {
    addIcons({ 
      personCircleOutline, 
      mailOutline, 
      calendarOutline, 
      heartOutline, 
      listOutline, 
      logOutOutline,
      shieldCheckmark,
      person,
      camera,
      images
    });
  }

  ionViewWillEnter() {
    this.user = this.auth.getCurrentUser();
  }

  async changePhoto() {
    const alert = await this.alertCtrl.create({
      header: 'Changer la photo',
      message: 'Choisissez une option',
      buttons: [
        {
          text: 'Prendre une photo',
          handler: async () => {
            await this.takePhotoFromCamera();
          }
        },
        {
          text: 'Choisir de la galerie',
          handler: async () => {
            await this.selectFromGallery();
          }
        },
        {
          text: 'Annuler',
          role: 'cancel'
        }
      ]
    });
    await alert.present();
  }

  async takePhotoFromCamera() {
    const photoUrl = await this.cameraService.takePhotoFromCamera();
    if (photoUrl) {
      await this.updateUserPhoto(photoUrl);
    }
  }

  async selectFromGallery() {
    const photoUrl = await this.cameraService.selectFromGallery();
    if (photoUrl) {
      await this.updateUserPhoto(photoUrl);
    }
  }

  async updateUserPhoto(photoUrl: string) {
    try {
      // Mettre à jour la photo dans Firebase
      await this.userService.updateUser(this.user.email, { photo: photoUrl });
      
      // Mettre à jour localement
      this.user.photo = photoUrl;
      
      // Mettre à jour dans le localStorage
      const currentUser = this.auth.getCurrentUser();
      if (currentUser) {
        currentUser.photo = photoUrl;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
      }

      const toast = await this.toastCtrl.create({
        message: 'Photo mise à jour avec succès !',
        duration: 2000,
        color: 'success',
        position: 'top',
        icon: 'camera'
      });
      await toast.present();
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la photo:', error);
      const toast = await this.toastCtrl.create({
        message: 'Erreur lors de la mise à jour de la photo',
        duration: 2000,
        color: 'danger',
        position: 'top'
      });
      await toast.present();
    }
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
