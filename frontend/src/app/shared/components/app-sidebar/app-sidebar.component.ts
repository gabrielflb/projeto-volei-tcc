import { Component, computed, inject, input, output, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../features/auth/services/auth.service';
import { BrandLogoComponent } from '../brand-logo/brand-logo.component';

interface SidebarSubItem {
  label: string;
  route: string;
  queryParams: Record<string, string>;
}

interface SidebarItem {
  label: string;
  route: string;
  exact?: boolean;
  icon: 'dashboard' | 'chamada' | 'relatorios' | 'alunos' | 'campeonatos' | 'materiais' | 'perfil' | 'noticias';
  badge?: string;
  children?: SidebarSubItem[];
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, BrandLogoComponent],
  template: `
    <aside
      class="flex h-full flex-col border-r border-slate-200 bg-white transition-all duration-200 dark:border-zinc-800 dark:bg-zinc-900"
      [class]="collapsed() ? 'w-20' : 'w-64'"
      aria-label="Menu lateral"
    >
      <!-- Sidebar Header -->
      <div class="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-4 dark:border-zinc-800">
        @if (!collapsed()) {
          <a routerLink="/" (click)="navegar.emit()" class="min-w-0">
            <app-brand-logo variant="dark" size="sm" [showSubtitle]="false" />
          </a>
        } @else {
          <a
            routerLink="/"
            (click)="navegar.emit()"
            class="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-vpv-600 text-xs font-extrabold text-white shadow-sm"
            title="Vôlei para Vencer (VPV)"
          >
            VPV
          </a>
        }

        @if (showCollapseButton()) {
          <button
            type="button"
            (click)="toggleCollapse.emit()"
            [attr.aria-label]="collapsed() ? 'Expandir menu lateral' : 'Recolher menu lateral'"
            class="hidden cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-vpv-50 hover:text-vpv-700 dark:hover:bg-zinc-800 dark:hover:text-vpv-400 lg:inline-flex"
          >
            <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              @if (collapsed()) {
                <path
                  fill-rule="evenodd"
                  d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
                  clip-rule="evenodd"
                />
              } @else {
                <path
                  fill-rule="evenodd"
                  d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z"
                  clip-rule="evenodd"
                />
              }
            </svg>
          </button>
        }
      </div>

      <!-- Navigation Links -->
      <nav class="flex flex-1 flex-col gap-1.5 overflow-y-auto p-3">
        @if (!collapsed()) {
          <span class="px-3 pt-1 pb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-zinc-500">
            {{ isProfessor() ? 'Gestão Master' : 'Menu do Aluno' }}
          </span>
        }

        @for (item of menuItems(); track item.route) {
          @if (item.children && !collapsed()) {
            <div class="flex flex-col gap-1">
              <button
                type="button"
                (click)="toggleRelatoriosMenu()"
                [attr.aria-expanded]="relatoriosAberto()"
                class="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition"
                [class]="
                  estaEmRelatorios()
                    ? 'bg-vpv-600 text-white shadow-sm shadow-vpv-600/25 hover:bg-vpv-700'
                    : 'text-slate-600 hover:bg-vpv-50 hover:text-vpv-700 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-vpv-400'
                "
              >
                <span class="flex min-w-0 items-center gap-3">
                  <span class="shrink-0" aria-hidden="true">
                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
                    </svg>
                  </span>
                  <span class="truncate">{{ item.label }}</span>
                </span>
                <svg
                  class="h-4 w-4 shrink-0 transition-transform duration-200"
                  [class.rotate-180]="relatoriosAberto()"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fill-rule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                    clip-rule="evenodd"
                  />
                </svg>
              </button>

              @if (relatoriosAberto()) {
                <div class="ml-4 flex flex-col gap-1 border-l-2 border-vpv-200 pl-3 dark:border-vpv-900">
                  @for (sub of item.children; track sub.label) {
                    <a
                      [routerLink]="sub.route"
                      [queryParams]="sub.queryParams"
                      routerLinkActive="bg-vpv-50 font-bold text-vpv-700 dark:bg-vpv-950/60 dark:text-vpv-300"
                      (click)="navegar.emit()"
                      class="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-vpv-50/70 hover:text-vpv-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-vpv-300"
                    >
                      {{ sub.label }}
                    </a>
                  }
                </div>
              }
            </div>
          } @else {
          <a
            [routerLink]="item.route"
            routerLinkActive="bg-vpv-600 text-white shadow-sm shadow-vpv-600/25 hover:bg-vpv-700 hover:text-white dark:bg-vpv-600 dark:text-white"
            [routerLinkActiveOptions]="{ exact: !!item.exact }"
            [title]="collapsed() ? item.label : ''"
            (click)="navegar.emit()"
            class="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-vpv-50 hover:text-vpv-700 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-vpv-400"
            [class.justify-center]="collapsed()"
          >
            <span class="shrink-0" aria-hidden="true">
              @switch (item.icon) {
                @case ('dashboard') {
                  <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
                  </svg>
                }
                @case ('chamada') {
                  <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M15.75 3.75h1.5a2.25 2.25 0 012.25 2.25v13.5a2.25 2.25 0 01-2.25 2.25H6.75a2.25 2.25 0 01-2.25-2.25V6a2.25 2.25 0 012.25-2.25h1.5m7.5 0a2.25 2.25 0 00-2.25-2.25h-3a2.25 2.25 0 00-2.25 2.25m7.5 0v1.5h-7.5v-1.5" />
                  </svg>
                }
                @case ('relatorios') {
                  <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
                  </svg>
                }
                @case ('alunos') {
                  <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                  </svg>
                }
                @case ('campeonatos') {
                  <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 002.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 012.916.52 6.003 6.003 0 01-5.395 4.972m0 0a6.726 6.726 0 01-2.749 1.35m0 0a6.772 6.772 0 01-3.044 0" />
                  </svg>
                }
                @case ('materiais') {
                  <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
                  </svg>
                }
                @case ('perfil') {
                  <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                }
                @case ('noticias') {
                  <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25M16.5 7.5V18a2.25 2.25 0 002.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 002.25 2.25h13.5M6 7.5h3v3H6v-3z" />
                  </svg>
                }
              }
            </span>

            @if (!collapsed()) {
              <span class="truncate">{{ item.label }}</span>
            }
          </a>
          }
        }
      </nav>

      <!-- User Footer & Logout -->
      <div class="border-t border-slate-100 p-3 dark:border-zinc-800">
        @if (!collapsed()) {
          <div class="mb-2.5 rounded-xl bg-vpv-50/70 px-3 py-2.5 dark:bg-vpv-950/40">
            <p class="truncate text-xs font-bold text-slate-900 dark:text-white">
              {{ user()?.email || 'Usuário VPV' }}
            </p>
            <p class="text-[11px] font-semibold text-vpv-700 dark:text-vpv-400">
              {{ isProfessor() ? 'Professor Master' : 'Aluno VPV' }}
            </p>
          </div>
        }

        <button
          type="button"
          (click)="logout()"
          [title]="collapsed() ? 'Sair' : ''"
          class="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-700 dark:text-zinc-400 dark:hover:bg-red-950/40 dark:hover:text-red-300"
          [class.justify-center]="collapsed()"
        >
          <svg class="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
          </svg>
          @if (!collapsed()) {
            <span>Sair</span>
          }
        </button>
      </div>
    </aside>
  `,
})
export class AppSidebarComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly collapsed = input<boolean>(false);
  readonly showCollapseButton = input<boolean>(true);
  readonly toggleCollapse = output<void>();
  readonly navegar = output<void>();

  protected readonly user = this.authService.currentUser;
  protected readonly isProfessor = this.authService.isProfessor;
  protected readonly relatoriosAberto = signal<boolean>(this.router.url.startsWith('/relatorios'));

  protected readonly menuItems = computed<SidebarItem[]>(() => {
    if (this.authService.isProfessor()) {
      return [
        { label: 'Painel Master', route: '/dashboard', exact: true, icon: 'dashboard' },
        { label: 'Lista de Presença', route: '/chamada', icon: 'chamada' },
        { label: 'Visualizar Alunos', route: '/alunos', icon: 'alunos' },
        { label: 'Campeonatos', route: '/campeonatos', icon: 'campeonatos' },
        { label: 'Materiais', route: '/materiais', icon: 'materiais' },
        {
          label: 'Relatórios',
          route: '/relatorios',
          icon: 'relatorios',
          children: [
            { label: 'Presença', route: '/relatorios', queryParams: { aba: 'presenca' } },
            { label: 'Campeonatos', route: '/relatorios', queryParams: { aba: 'campeonatos' } },
            { label: 'Materiais', route: '/relatorios', queryParams: { aba: 'materiais' } },
            { label: 'Alunos por Idade', route: '/relatorios', queryParams: { aba: 'idade' } },
            { label: 'Turmas', route: '/relatorios', queryParams: { aba: 'turmas' } },
          ],
        },
        { label: 'Meu Perfil', route: '/perfil-professor', icon: 'perfil' },
        { label: 'Site & Notícias', route: '/', exact: true, icon: 'noticias' },
      ];
    }

    return [
      { label: 'Meu Perfil', route: '/meu-perfil', exact: true, icon: 'perfil' },
      { label: 'Campeonatos', route: '/campeonatos', icon: 'campeonatos' },
      { label: 'Site & Notícias', route: '/', exact: true, icon: 'noticias' },
    ];
  });

  protected estaEmRelatorios(): boolean {
    return this.router.url.startsWith('/relatorios');
  }

  protected toggleRelatoriosMenu(): void {
    this.relatoriosAberto.update((v) => !v);
  }

  protected logout(): void {
    this.authService.logout();
  }
}
