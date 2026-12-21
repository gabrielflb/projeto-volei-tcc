import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../features/auth/services/auth.service';

export const alunoGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  }

  if (authService.isAluno()) {
    return true;
  }

  if (authService.isProfessor()) {
    return router.createUrlTree(['/dashboard']);
  }

  return router.createUrlTree(['/']);
};
