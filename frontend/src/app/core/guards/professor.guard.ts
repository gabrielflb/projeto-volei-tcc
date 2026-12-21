import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../features/auth/services/auth.service';

export const professorGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  }

  if (authService.isProfessor()) {
    return true;
  }

  if (authService.isAluno()) {
    return router.createUrlTree(['/meu-perfil']);
  }

  return router.createUrlTree(['/']);
};
