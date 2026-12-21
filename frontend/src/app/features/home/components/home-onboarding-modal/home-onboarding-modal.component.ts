import { Component, HostListener, computed, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

interface OnboardingStep {
  id: number;
  eyebrow: string;
  title: string;
  description: string;
  highlights: string[];
  visual: 'welcome' | 'turmas' | 'codigo' | 'acesso';
}

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 0,
    eyebrow: 'Bem-vindo ao VPV',
    title: 'Vôlei para Vencer: esporte, disciplina e comunidade.',
    description:
      'Este é o portal oficial do nosso projeto social de vôlei. Aqui você acompanha notícias, convocações, treinos e conquistas das quadras em tempo real.',
    highlights: [
      'Mural oficial atualizado pelos professores',
      'Modo claro e escuro em todas as telas',
      'Acesso seguro com criptografia RSA e SSL',
    ],
    visual: 'welcome',
  },
  {
    id: 1,
    eyebrow: 'Turmas & Frequência',
    title: 'Evolução personalizada por nível e categoria.',
    description:
      'As turmas são organizadas em Iniciantes, Intermediários e Avançados, com divisões Feminino e Masculino, acompanhamento de presença e gráficos no perfil do atleta.',
    highlights: [
      '3 níveis técnicos + Feminino e Masculino',
      'Dashboard individual de frequência em treinos',
      'Histórico de campeonatos jogados no perfil',
    ],
    visual: 'turmas',
  },
  {
    id: 2,
    eyebrow: 'Cadastro Simplificado',
    title: 'Recebeu um código do professor? Cadastre-se em minutos.',
    description:
      'O Professor Master gera um código de convite com validade de 2 dias. O aluno envia sua ficha com foto e aguarda a confirmação direta no painel do professor.',
    highlights: [
      'Código exclusivo com expiração automática em 48h',
      'Envio de foto e dados direto pelo celular ou PC',
      'Notificações de campeonatos por e-mail e WhatsApp',
    ],
    visual: 'codigo',
  },
  {
    id: 3,
    eyebrow: 'Tudo pronto para entrar em quadra',
    title: 'Como você deseja começar agora?',
    description:
      'Explore as novidades do projeto, conclua seu pré-cadastro com código ou faça login para acessar o perfil de atleta ou o Painel Master.',
    highlights: [
      'Alunos editam foto, endereço, e-mail e telefone',
      'Professores gerenciam fichas, notícias, campeonatos e materiais',
    ],
    visual: 'acesso',
  },
];

