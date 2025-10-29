import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const router = inject(Router);
  const authService = inject(AuthService);

  // Récupérer l'utilisateur connecté depuis le localStorage
  const currentUser = authService.getCurrentUser();

  // Si aucun utilisateur connecté → rediriger vers login
  if (!currentUser) {
    router.navigate(['/login']);
    return false;
  }

  // Récupérer le rôle requis depuis la route
  const requiredRole = route.data?.['role'];

  // Vérification du rôle
  if (requiredRole && currentUser.role !== requiredRole) {
    alert(` Accès refusé — rôle requis : ${requiredRole}`);

    // Redirection selon le rôle réel
    if (currentUser.role === 'admin') {
      router.navigate(['/admin']);
    } else {
      router.navigate(['/home']);
    }

    return false;
  }

  //  accès autorisé
  return true;
};
