import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { TokenStorageService } from '../services/token-storage.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenStorage = inject(TokenStorageService);
  const router = inject(Router);
  const token = tokenStorage.getToken();

  const isAuthLoginRequest = req.url.includes('/auth/login');
  const isPublicPreCadastro = req.url.includes('/pre-cadastros/publico/');

  const requestToSend =
    token && !isAuthLoginRequest && !isPublicPreCadastro
      ? req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`,
          },
        })
      : req;

  return next(requestToSend).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !isAuthLoginRequest) {
        tokenStorage.clear();
        void router.navigate(['/login']);
      }
      return throwError(() => error);
    }),
  );
};