@Component({
  selector: 'app-home-onboarding-modal',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      (click)="aoClicarBackdrop($event)"
    >
      <div
        class="vpv-animate-scale-in relative flex w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-vpv-500/25 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 md:flex-row"
      >
        <!-- Left Animated Visual Stage -->
        <div
          class="relative flex min-h-[240px] flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-vpv-600 via-vpv-700 to-zinc-950 p-8 text-white md:w-[44%] md:shrink-0"
        >
          <!-- Animated ambient orbs -->
          <div
            class="vpv-animate-float-slow pointer-events-none absolute -top-12 -left-12 h-40 w-40 rounded-full bg-vpv-400/35 blur-2xl"
          ></div>
          <div
            class="vpv-animate-float pointer-events-none absolute -right-10 -bottom-12 h-44 w-44 rounded-full bg-amber-400/20 blur-2xl"
          ></div>

          <!-- Court Lines Background -->
          <svg
            class="pointer-events-none absolute inset-0 h-full w-full opacity-20"
            viewBox="0 0 360 360"
            fill="none"
            aria-hidden="true"
          >
            <rect x="24" y="24" width="312" height="312" rx="24" stroke="#FFFFFF" stroke-width="1.5" class="vpv-court-draw" />
            <line x1="24" y1="180" x2="336" y2="180" stroke="#FED7AA" stroke-width="2" class="vpv-dash-flow" />
            <circle cx="180" cy="180" r="54" stroke="#FFFFFF" stroke-width="1.2" />
          </svg>

          <!-- Step-specific animated SVG illustration -->
          @switch (stepAtual().visual) {
            @case ('welcome') {
              <div class="relative z-10 flex flex-col items-center">
                <div class="vpv-animate-ball-bounce">
                  <svg class="vpv-animate-ball-spin h-28 w-28 drop-shadow-[0_14px_24px_rgba(0,0,0,0.35)]" viewBox="0 0 120 120" fill="none">
                    <circle cx="60" cy="60" r="54" fill="url(#vpvBallGrad)" stroke="#FFFFFF" stroke-width="3" />
                    <path d="M16 34C38 42 56 54 62 112" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" />
                    <path d="M32 14C58 28 76 50 96 98" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" />
                    <path d="M12 72C42 62 76 44 102 26" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" />
                    <path d="M28 104C58 88 86 70 112 54" stroke="#FED7AA" stroke-width="2.5" stroke-linecap="round" />
                    <defs>
                      <radialGradient id="vpvBallGrad" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(42 36) rotate(48) scale(86)">
                        <stop stop-color="#FDBA74" />
                        <stop offset="0.55" stop-color="#F97316" />
                        <stop offset="1" stop-color="#9A3412" />
                      </radialGradient>
                    </defs>
                  </svg>
                </div>
                <div class="vpv-animate-shadow-pulse mt-3 h-3 w-20 rounded-full bg-black/45 blur-[2px]"></div>
                <span class="mt-4 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[11px] font-extrabold tracking-widest uppercase backdrop-blur-xs">
                  Vôlei para Vencer
                </span>
              </div>
            }

            @case ('turmas') {
              <div class="relative z-10 flex w-full max-w-[230px] flex-col gap-3">
                <div class="vpv-animate-fade-up flex items-center justify-between rounded-2xl border border-white/20 bg-white/15 px-4 py-3 backdrop-blur-md">
                  <div>
                    <p class="text-xs font-extrabold">Iniciantes</p>
                    <p class="text-[11px] text-vpv-100">Fundamentos & Saque</p>
                  </div>
                  <span class="rounded-lg bg-white/20 px-2 py-1 text-xs font-bold">88%</span>
                </div>
                <div
                  class="vpv-animate-fade-up flex items-center justify-between rounded-2xl border border-white/25 bg-white/20 px-4 py-3 backdrop-blur-md"
                  style="animation-delay: 110ms"
                >
                  <div>
                    <p class="text-xs font-extrabold">Intermediários</p>
                    <p class="text-[11px] text-vpv-100">Tática & Bloqueio</p>
                  </div>
                  <span class="rounded-lg bg-vpv-400/40 px-2 py-1 text-xs font-bold">93%</span>
                </div>
                <div
                  class="vpv-animate-fade-up flex items-center justify-between rounded-2xl border border-white/20 bg-zinc-950/35 px-4 py-3 backdrop-blur-md"
                  style="animation-delay: 220ms"
                >
                  <div>
                    <p class="text-xs font-extrabold">Avançados</p>
                    <p class="text-[11px] text-vpv-200">Campeonatos VPV</p>
                  </div>
                  <span class="rounded-lg bg-emerald-400/25 px-2 py-1 text-xs font-bold text-emerald-200">97%</span>
                </div>
              </div>
            }

            @case ('codigo') {
              <div class="relative z-10 flex w-full max-w-[240px] flex-col items-center gap-4">
                <div class="vpv-animate-float flex w-full flex-col items-center rounded-2xl border border-white/25 bg-zinc-950/40 p-5 text-center backdrop-blur-md">
                  <span class="text-[10px] font-bold tracking-widest uppercase text-vpv-200">
                    Código de Convite · 48h
                  </span>
                  <div class="mt-2 flex items-center gap-1.5 font-mono text-xl font-black tracking-[0.22em] text-white">
                    <span class="rounded-lg bg-white/15 px-2 py-1">V</span>
                    <span class="rounded-lg bg-white/15 px-2 py-1">P</span>
                    <span class="rounded-lg bg-white/15 px-2 py-1">V</span>
                    <span class="text-vpv-300">-</span>
                    <span class="rounded-lg bg-vpv-500/80 px-2 py-1">26</span>
                  </div>
                  <div class="mt-3 flex items-center gap-2 text-[11px] text-emerald-200">
                    <span class="h-2 w-2 animate-ping rounded-full bg-emerald-300"></span>
                    <span>Pronto para ativação</span>
                  </div>
                </div>
              </div>
            }

            @case ('acesso') {
              <div class="relative z-10 flex flex-col items-center text-center">
                <div class="vpv-animate-float flex h-24 w-24 items-center justify-center rounded-3xl border border-white/25 bg-white/15 shadow-xl backdrop-blur-md">
                  <svg class="h-12 w-12 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 002.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 012.916.52 6.003 6.003 0 01-5.395 4.972m0 0a6.726 6.726 0 01-2.749 1.35m0 0a6.772 6.772 0 01-3.044 0" />
                  </svg>
                </div>
                <p class="mt-4 text-sm font-extrabold text-white">Quadra liberada!</p>
                <p class="mt-1 text-xs text-vpv-100/90">Escolha seu próximo passo ao lado</p>
              </div>
            }
          }

          <!-- Step Counter Pill -->
          <div class="relative z-10 mt-6 flex items-center gap-1.5">
            @for (step of steps; track step.id) {
              <button
                type="button"
                (click)="irParaEtapa(step.id)"
                [attr.aria-label]="'Ir para etapa ' + (step.id + 1)"
                class="h-2 cursor-pointer rounded-full transition-all duration-300"
                [class]="
                  etapaAtual() === step.id
                    ? 'w-8 bg-white'
                    : 'w-2 bg-white/40 hover:bg-white/70'
                "
              ></button>
            }
          </div>
        </div>

        <!-- Right Content & Controls -->
        <div class="flex flex-1 flex-col justify-between p-6 sm:p-8">
          <div>
            <!-- Top Bar: Progress & Skip -->
            <div class="flex items-center justify-between gap-4">
              <span class="text-xs font-extrabold tracking-widest uppercase text-vpv-600 dark:text-vpv-400">
                Etapa {{ etapaAtual() + 1 }} de {{ steps.length }} · {{ stepAtual().eyebrow }}
              </span>
              <button
                type="button"
                (click)="concluir()"
                class="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
              >
                Pular tour
              </button>
            </div>

            <!-- Progress bar -->
            <div class="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
              <div
                class="h-full rounded-full bg-gradient-to-r from-vpv-500 to-vpv-600 transition-all duration-500 ease-out"
                [style.width.%]="progressoPercentual()"
              ></div>
            </div>

            <!-- Animated Copy -->
            @for (step of [stepAtual()]; track step.id) {
              <div class="vpv-animate-fade-up mt-6">
                <h2
                  id="onboarding-title"
                  class="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white"
                >
                  {{ step.title }}
                </h2>
                <p class="mt-3 text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
                  {{ step.description }}
                </p>

                <ul class="mt-5 flex flex-col gap-2.5">
                  @for (item of step.highlights; track item) {
                    <li class="flex items-start gap-2.5 text-xs font-medium text-slate-700 dark:text-zinc-200">
                      <span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-vpv-100 text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
                        <svg class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path
                            fill-rule="evenodd"
                            d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                            clip-rule="evenodd"
                          />
                        </svg>
                      </span>
                      <span>{{ item }}</span>
                    </li>
                  }
                </ul>

                @if (isUltimaEtapa()) {
                  <div class="mt-6 flex flex-wrap gap-2.5">
                    <a
                      routerLink="/cadastro"
                      (click)="concluir()"
                      class="vpv-shimmer-btn inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-vpv-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-vpv-700"
                    >
                      Usar código de cadastro
                    </a>
                    <a
                      routerLink="/login"
                      (click)="concluir()"
                      class="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-extrabold text-slate-700 transition hover:border-vpv-400 hover:text-vpv-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:border-vpv-500 dark:hover:text-vpv-300"
                    >
                      Fazer Login
                    </a>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Footer Navigation -->
          <div class="mt-8 flex items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-zinc-800">
            <button
              type="button"
              [disabled]="etapaAtual() === 0"
              (click)="anterior()"
              class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  fill-rule="evenodd"
                  d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z"
                  clip-rule="evenodd"
                />
              </svg>
              Anterior
            </button>

            @if (isUltimaEtapa()) {
              <button
                type="button"
                (click)="concluir()"
                class="vpv-shimmer-btn inline-flex cursor-pointer items-center gap-2 rounded-xl bg-vpv-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-md transition hover:bg-vpv-700"
              >
                Explorar o portal VPV
                <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fill-rule="evenodd"
                    d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                    clip-rule="evenodd"
                  />
                </svg>
              </button>
            } @else {
              <button
                type="button"
                (click)="proxima()"
                class="vpv-shimmer-btn inline-flex cursor-pointer items-center gap-2 rounded-xl bg-vpv-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-md transition hover:bg-vpv-700"
              >
                Próximo passo
                <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fill-rule="evenodd"
                    d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
                    clip-rule="evenodd"
                  />
                </svg>
              </button>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class HomeOnboardingModalComponent {
  readonly fechar = output<void>();

  protected readonly steps = ONBOARDING_STEPS;
  protected readonly etapaAtual = signal<number>(0);

  protected readonly stepAtual = computed(() => this.steps[this.etapaAtual()]);
  protected readonly isUltimaEtapa = computed(() => this.etapaAtual() === this.steps.length - 1);
  protected readonly progressoPercentual = computed(
    () => ((this.etapaAtual() + 1) / this.steps.length) * 100,
  );

  @HostListener('document:keydown', ['$event'])
  protected onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.concluir();
    } else if (event.key === 'ArrowRight' && !this.isUltimaEtapa()) {
      this.proxima();
    } else if (event.key === 'ArrowLeft' && this.etapaAtual() > 0) {
      this.anterior();
    }
  }

  protected proxima(): void {
    if (!this.isUltimaEtapa()) {
      this.etapaAtual.update((n) => n + 1);
    }
  }

  protected anterior(): void {
    if (this.etapaAtual() > 0) {
      this.etapaAtual.update((n) => n - 1);
    }
  }

  protected irParaEtapa(index: number): void {
    this.etapaAtual.set(index);
  }

  protected aoClicarBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.concluir();
    }
  }

  protected concluir(): void {
    this.fechar.emit();
  }
}
