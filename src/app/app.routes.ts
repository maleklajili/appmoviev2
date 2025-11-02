import { Routes } from '@angular/router';
import { roleGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // Pages publiques
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then(m => m.LoginPage)
  },
  {
    path: 'register',
    loadComponent: () => import('./register/register.page').then(m => m.RegisterPage)
  },

  // Pages utilisateurs avec tabs
  {
    path: 'home',
    canActivate: [roleGuard],
    data: { role: 'user' },
    loadComponent: () => import('./home/home.page').then(m => m.HomePage),
    children: [
      { 
        path: 'playlist',
        loadComponent: () => import('./playlist/playlist.page').then(m => m.PlaylistPage)
      },
      { 
        path: 'favorites',
        loadComponent: () => import('./favorites/favorites.page').then(m => m.FavoritesPage)
      },
      { 
        path: 'matching',
        loadComponent: () => import('./matching/matching.page').then(m => m.MatchingPage)
      },
      { 
        path: 'profile',
        loadComponent: () => import('./profile/profile.page').then(m => m.ProfilePage)
      },
      // Tab par défaut
      { path: '', redirectTo: 'playlist', pathMatch: 'full' }
    ]
  },

  // User profile view (outside tabs)
  {
    path: 'user-profile/:email',
    canActivate: [roleGuard],
    data: { role: 'user' },
    loadComponent: () => import('./user-profile/user-profile.page').then(m => m.UserProfilePage)
  },

  // Pages admin
  {
    path: 'admin',
    canActivate: [roleGuard],
    data: { role: 'admin' },
    loadComponent: () => import('./admin/admin.page').then(m => m.AdminPage)
  },

  // Redirection pour tout le reste
  { path: '**', redirectTo: 'login' }
];
