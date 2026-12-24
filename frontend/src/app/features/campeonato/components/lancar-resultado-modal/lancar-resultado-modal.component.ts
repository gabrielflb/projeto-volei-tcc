import { Component, OnInit, computed, input, output, signal } from '@angular/core';
import { AlunoPerfil } from '../../../aluno/models/aluno.models';
import { Campeonato, LancarResultadoCampeonatoRequest } from '../../models/campeonato.models';

interface PresetsColocacao {
  colocacao: number | null;
  label: string;
  resumo: string;
}

const COLOCACAO_PRESETS: PresetsColocacao[] = [
  { colocacao: 1, label: '1º Lugar · Campeão', resumo: '🥇 1º Lugar' },
  { colocacao: 2, label: '2º Lugar · Vice-Campeão', resumo: '🥈 2º Lugar' },
  { colocacao: 3, label: '3º Lugar · Bronze', resumo: '🥉 3º Lugar' },
  { colocacao: 4, label: '4º Lugar · Semifinalista', resumo: '4º Lugar' },
  { colocacao: null, label: 'Participação Destaque', resumo: 'Participação' },
];

@Component({
  selector: 'app-lancar-resultado-modal',
  standalone: true,
  template: `
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Lançar resultado do campeonato"
      (click)="aoClicarBackdrop($event)"
    >
      <div class="vpv-animate-scale-in flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <!-- Header -->
        <div class="flex items-start justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-vpv-600 to-vpv-700 px-6 py-5 text-white dark:border-zinc-800">
          <div>
            <span class="text-[11px] font-extrabold uppercase tracking-widest text-vpv-100">
              Resultado & Conquista no Perfil dos Alunos
            </span>
            <h2 class="mt-1 text-lg font-extrabold">
              {{ campeonato().nome }}
            </h2>
          </div>
          <button
            type="button"
            (click)="fechar.emit()"
            aria-label="Fechar"
            class="cursor-pointer rounded-xl p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"
          >
            <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </button>
        </div>

        <!-- Body -->
        <form (submit)="confirmar($event)" class="flex flex-1 flex-col gap-5 overflow-y-auto p-6">
          <!-- Presets de Colocação -->
          <div>
            <span class="mb-2 block text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Colocação da Equipe (atalhos rápidos)
            </span>
            <div class="flex flex-wrap gap-2">
              @for (preset of presets; track preset.label) {
                <button
                  type="button"
                  (click)="aplicarPreset(preset)"
                  class="cursor-pointer rounded-xl px-3.5 py-2 text-xs font-extrabold transition"
                  [class]="
                    resultadoEquipe() === preset.label
                      ? 'bg-vpv-600 text-white shadow-sm'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-vpv-400 hover:text-vpv-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200'
                  "
                >
                  {{ preset.resumo }}
                </button>
              }
            </div>
          </div>

          <!-- Campos Colocação + Título da Conquista -->
          <div class="flex flex-wrap gap-4">
            <div class="w-32 shrink-0">
              <label class="mb-1.5 block text-xs font-bold text-slate-700 dark:text-zinc-300">
                Colocação (Nº)
              </label>
              <input
                type="number"
                min="1"
                [value]="colocacaoEquipe() ?? ''"
                (input)="atualizarColocacao($event)"
                placeholder="Ex: 1"
                class="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div class="min-w-[220px] flex-1">
              <label class="mb-1.5 block text-xs font-bold text-slate-700 dark:text-zinc-300">
                Título do Resultado / Conquista *
              </label>
              <input
                type="text"
                required
                [value]="resultadoEquipe()"
                (input)="atualizarResultado($event)"
                placeholder="Ex.: 1º Lugar · Campeão"
                class="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>
          </div>

          <!-- Observação -->
          <div>
            <label class="mb-1.5 block text-xs font-bold text-slate-700 dark:text-zinc-300">
              Detalhes da conquista (opcional)
            </label>
            <textarea
              rows="2"
              [value]="observacaoResultado()"
              (input)="atualizarObservacao($event)"
              placeholder="Ex.: Equipe venceu todos os jogos por 2x0 e conquistou o troféu da etapa."
              class="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            ></textarea>
          </div>

          <!-- Alunos que receberão a conquista no perfil -->
          <div class="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p class="text-xs font-extrabold text-slate-900 dark:text-white">
                  Atletas que receberão esta conquista no perfil ({{ selecionadosIds().length }})
                </p>
                <p class="text-[11px] text-slate-500 dark:text-zinc-400">
                  Marque os alunos da equipe que disputaram este campeonato.
                </p>
              </div>
              <button
                type="button"
                (click)="alternarTodosAlunos()"
                class="cursor-pointer text-xs font-extrabold text-vpv-600 hover:underline dark:text-vpv-400"
              >
                {{ todosMarcados() ? 'Desmarcar todos' : 'Marcar todos' }}
              </button>
            </div>

            @if (alunosElegiveis().length === 0) {
              <p class="mt-3 text-xs text-slate-500 dark:text-zinc-400">
                A conquista será vinculada automaticamente a todos os inscritos neste campeonato.
              </p>
            } @else {
              <div class="mt-3 flex max-h-40 flex-wrap gap-2 overflow-y-auto">
                @for (aluno of alunosElegiveis(); track aluno.id) {
                  <button
                    type="button"
                    (click)="alternarAluno(aluno.id)"
                    class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition"
                    [class]="
                      estaSelecionado(aluno.id)
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:border-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-200'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-vpv-300 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
                    "
                  >
                    <span>{{ estaSelecionado(aluno.id) ? '✓' : '+' }}</span>
                    <span>{{ aluno.nome }}</span>
                  </button>
                }
              </div>
            }
          </div>

          <!-- Encerrar campeonato -->
          <label class="inline-flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-slate-700 dark:text-zinc-300">
            <input
              type="checkbox"
              [checked]="encerrarCampeonato()"
              (change)="encerrarCampeonato.set($any($event.target).checked)"
              class="h-4 w-4 rounded accent-vpv-600"
            />
            <span>Marcar este campeonato como encerrado após lançar o resultado</span>
          </label>

          <!-- Footer -->
          <div class="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-zinc-800">
            <button
              type="button"
              (click)="fechar.emit()"
              class="cursor-pointer rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              [disabled]="salvando() || resultadoEquipe().trim().length < 2"
              class="cursor-pointer rounded-xl bg-vpv-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-vpv-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {{ salvando() ? 'Salvando conquista...' : 'Salvar Resultado e Vincular Conquistas' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class LancarResultadoCampeonatoModalComponent implements OnInit {
  readonly campeonato = input.required<Campeonato>();
  readonly alunos = input<AlunoPerfil[]>([]);
  readonly salvando = input<boolean>(false);

  readonly fechar = output<void>();
  readonly salvar = output<LancarResultadoCampeonatoRequest>();

  protected readonly presets = COLOCACAO_PRESETS;
  protected readonly colocacaoEquipe = signal<number | null>(1);
  protected readonly resultadoEquipe = signal<string>('1º Lugar · Campeão');
  protected readonly observacaoResultado = signal<string>('');
  protected readonly encerrarCampeonato = signal<boolean>(true);
  protected readonly selecionadosIds = signal<number[]>([]);

  protected readonly alunosElegiveis = computed(() => {
    const camp = this.campeonato();
    const filtrados = this.alunos().filter((a) => {
      if (!a.ativo) return false;
      const okDiv = !camp.divisaoTurma || a.divisaoTurma === camp.divisaoTurma;
      const okGen = !camp.generoTurma || camp.generoTurma === 'MISTO' || a.generoTurma === camp.generoTurma;
      return okDiv && okGen;
    });
    return filtrados.length > 0 ? filtrados : this.alunos().filter((a) => a.ativo);
  });

  protected readonly todosMarcados = computed(
    () =>
      this.alunosElegiveis().length > 0 &&
      this.selecionadosIds().length === this.alunosElegiveis().length,
  );

  ngOnInit(): void {
    const camp = this.campeonato();
    if (camp.resultadoEquipe) {
      this.resultadoEquipe.set(camp.resultadoEquipe);
      this.colocacaoEquipe.set(camp.colocacaoEquipe ?? null);
      this.observacaoResultado.set(camp.observacaoResultado ?? '');
    }
    this.selecionadosIds.set(this.alunosElegiveis().map((a) => a.id));
  }

  protected aplicarPreset(preset: PresetsColocacao): void {
    this.colocacaoEquipe.set(preset.colocacao);
    this.resultadoEquipe.set(preset.label);
  }

  protected atualizarColocacao(event: Event): void {
    const valor = (event.target as HTMLInputElement).value;
    const num = valor ? Number(valor) : null;
    this.colocacaoEquipe.set(num);
    if (num && num >= 1) {
      if (num === 1) this.resultadoEquipe.set('1º Lugar · Campeão');
      else if (num === 2) this.resultadoEquipe.set('2º Lugar · Vice-Campeão');
      else if (num === 3) this.resultadoEquipe.set('3º Lugar · Bronze');
      else this.resultadoEquipe.set(`${num}º Lugar`);
    }
  }

  protected atualizarResultado(event: Event): void {
    this.resultadoEquipe.set((event.target as HTMLInputElement).value);
  }

  protected atualizarObservacao(event: Event): void {
    this.observacaoResultado.set((event.target as HTMLTextAreaElement).value);
  }

  protected estaSelecionado(alunoId: number): boolean {
    return this.selecionadosIds().includes(alunoId);
  }

  protected alternarAluno(alunoId: number): void {
    this.selecionadosIds.update((ids) =>
      ids.includes(alunoId) ? ids.filter((id) => id !== alunoId) : [...ids, alunoId],
    );
  }

  protected alternarTodosAlunos(): void {
    if (this.todosMarcados()) {
      this.selecionadosIds.set([]);
    } else {
      this.selecionadosIds.set(this.alunosElegiveis().map((a) => a.id));
    }
  }

  protected aoClicarBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.fechar.emit();
    }
  }

  protected confirmar(event: Event): void {
    event.preventDefault();
    const resultado = this.resultadoEquipe().trim();
    if (resultado.length < 2) return;

    this.salvar.emit({
      colocacaoEquipe: this.colocacaoEquipe(),
      resultadoEquipe: resultado,
      observacaoResultado: this.observacaoResultado().trim() || null,
      encerrarCampeonato: this.encerrarCampeonato(),
      participantesIds: this.selecionadosIds(),
    });
  }
}
