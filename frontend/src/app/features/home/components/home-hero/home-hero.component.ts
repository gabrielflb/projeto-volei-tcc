import { Component, output } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home-hero',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section
      class="relative overflow-hidden bg-gradient-to-br from-vpv-600 via-vpv-800 to-zinc-950 text-white"
      aria-label="Destaque Vôlei para Vencer"
    >
      <!-- Animated Court SVG Accent -->
      <svg
        class="pointer-events-none absolute inset-0 h-full w-full opacity-20"
        viewBox="0 0 1440 580"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <rect
          x="80"
          y="40"
          width="1280"
          height="500"
          rx="32"
          stroke="#FFFFFF"
          stroke-width="2"
          class="vpv-court-draw"
        />
        <line
          x1="720"
          y1="40"
          x2="720"
          y2="540"
          stroke="#FED7AA"
          stroke-width="2.5"
          class="vpv-dash-flow"
        />
        <line x1="480" y1="40" x2="480" y2="540" stroke="#FDBA74" stroke-width="1.5" class="vpv-court-draw" />
        <line x1="960" y1="40" x2="960" y2="540" stroke="#FDBA74" stroke-width="1.5" class="vpv-court-draw" />
        <!-- Serve arc trajectory -->
        <path
          d="M 140 460 Q 720 -20 1240 165"
          stroke="#FDBA74"
          stroke-width="2"
          class="vpv-dash-flow"
        />
        <circle cx="1240" cy="165" r="165" stroke="#FFFFFF" stroke-width="1.2" opacity="0.55" />
      </svg>

      <!-- Floating ambient glow orbs -->
      <div
        class="vpv-animate-float-slow pointer-events-none absolute -top-24 right-4 h-96 w-96 rounded-full bg-vpv-400/35 blur-3xl"
      ></div>
      <div
        class="vpv-animate-float pointer-events-none absolute -bottom-28 left-8 h-80 w-80 rounded-full bg-amber-500/20 blur-3xl"
      ></div>

      <div class="relative mx-auto flex max-w-7xl flex-col items-center justify-between gap-12 px-4 py-16 sm:px-6 md:py-24 lg:flex-row lg:px-8">
        <!-- Left Copy with Staggered Motion -->
        <div class="min-w-0 flex-1 space-y-6">
          <div
            class="vpv-animate-fade-up inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wider uppercase text-vpv-100 backdrop-blur-sm"
            style="animation-delay: 40ms"
          >
            <span class="relative flex h-2.5 w-2.5">
              <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-vpv-300 opacity-75"></span>
              <span class="relative inline-flex h-2.5 w-2.5 rounded-full bg-vpv-300"></span>
            </span>
            Projeto Social · VPV
          </div>

          <h1
            class="vpv-animate-fade-up text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.06]"
            style="animation-delay: 140ms"
          >
            Vôlei para Vencer
            <span class="mt-1 block bg-gradient-to-r from-vpv-100 via-amber-200 to-vpv-200 bg-clip-text text-transparent">
              Esporte que transforma futuros.
            </span>
          </h1>

          <p
            class="vpv-animate-fade-up max-w-xl text-base leading-relaxed text-vpv-100/90 sm:text-lg"
            style="animation-delay: 240ms"
          >
            Acompanhe as novidades, resultados de campeonatos, comunicados de treinos e conquistas das nossas turmas femininas e masculinas.
          </p>

          <div
            class="vpv-animate-fade-up flex flex-wrap items-center gap-3 pt-2"
            style="animation-delay: 340ms"
          >
            <a
              href="#noticias"
              class="vpv-shimmer-btn inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-extrabold text-vpv-700 shadow-lg transition duration-300 hover:-translate-y-0.5 hover:bg-vpv-50"
            >
              <span>Ver últimas notícias</span>
              <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  fill-rule="evenodd"
                  d="M10 3a.75.75 0 01.75.75v10.638l3.96-4.158a.75.75 0 111.08 1.04l-5.25 5.5a.75.75 0 01-1.08 0l-5.25-5.5a.75.75 0 111.08-1.04l3.96 4.158V3.75A.75.75 0 0110 3z"
                  clip-rule="evenodd"
                />
              </svg>
            </a>

            <a
              routerLink="/cadastro"
              class="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-vpv-600/80 px-5 py-3 text-sm font-bold text-white backdrop-blur-xs transition duration-300 hover:-translate-y-0.5 hover:bg-vpv-500"
            >
              <span>Tenho um código</span>
            </a>

            <button
              type="button"
              (click)="abrirOnboarding.emit()"
              class="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-sm font-bold text-vpv-100 backdrop-blur-xs transition duration-300 hover:-translate-y-0.5 hover:bg-white/20 hover:text-white"
            >
              <svg class="h-4 w-4 text-vpv-200" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  fill-rule="evenodd"
                  d="M2 10a8 8 0 1116 0 8 8 0 01-16 0zm6.39-2.908a.75.75 0 01.766.027l3.5 2.25a.75.75 0 010 1.262l-3.5 2.25A.75.75 0 018 12.25v-4.5a.75.75 0 01.39-.658z"
                  clip-rule="evenodd"
                />
              </svg>
              <span>Tour interativo</span>
            </button>
          </div>
        </div>

        <!-- Right Interactive Motion Card + Floating Volleyball -->
        <div
          class="vpv-animate-fade-up relative w-full lg:w-[450px] lg:shrink-0"
          style="animation-delay: 260ms"
        >
          <!-- Animated Floating Volleyball Badge -->
          <div class="vpv-animate-ball-bounce pointer-events-none absolute -top-9 -right-3 z-20 hidden sm:block">
            <svg
              class="vpv-animate-ball-spin h-20 w-20 drop-shadow-[0_12px_22px_rgba(0,0,0,0.4)]"
              viewBox="0 0 120 120"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="60" cy="60" r="54" fill="url(#heroBallGrad)" stroke="#FFFFFF" stroke-width="3" />
              <path d="M16 34C38 42 56 54 62 112" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" />
              <path d="M32 14C58 28 76 50 96 98" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" />
              <path d="M12 72C42 62 76 44 102 26" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" />
              <path d="M28 104C58 88 86 70 112 54" stroke="#FED7AA" stroke-width="2.5" stroke-linecap="round" />
              <defs>
                <radialGradient id="heroBallGrad" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(42 36) rotate(48) scale(86)">
                  <stop stop-color="#FDBA74" />
                  <stop offset="0.55" stop-color="#F97316" />
                  <stop offset="1" stop-color="#9A3412" />
                </radialGradient>
              </defs>
            </svg>
          </div>

          <div class="relative z-10 flex flex-wrap gap-4 rounded-3xl border border-white/20 bg-black/30 p-6 shadow-2xl backdrop-blur-md">
            <div class="group min-w-[150px] flex-1 basis-[calc(50%-0.5rem)] rounded-2xl border border-white/10 bg-white/5 p-4 transition duration-300 hover:-translate-y-1 hover:border-vpv-300/40 hover:bg-white/10">
              <p class="text-2xl font-extrabold text-white transition group-hover:text-vpv-200">3 Níveis</p>
              <p class="mt-1 text-xs text-vpv-100/80">Iniciantes, Intermediários e Avançados</p>
            </div>
            <div class="group min-w-[150px] flex-1 basis-[calc(50%-0.5rem)] rounded-2xl border border-white/10 bg-white/5 p-4 transition duration-300 hover:-translate-y-1 hover:border-vpv-300/40 hover:bg-white/10">
              <p class="text-2xl font-extrabold text-white transition group-hover:text-vpv-200">2 Turmas</p>
              <p class="mt-1 text-xs text-vpv-100/80">Categorias Feminino e Masculino</p>
            </div>
            <div class="group min-w-[150px] flex-1 basis-[calc(50%-0.5rem)] rounded-2xl border border-white/10 bg-white/5 p-4 transition duration-300 hover:-translate-y-1 hover:border-vpv-300/40 hover:bg-white/10">
              <p class="text-2xl font-extrabold text-vpv-300 transition group-hover:text-white">VPV</p>
              <p class="mt-1 text-xs text-vpv-100/80">Frequência, gráficos e campeonatos</p>
            </div>
            <div class="group min-w-[150px] flex-1 basis-[calc(50%-0.5rem)] rounded-2xl border border-white/10 bg-white/5 p-4 transition duration-300 hover:-translate-y-1 hover:border-vpv-300/40 hover:bg-white/10">
              <p class="text-2xl font-extrabold text-white transition group-hover:text-vpv-200">100%</p>
              <p class="mt-1 text-xs text-vpv-100/80">Projeto social focado na comunidade</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Kinetic Marquee Strip -->
      <div class="relative overflow-hidden border-t border-white/15 bg-zinc-950/45 py-3 backdrop-blur-sm">
        <div class="vpv-marquee-track flex items-center gap-8 text-xs font-extrabold tracking-widest uppercase text-vpv-100/90">
          @for (item of marqueeItens; track $index) {
            <span class="flex items-center gap-3 whitespace-nowrap">
              <span class="h-1.5 w-1.5 rounded-full bg-vpv-400"></span>
              {{ item }}
            </span>
          }
          @for (item of marqueeItens; track 'dup-' + $index) {
            <span class="flex items-center gap-3 whitespace-nowrap" aria-hidden="true">
              <span class="h-1.5 w-1.5 rounded-full bg-vpv-400"></span>
              {{ item }}
            </span>
          }
        </div>
      </div>
    </section>
  `,
})
export class HomeHeroComponent {
  readonly abrirOnboarding = output<void>();

  protected readonly marqueeItens = [
    'Vôlei para Vencer (VPV)',
    'Turmas Feminino & Masculino',
    'Iniciantes · Intermediários · Avançados',
    'Controle de Frequência e Presença',
    'Campeonatos & Notificações',
    'Gestão de Materiais Esportivos',
    'Pré-cadastro com Código de 48h',
    'Esporte que Transforma Futuros',
  ];
}
