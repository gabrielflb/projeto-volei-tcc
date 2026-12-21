import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-brand-logo',
  standalone: true,
  template: `
    <div class="inline-flex items-center gap-3 select-none">
      <div
        class="relative flex items-center justify-center rounded-2xl shadow-lg ring-1"
        [class]="badgeClasses()"
      >
        <svg
          [class]="iconClasses()"
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle cx="18" cy="18" r="14" stroke="currentColor" stroke-width="2.4" />
          <path
            d="M7.5 11.2C12.2 13.6 16.4 17.8 18.8 22.8C20.1 25.5 20.6 28.4 20.4 31.4"
            stroke="currentColor"
            stroke-width="2.1"
            stroke-linecap="round"
          />
          <path
            d="M15.8 4.4C15.9 9.8 18.5 14.9 23.1 18.4C26 20.6 29.1 21.8 31.8 22.1"
            stroke="currentColor"
            stroke-width="2.1"
            stroke-linecap="round"
          />
          <path
            d="M5.1 22.5C9.9 20.2 15.5 19.6 21 20.9C25.3 21.9 28.8 24.1 30.8 26.6"
            stroke="currentColor"
            stroke-width="2.1"
            stroke-linecap="round"
          />
        </svg>
      </div>

      <div class="flex flex-col leading-tight">
        <div class="flex items-center gap-2">
          <span class="font-extrabold tracking-tight" [class]="titleClasses()">
            Vôlei para Vencer
          </span>
          <span
            class="rounded-md px-1.5 py-0.5 text-[10px] font-extrabold tracking-wider uppercase"
            [class]="siglaClasses()"
          >
            VPV
          </span>
        </div>
        @if (showSubtitle()) {
          <span class="text-xs font-medium tracking-wide uppercase" [class]="subtitleClasses()">
            Projeto Social Esportivo
          </span>
        }
      </div>
    </div>
  `,
})
export class BrandLogoComponent {
  readonly variant = input<'light' | 'dark'>('dark');
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly showSubtitle = input<boolean>(true);

  protected readonly badgeClasses = computed(() => {
    const sizeMap = {
      sm: 'h-9 w-9',
      md: 'h-11 w-11',
      lg: 'h-12 w-12',
    };
    const tone =
      this.variant() === 'light'
        ? 'bg-vpv-600 text-white ring-white/25'
        : 'bg-vpv-600 text-white ring-vpv-600/20';
    return `${sizeMap[this.size()]} ${tone}`;
  });

  protected readonly iconClasses = computed(() => {
    const map = { sm: 'h-5 w-5', md: 'h-6 w-6', lg: 'h-7 w-7' };
    return map[this.size()];
  });

  protected readonly titleClasses = computed(() => {
    const sizeMap = { sm: 'text-base', md: 'text-lg', lg: 'text-xl' };
    const color =
      this.variant() === 'light' ? 'text-white' : 'text-slate-900 dark:text-white';
    return `${sizeMap[this.size()]} ${color}`;
  });

  protected readonly siglaClasses = computed(() =>
    this.variant() === 'light'
      ? 'bg-white/15 text-vpv-200 ring-1 ring-white/20'
      : 'bg-vpv-100 text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300',
  );

  protected readonly subtitleClasses = computed(() =>
    this.variant() === 'light' ? 'text-vpv-200/90' : 'text-slate-500 dark:text-zinc-400',
  );
}
