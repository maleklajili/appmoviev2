import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonContent, IonList, IonItem, IonLabel, IonImg, IonHeader, IonToolbar, IonTitle } from '@ionic/angular/standalone';
import { AuthService } from '../services/auth';
import { UserService } from '../services/user';
import { User } from '../models/user.model';

interface Match {
  user: User;
  commonFavorites: number;
  matchRate: number;
}

@Component({
  selector: 'app-matching',
  standalone: true,
  templateUrl: './matching.page.html',
  styleUrls: ['./matching.page.scss'],
  imports: [
    CommonModule,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonImg,
    IonHeader,
    IonToolbar,
    IonTitle
  ]
})
export class MatchingPage {
  currentUser!: User;
  matches: Match[] = [];

  constructor(private authService: AuthService, private userService: UserService) {}

  async ionViewWillEnter() {
    this.currentUser = this.authService.getCurrentUser()!;
    const allUsers = await this.userService.getAllUsers();

    const currentFavorites = Array.isArray(this.currentUser.favorites)
      ? this.currentUser.favorites
      : Object.values(this.currentUser.favorites || []);

    this.matches = allUsers
      .filter(user => user.email !== this.currentUser.email)
      .map(user => {
        const otherFavorites = Array.isArray(user.favorites)
          ? user.favorites
          : Object.values(user.favorites || []);

        let commonFavorites = 0;

        currentFavorites.forEach(favCurrent => {
          const favCurrentCategories = (favCurrent as any).genre || [];

          const hasCommon = otherFavorites.some(favOther => {
            const favOtherCategories = (favOther as any).genre || [];
            return favOtherCategories.some((cat: string) => favCurrentCategories.includes(cat));
          });

          if (hasCommon) commonFavorites++;
        });

        const matchRate = (commonFavorites / (currentFavorites.length || 1)) * 100;
        return { user, commonFavorites, matchRate };
      })
      .filter(m => m.matchRate >= 75);
  }
}
