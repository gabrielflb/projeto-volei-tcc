import { Component, computed, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealOnScrollDirective } from '../../../../shared/directives/reveal-on-scroll.directive';

interface JornadaPasso {
  numero: string;
  titulo: string;
  subtitulo: string;
  descricao: string;
  tag: string;
  acaoTexto: string;
  acaoRota: string;
}

const JORNADA_PASSOS: JornadaPasso[] = [
  {
    numero: '01',
    titulo: 'Receba seu código',
    subtitulo: 'Convite exclusivo do professor',
    descricao:
      'O Professor Master gera um código único com validade de 2 dias para liberar a inscrição na turma ideal para sua idade e nível.',
    tag: 'Validade de 48h',
    acaoTexto: 'Já tenho um código',
    acaoRota: '/cadastro',
  },
  {
    numero: '02',
    titulo: 'Envie sua ficha e foto',
    subtitulo: 'Pré-cadastro 100% online',
    descricao:
      'Preencha seus dados, escolha o nível e anexe sua foto diretamente pelo navegador. Sua ficha vai direto para aprovação do professor.',
    tag: 'Aprovação rápida',
    acaoTexto: 'Abrir ficha de cadastro',
    acaoRota: '/cadastro',
  },
  {
    numero: '03',
    titulo: 'Acompanhe sua frequência',
    subtitulo: 'Dashboard pessoal do atleta',
    descricao:
      'Depois de aprovado, acesse seu perfil para visualizar gráficos de presença nos treinos, histórico e manter seus contatos atualizados.',
    tag: 'Gráficos de evolução',
    acaoTexto: 'Acessar meu perfil',
    acaoRota: '/login',
  },
  {
    numero: '04',
    titulo: 'Dispute campeonatos',
    subtitulo: 'Convocações por e-mail e WhatsApp',
    descricao:
      'Participe dos campeonatos do VPV filtrados por turma e idade, receba alertas automáticos de data e local e registre suas conquistas.',
    tag: 'Feminino & Masculino',
    acaoTexto: 'Entrar na plataforma',
    acaoRota: '/login',
  },
];

