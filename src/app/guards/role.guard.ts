import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth';

// Guard pour vérifier si l'utilisateur est connecté
export const roleGuard: CanActivateFn = () => {
  const router = inject(Router);
  const authService = inject(AuthService);

  const currentUser = authService.getCurrentUser();

  if (!currentUser) {
    // Si pas connecté → redirection vers login
    router.navigate(['/login']);
    return false;
  }

  // ✅ Utilisateur connecté → accès autorisé
  return true;
};
