import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonTabs, IonTabBar, IonTabButton, IonLabel, IonIcon, IonRouterOutlet, IonImg,IonCard, IonCardContent } from '@ionic/angular/standalone';
import { RouterModule } from '@angular/router';
import { heart, list, person } from 'ionicons/icons';
import { AuthService } from '../services/auth';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  imports: [
    CommonModule,
    RouterModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonTabs,
    IonTabBar,
    IonTabButton,
    IonLabel,
    IonIcon,
    IonRouterOutlet,
    IonImg,
    IonCardContent,
    IonCard 
]
})
export class HomePage {
  user: any = null;

  // icônes pour tabs
  heart = heart;
  list = list;
  person = person;

  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.user = this.authService.getCurrentUser();
  }
}