@Component({
  selector: 'app-home-journey-section',
  standalone: true,
  imports: [RouterLink, RevealOnScrollDirective],
  template: `
    <section
      id="jornada"
      class="relative overflow-hidden border-b border-slate-200/80 bg-white py-16 transition-colors dark:border-zinc-800/80 dark:bg-zinc-900/40"
      aria-label="Como funciona o Vôlei para Vencer"
    >
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <!-- Header -->
        <div
          vpvReveal
          class="flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div class="space-y-2">
            <span class="inline-flex items-center gap-2 text-xs font-extrabold tracking-widest uppercase text-vpv-600 dark:text-vpv-400">
              <span class="h-2 w-2 rounded-full bg-vpv-500"></span>
              Onboarding · Como funciona
            </span>
            <h2 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Sua jornada no Vôlei para Vencer
            </h2>
            <p class="max-w-2xl text-sm text-slate-600 dark:text-zinc-400">
              Do primeiro convite até os campeonatos em quadra: clique em cada etapa para conhecer o fluxo completo do projeto.
            </p>
          </div>

          <button
            type="button"
            (click)="abrirTour.emit()"
            class="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl border border-vpv-200 bg-vpv-50 px-4 py-2.5 text-xs font-extrabold text-vpv-700 transition hover:-translate-y-0.5 hover:bg-vpv-100 dark:border-vpv-800/70 dark:bg-vpv-950/60 dark:text-vpv-300 dark:hover:bg-vpv-900/60"
          >
            <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                fill-rule="evenodd"
                d="M2 10a8 8 0 1116 0 8 8 0 01-16 0zm6.39-2.908a.75.75 0 01.766.027l3.5 2.25a.75.75 0 010 1.262l-3.5 2.25A.75.75 0 018 12.25v-4.5a.75.75 0 01.39-.658z"
                clip-rule="evenodd"
              />
            </svg>
            Abrir tour guiado
          </button>
        </div>

        <!-- Animated Progress Rail -->
        <div vpvReveal [vpvRevealDelay]="80" class="mt-8 hidden h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800 md:block">
          <div
            class="h-full rounded-full bg-gradient-to-r from-vpv-500 via-vpv-600 to-amber-500 transition-all duration-500 ease-out"
            [style.width.%]="((passoAtivo() + 1) / passos.length) * 100"
          ></div>
        </div>

        <!-- 4 Interactive Flexbox Step Cards -->
        <div class="mt-6 flex flex-wrap gap-4">
          @for (passo of passos; track passo.numero; let idx = $index) {
            <button
              type="button"
              vpvReveal
              [vpvRevealDelay]="idx * 90"
              (click)="passoAtivo.set(idx)"
              (mouseenter)="passoAtivo.set(idx)"
              class="group flex min-w-[230px] flex-1 basis-full cursor-pointer flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-300 hover:-translate-y-1 sm:basis-[calc(50%-0.5rem)] lg:basis-[calc(25%-0.75rem)]"
              [class]="
                passoAtivo() === idx
                  ? 'border-vpv-500 bg-gradient-to-b from-vpv-50/90 to-white shadow-lg shadow-vpv-500/10 dark:border-vpv-500 dark:from-vpv-950/60 dark:to-zinc-900'
                  : 'border-slate-200 bg-slate-50/60 hover:border-vpv-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-vpv-700'
              "
            >
              <div>
                <div class="flex items-center justify-between gap-2">
                  <span
                    class="inline-flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black transition-all duration-300"
                    [class]="
                      passoAtivo() === idx
                        ? 'scale-105 bg-vpv-600 text-white shadow-md shadow-vpv-600/30'
                        : 'bg-white text-vpv-700 ring-1 ring-slate-200 group-hover:bg-vpv-100 dark:bg-zinc-800 dark:text-vpv-300 dark:ring-zinc-700'
                    "
                  >
                    {{ passo.numero }}
                  </span>
                  <span
                    class="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                    [class]="
                      passoAtivo() === idx
                        ? 'bg-vpv-100 text-vpv-700 dark:bg-vpv-900/70 dark:text-vpv-200'
                        : 'bg-slate-200/70 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400'
                    "
                  >
                    {{ passo.tag }}
                  </span>
                </div>

                <h3 class="mt-4 text-base font-extrabold text-slate-900 dark:text-white">
                  {{ passo.titulo }}
                </h3>
                <p class="mt-1 text-xs font-semibold text-vpv-600 dark:text-vpv-400">
                  {{ passo.subtitulo }}
                </p>
                <p class="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                  {{ passo.descricao }}
                </p>
              </div>

              <div class="mt-4 flex items-center gap-1.5 text-xs font-bold text-vpv-600 dark:text-vpv-400">
                <span>{{ passoAtivo() === idx ? 'Etapa em destaque' : 'Ver detalhes' }}</span>
                <svg
                  class="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fill-rule="evenodd"
                    d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
                    clip-rule="evenodd"
                  />
                </svg>
              </div>
            </button>
          }
        </div>

        <!-- Dynamic Active Step Spotlight Bar -->
        @for (ativo of [passoSelecionado()]; track ativo.numero) {
          <div
            class="vpv-animate-fade-up mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-vpv-200/80 bg-vpv-50/70 px-6 py-4 dark:border-vpv-900/70 dark:bg-vpv-950/30 sm:flex-row sm:items-center"
          >
            <div class="flex items-center gap-3.5">
              <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-vpv-600 text-xs font-black text-white">
                {{ ativo.numero }}
              </span>
              <div>
                <p class="text-sm font-extrabold text-slate-900 dark:text-white">
                  {{ ativo.titulo }} — {{ ativo.subtitulo }}
                </p>
                <p class="text-xs text-slate-600 dark:text-zinc-300">
                  {{ ativo.descricao }}
                </p>
              </div>
            </div>

            <a
              [routerLink]="ativo.acaoRota"
              class="vpv-shimmer-btn inline-flex shrink-0 items-center gap-2 rounded-xl bg-vpv-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-vpv-700"
            >
              <span>{{ ativo.acaoTexto }}</span>
              <svg class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  fill-rule="evenodd"
                  d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
                  clip-rule="evenodd"
                />
              </svg>
            </a>
          </div>
        }
      </div>
    </section>
  `,
})
export class HomeJourneySectionComponent {
  readonly abrirTour = output<void>();

  protected readonly passos = JORNADA_PASSOS;
  protected readonly passoAtivo = signal<number>(0);
  protected readonly passoSelecionado = computed(() => this.passos[this.passoAtivo()]);
}
