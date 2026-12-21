import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { BrandLogoComponent } from '../../../../shared/components/brand-logo/brand-logo.component';
import { ThemeToggleComponent } from '../../../../shared/components/theme-toggle/theme-toggle.component';
import { LoginFormComponent, LoginSubmitEvent } from '../../components/login-form/login-form.component';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [RouterLink, BrandLogoComponent, ThemeToggleComponent, LoginFormComponent],
  template: `
    <main class="flex min-h-screen flex-col bg-slate-50 px-4 py-6 transition-colors dark:bg-zinc-950 sm:px-6">
      <!-- Minimal Top Bar -->
      <header class="mx-auto flex w-full max-w-5xl items-center justify-between gap-3">
        <a
          routerLink="/"
          class="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-vpv-600 dark:text-zinc-400 dark:hover:text-vpv-400"
        >
          <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path
              fill-rule="evenodd"
              d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z"
              clip-rule="evenodd"
            />
          </svg>
          <span>Início</span>
        </a>

        <app-theme-toggle [showLabel]="false" />
      </header>

      <!-- Centered Minimal Login Card -->
      <section class="flex flex-1 items-center justify-center py-8">
        <div class="flex w-full max-w-sm flex-col items-center gap-6">
          <app-brand-logo variant="dark" size="md" [showSubtitle]="false" />

          <div class="w-full rounded-3xl border border-slate-200/80 bg-white p-7 shadow-lg shadow-slate-200/50 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-none sm:p-8">
            <h1 class="mb-5 text-center text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Login
            </h1>

            <app-login-form
              [loading]="loading()"
              [errorMessage]="errorMessage()"
              (submitted)="handleLogin($event)"
              (clearError)="errorMessage.set('')"
            />

            <div class="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-500 dark:border-zinc-800 dark:text-zinc-400">
              Tem um código de cadastro?
              <a
                routerLink="/cadastro"
                class="font-bold text-vpv-600 transition hover:text-vpv-700 dark:text-vpv-400 dark:hover:text-vpv-300"
              >
                Preencher ficha
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  `,
})
export class LoginPageComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly loading = signal<boolean>(false);
  protected readonly errorMessage = signal<string>('');

  protected handleLogin(event: LoginSubmitEvent): void {
    this.errorMessage.set('');
    this.loading.set(true);

    this.authService
      .login(event.credentials, event.rememberMe)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          if (this.authService.isProfessor()) {
            void this.router.navigate(['/dashboard']);
          } else if (this.authService.isAluno()) {
            void this.router.navigate(['/meu-perfil']);
          } else {
            void this.router.navigate(['/']);
          }
        },
        error: (err: HttpErrorResponse) => {
          this.errorMessage.set(this.resolveErrorMessage(err));
        },
      });
  }

  private resolveErrorMessage(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return 'Não foi possível conectar ao servidor da API.';
    }
    if (error.status === 401 || error.status === 403) {
      return 'E-mail ou senha inválidos.';
    }
    const backendMessage =
      typeof error.error === 'string'
        ? error.error
        : error.error?.message;

    return backendMessage || 'Não foi possível realizar o login.';
  }
}
