import { Component, inject, output, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../features/auth/services/auth.service';
import { BrandLogoComponent } from '../brand-logo/brand-logo.component';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';
import { UiButtonComponent } from '../ui-button/ui-button.component';

@Component({
  selector: 'app-site-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, BrandLogoComponent, ThemeToggleComponent, UiButtonComponent],
  template: `
    <header
      class="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md transition-colors dark:border-zinc-800/80 dark:bg-zinc-950/90"
    >
      <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <a routerLink="/" class="shrink-0">
          <app-brand-logo variant="dark" size="sm" />
        </a>

        <!-- Desktop Navigation -->
        <nav class="hidden items-center gap-1 md:flex" aria-label="Navegação principal">
          <a
            routerLink="/"
            routerLinkActive="bg-vpv-50 text-vpv-700 dark:bg-vpv-950/70 dark:text-vpv-300"
            [routerLinkActiveOptions]="{ exact: true }"
            class="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            Início
          </a>
          <a
            href="#jornada"
            class="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            Como funciona
          </a>
          <a
            href="#noticias"
            class="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            Notícias
          </a>
          <a
            href="#sobre"
            class="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            Sobre o VPV
          </a>
          <a
            routerLink="/cadastro"
            routerLinkActive="bg-vpv-50 text-vpv-700 dark:bg-vpv-950/70 dark:text-vpv-300"
            class="rounded-xl px-3.5 py-2 text-sm font-semibold text-vpv-600 transition hover:bg-vpv-50 hover:text-vpv-700 dark:text-vpv-400 dark:hover:bg-vpv-950/60"
          >
            Cadastro com Código
          </a>
        </nav>

        <!-- Actions -->
        <div class="flex items-center gap-2.5">
          <app-theme-toggle [showLabel]="false" />

          @if (isAuthenticated()) {
            @if (isProfessor()) {
              <app-ui-button
                variant="primary"
                size="sm"
                class="hidden sm:inline-flex"
                (click)="novaNoticia.emit()"
              >
                + Nova Notícia
              </app-ui-button>
              <a routerLink="/dashboard" class="hidden sm:inline-flex">
                <app-ui-button variant="outline" size="sm">Painel Master</app-ui-button>
              </a>
            } @else if (isAluno()) {
              <a routerLink="/meu-perfil" class="hidden sm:inline-flex">
                <app-ui-button variant="primary" size="sm">Meu Perfil</app-ui-button>
              </a>
            }
            <app-ui-button variant="ghost" size="sm" class="hidden sm:inline-flex" (click)="logout()">
              Sair
            </app-ui-button>
          } @else {
            <a routerLink="/login" class="hidden sm:inline-flex">
              <app-ui-button variant="primary" size="sm">Login</app-ui-button>
            </a>
          }

          <!-- Mobile menu button -->
          <button
            type="button"
            (click)="mobileOpen.set(!mobileOpen())"
            [attr.aria-expanded]="mobileOpen()"
            aria-label="Abrir menu"
            class="inline-flex rounded-xl border border-slate-200 p-2 text-slate-700 transition hover:bg-slate-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 md:hidden"
          >
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              @if (mobileOpen()) {
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              } @else {
                <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              }
            </svg>
          </button>
        </div>
      </div>

      <!-- Mobile Dropdown -->
      @if (mobileOpen()) {
        <div class="border-t border-slate-200 bg-white px-4 py-4 dark:border-zinc-800 dark:bg-zinc-950 md:hidden">
          <div class="flex flex-col gap-2">
            <a routerLink="/" (click)="mobileOpen.set(false)" class="rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-zinc-200 dark:hover:bg-zinc-800">
              Início
            </a>
            <a href="#jornada" (click)="mobileOpen.set(false)" class="rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-zinc-200 dark:hover:bg-zinc-800">
              Como funciona
            </a>
            <a href="#noticias" (click)="mobileOpen.set(false)" class="rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-zinc-200 dark:hover:bg-zinc-800">
              Notícias
            </a>
            <a href="#sobre" (click)="mobileOpen.set(false)" class="rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-zinc-200 dark:hover:bg-zinc-800">
              Sobre o VPV
            </a>
            <a routerLink="/cadastro" (click)="mobileOpen.set(false)" class="rounded-xl px-3 py-2 text-sm font-semibold text-vpv-600 hover:bg-vpv-50 dark:text-vpv-400 dark:hover:bg-vpv-950/60">
              Cadastro com Código
            </a>

            <div class="mt-2 flex flex-col gap-2 border-t border-slate-200 pt-3 dark:border-zinc-800">
              @if (isAuthenticated()) {
                @if (isProfessor()) {
                  <app-ui-button variant="primary" size="sm" [fullWidth]="true" (click)="mobileOpen.set(false); novaNoticia.emit()">
                    + Publicar Notícia
                  </app-ui-button>
                  <a routerLink="/dashboard" (click)="mobileOpen.set(false)">
                    <app-ui-button variant="outline" size="sm" [fullWidth]="true">Painel Master</app-ui-button>
                  </a>
                } @else if (isAluno()) {
                  <a routerLink="/meu-perfil" (click)="mobileOpen.set(false)">
                    <app-ui-button variant="primary" size="sm" [fullWidth]="true">Meu Perfil</app-ui-button>
                  </a>
                }
                <app-ui-button variant="ghost" size="sm" [fullWidth]="true" (click)="mobileOpen.set(false); logout()">
                  Sair
                </app-ui-button>
              } @else {
                <a routerLink="/login" (click)="mobileOpen.set(false)">
                  <app-ui-button variant="primary" size="sm" [fullWidth]="true">Login</app-ui-button>
                </a>
              }
            </div>
          </div>
        </div>
      }
    </header>
  `,
})
export class SiteNavbarComponent {
  private readonly authService = inject(AuthService);

  readonly novaNoticia = output<void>();

  protected readonly isAuthenticated = this.authService.isAuthenticated;
  protected readonly isProfessor = this.authService.isProfessor;
  protected readonly isAluno = this.authService.isAluno;
  protected readonly mobileOpen = signal<boolean>(false);

  protected logout(): void {
    this.authService.logout();
  }
}
