import { Component, input, signal } from '@angular/core';
import { AppSidebarComponent } from '../app-sidebar/app-sidebar.component';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [AppSidebarComponent, ThemeToggleComponent],
  template: `
    <div class="flex min-h-screen bg-slate-50 transition-colors dark:bg-zinc-950">
      <!-- Desktop Persistent Sidebar -->
      <div class="sticky top-0 hidden h-screen shrink-0 print:hidden lg:flex">
        <app-sidebar
          [collapsed]="sidebarCollapsed()"
          (toggleCollapse)="sidebarCollapsed.set(!sidebarCollapsed())"
        />
      </div>

      <!-- Mobile Drawer Sidebar -->
      @if (mobileDrawerOpen()) {
        <div
          class="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            class="fixed inset-0 bg-black/50 backdrop-blur-xs"
            (click)="mobileDrawerOpen.set(false)"
          ></div>
          <div class="relative z-10 flex h-full">
            <app-sidebar
              [collapsed]="false"
              [showCollapseButton]="false"
              (navegar)="mobileDrawerOpen.set(false)"
            />
          </div>
        </div>
      }

      <!-- Main Flexible Content Column -->
      <div class="flex min-w-0 flex-1 flex-col">
        <header class="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 py-3.5 backdrop-blur-md transition-colors print:hidden dark:border-zinc-800/80 dark:bg-zinc-950/90 sm:px-6 lg:px-8">
          <div class="flex min-w-0 items-center gap-3">
            <button
              type="button"
              (click)="mobileDrawerOpen.set(true)"
              aria-label="Abrir menu lateral"
              class="inline-flex cursor-pointer rounded-xl border border-slate-200 p-2 text-slate-700 transition hover:bg-vpv-50 hover:text-vpv-700 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800 lg:hidden"
            >
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>

            @if (pageTitle()) {
              <div class="min-w-0">
                <h1 class="truncate text-base font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                  {{ pageTitle() }}
                </h1>
                @if (pageSubtitle()) {
                  <p class="hidden truncate text-xs text-slate-500 dark:text-zinc-400 sm:block">
                    {{ pageSubtitle() }}
                  </p>
                }
              </div>
            }
          </div>

          <div class="flex shrink-0 items-center gap-2.5">
            <ng-content select="[shell-actions]" />
            <app-theme-toggle [showLabel]="false" />
          </div>
        </header>

        <main class="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
          <ng-content />
        </main>
      </div>
    </div>
  `,
})
export class AppShellComponent {
  readonly pageTitle = input<string>('');
  readonly pageSubtitle = input<string>('');

  protected readonly sidebarCollapsed = signal<boolean>(false);
  protected readonly mobileDrawerOpen = signal<boolean>(false);
}
