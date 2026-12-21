import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../features/auth/services/auth.service';

export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    if (authService.isProfessor()) {
      return router.createUrlTree(['/dashboard']);
    }
    if (authService.isAluno()) {
      return router.createUrlTree(['/meu-perfil']);
    }
    return router.createUrlTree(['/']);
  }

  return true;
};
