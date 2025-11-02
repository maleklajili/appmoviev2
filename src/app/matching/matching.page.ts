import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { 
  IonContent, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonBadge, 
  IonButton, 
  IonIcon,
  IonCard,
  IonCardContent,
  IonSpinner,
  IonImg
} from '@ionic/angular/standalone';
import { AuthService } from '../services/auth';
import { UserService } from '../services/user';
import { User } from '../models/user.model';
import { addIcons } from 'ionicons';
import { personCircle, heart, peopleOutline, sparkles, star, thumbsUp, happy, heartOutline, personCircleOutline, film } from 'ionicons/icons';

interface Match {
  user: User;
  commonFavorites: number;
  matchRate: number;
  commonGenres: string[];
  matchLevel: 'excellent' | 'good' | 'fair';
}

@Component({
  selector: 'app-matching',
  standalone: true,
  templateUrl: './matching.page.html',
  styleUrls: ['./matching.page.scss'],
  imports: [
    CommonModule,
    RouterModule,
    IonContent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonBadge,
    IonButton,
    IonIcon,
    IonCard,
    IonCardContent,
    IonSpinner,
    IonImg
  ]
})
export class MatchingPage {
  currentUser!: User;
  matches: Match[] = [];
  loading = true;

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private router: Router
  ) {
    addIcons({ personCircle, heart, peopleOutline, sparkles, star, thumbsUp, happy, heartOutline, personCircleOutline, film });
  }

  async ionViewWillEnter() {
    this.loading = true;
    this.currentUser = this.authService.getCurrentUser()!;
    await this.calculateMatches();
    this.loading = false;
  }

  async calculateMatches() {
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
        const commonGenresSet = new Set<string>();

        currentFavorites.forEach(favCurrent => {
          const favCurrentCategories = (favCurrent as any).genre || [];

          const hasCommon = otherFavorites.some(favOther => {
            const favOtherCategories = (favOther as any).genre || [];
            const commonCats = favOtherCategories.filter((cat: string) => 
              favCurrentCategories.includes(cat)
            );
            
            commonCats.forEach((cat: string) => commonGenresSet.add(cat));
            
            return commonCats.length > 0;
          });

          if (hasCommon) commonFavorites++;
        });

        const matchRate = currentFavorites.length > 0 
          ? (commonFavorites / currentFavorites.length) * 100 
          : 0;
        
        let matchLevel: 'excellent' | 'good' | 'fair';
        if (matchRate >= 75) {
          matchLevel = 'excellent';
        } else if (matchRate >= 50) {
          matchLevel = 'good';
        } else {
          matchLevel = 'fair';
        }

        return {
          user,
          commonFavorites,
          matchRate,
          commonGenres: Array.from(commonGenresSet),
          matchLevel
        };
      })
      .filter(m => m.matchRate >= 30) // Lower threshold to show more matches
      .sort((a, b) => b.matchRate - a.matchRate); // Sort by match rate
  }

  viewUserProfile(userEmail: string) {
    this.router.navigate(['/user-profile', userEmail]);
  }

  getMatchColor(matchLevel: string): string {
    switch (matchLevel) {
      case 'excellent':
        return 'success';
      case 'good':
        return 'warning';
      case 'fair':
        return 'medium';
      default:
        return 'medium';
    }
  }

  getMatchLabel(matchLevel: string): string {
    switch (matchLevel) {
      case 'excellent':
        return 'Excellent Match';
      case 'good':
        return 'Bon Match';
      case 'fair':
        return 'Match Potentiel';
      default:
        return 'Match';
    }
  }
}
