import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, of, tap, throwError } from 'rxjs';
import { API_CONFIG } from '../../../core/config/api.config';
import { ALUNOS_MOCK, PROFESSORES_MOCK } from '../../../core/mocks/vpv-mock-data';
import { TokenStorageService } from '../../../core/services/token-storage.service';
import { AuthenticatedUser, LoginRequest, LoginResponse } from '../models/auth.models';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly tokenStorage = inject(TokenStorageService);

  private readonly userSignal = signal<AuthenticatedUser | null>(this.readUserFromStorage());

  readonly currentUser = this.userSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.userSignal() !== null && this.tokenStorage.hasValidToken());
  readonly isProfessor = computed(() =>
    this.userSignal()?.roles.includes('ROLE_PROFESSOR') ?? false,
  );
  readonly isAluno = computed(() =>
    this.userSignal()?.roles.includes('ROLE_ALUNO') ?? false,
  );

  login(credentials: LoginRequest, rememberMe = true): Observable<LoginResponse> {
    const url = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.login}`;

    return this.http.post<LoginResponse>(url, credentials).pipe(
      catchError((err: HttpErrorResponse) => {
        const backendIndisponivel = err.status === 0 || err.status === 404 || err.status >= 502;
        if (backendIndisponivel) {
          const demoResponse = this.tentarLoginDemo(credentials);
          if (demoResponse) {
            return of(demoResponse);
          }
        }
        return throwError(() => err);
      }),
      tap((response) => {
        this.tokenStorage.saveToken(response.accessToken, response.expiresIn, rememberMe);
        this.userSignal.set(this.decodeJwtPayload(response.accessToken));
      }),
    );
  }

  private tentarLoginDemo(credentials: LoginRequest): LoginResponse | null {
    const email = credentials.email.trim().toLowerCase();
    const senha = credentials.password.trim();
    if (senha !== '123456') {
      return null;
    }

    const prof = PROFESSORES_MOCK.find((p) => p.email.toLowerCase() === email);
    if (prof) {
      return this.gerarTokenDemo(String(prof.usuarioId), prof.email, 'ROLE_PROFESSOR');
    }

    const aluno = ALUNOS_MOCK.find((a) => (a.email ?? '').toLowerCase() === email);
    if (aluno && aluno.email) {
      return this.gerarTokenDemo(String(aluno.id), aluno.email, 'ROLE_ALUNO');
    }

    return null;
  }

  private gerarTokenDemo(sub: string, email: string, scope: string): LoginResponse {
    const header = this.toBase64Url(JSON.stringify({ alg: 'none', typ: 'JWT' }));
    const payload = this.toBase64Url(JSON.stringify({ sub, email, scope, demo: true }));
    return {
      accessToken: `${header}.${payload}.demo-vpv`,
      expiresIn: 7200,
    };
  }

  private toBase64Url(value: string): string {
    return btoa(unescape(encodeURIComponent(value)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  logout(): void {
    this.tokenStorage.clear();
    this.userSignal.set(null);
    void this.router.navigate(['/login']);
  }

  private readUserFromStorage(): AuthenticatedUser | null {
    const token = this.tokenStorage.getToken();
    return token ? this.decodeJwtPayload(token) : null;
  }

  private decodeJwtPayload(token: string): AuthenticatedUser | null {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }

      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join(''),
      );

      const payload = JSON.parse(jsonPayload) as {
        sub?: string;
        email?: string;
        scope?: string;
      };

      return {
        id: payload.sub ?? '',
        email: payload.email ?? '',
        roles: payload.scope ? payload.scope.split(' ').filter(Boolean) : [],
      };
    } catch {
      return null;
    }
  }
}
