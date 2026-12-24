import { Component, computed, input, output, signal } from '@angular/core';
import { AlunoPerfil } from '../../../aluno/models/aluno.models';

export interface NovoConvidadoPayload {
  nome: string;
  telefone: string | null;
  observacao: string | null;
}

@Component({
  selector: 'app-adicionar-participante-modal',
  standalone: true,
  template: `
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Adicionar participante à aula"
      (click)="aoClicarBackdrop($event)"
    >
      <div class="vpv-animate-scale-in flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <!-- Header -->
        <div class="flex items-center justify-between gap-3 border-b border-slate-100 px-6 py-4 dark:border-zinc-800">
          <div>
            <h2 class="text-lg font-extrabold text-slate-900 dark:text-white">
              Adicionar à aula
            </h2>
            <p class="text-xs text-slate-500 dark:text-zinc-400">
              Inclua alunos de outras turmas ou convidados (aula experimental/visitantes).
            </p>
          </div>
          <button
            type="button"
            (click)="fechar.emit()"
            aria-label="Fechar"
            class="cursor-pointer rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </button>
        </div>

        <!-- Tabs -->
        <div class="flex gap-2 border-b border-slate-100 bg-slate-50/70 px-6 py-3 dark:border-zinc-800 dark:bg-zinc-950/50">
          <button
            type="button"
            (click)="abaAtiva.set('outra-turma')"
            class="flex-1 cursor-pointer rounded-xl px-4 py-2 text-xs font-extrabold transition"
            [class]="
              abaAtiva() === 'outra-turma'
                ? 'bg-vpv-600 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-vpv-700 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700'
            "
          >
            Aluno de outra turma ({{ alunosDisponiveis().length }})
          </button>
          <button
            type="button"
            (click)="abaAtiva.set('convidado')"
            class="flex-1 cursor-pointer rounded-xl px-4 py-2 text-xs font-extrabold transition"
            [class]="
              abaAtiva() === 'convidado'
                ? 'bg-vpv-600 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-vpv-700 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700'
            "
          >
            + Novo convidado
          </button>
        </div>

        <!-- Body -->
        <div class="flex-1 overflow-y-auto p-6">
          @if (abaAtiva() === 'outra-turma') {
            <div class="flex flex-col gap-4">
              <div class="relative">
                <input
                  type="search"
                  [value]="busca()"
                  (input)="atualizarBusca($event)"
                  placeholder="Buscar aluno por nome ou turma..."
                  class="block w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>

              @if (alunosFiltrados().length === 0) {
                <div class="rounded-2xl border border-dashed border-slate-300 px-4 py-10 text-center dark:border-zinc-700">
                  <p class="text-sm font-bold text-slate-700 dark:text-zinc-200">
                    Nenhum aluno disponível de outra turma encontrado.
                  </p>
                  <p class="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                    Todos os alunos correspondentes já estão nesta lista de presença.
                  </p>
                </div>
              } @else {
                <div class="flex flex-col gap-2.5">
                  @for (aluno of alunosFiltrados(); track aluno.id) {
                    <div class="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 transition hover:border-vpv-300 dark:border-zinc-800 dark:bg-zinc-950/60">
                      <div class="flex min-w-0 items-center gap-3">
                        @if (fotosPorAluno()[aluno.id]) {
                          <img
                            [src]="fotosPorAluno()[aluno.id]"
                            [alt]="aluno.nome"
                            class="h-11 w-11 shrink-0 rounded-xl object-cover"
                          />
                        } @else {
                          <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-vpv-600 text-xs font-black text-white">
                            {{ iniciais(aluno.nome) }}
                          </div>
                        }

                        <div class="min-w-0">
                          <p class="truncate text-sm font-bold text-slate-900 dark:text-white">
                            {{ aluno.nome }}
                          </p>
                          <p class="truncate text-xs text-slate-500 dark:text-zinc-400">
                            {{ formatarTurma(aluno) }}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        (click)="adicionarAlunoOutraTurma.emit(aluno)"
                        class="shrink-0 cursor-pointer rounded-xl bg-vpv-600 px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-vpv-700"
                      >
                        + Adicionar
                      </button>
                    </div>
                  }
                </div>
              }
            </div>
          } @else {
            <form (submit)="salvarConvidado($event)" class="flex flex-col gap-4">
              <div>
                <label class="mb-1.5 block text-xs font-bold text-slate-700 dark:text-zinc-300">
                  Nome do convidado *
                </label>
                <input
                  type="text"
                  required
                  [value]="nomeConvidado()"
                  (input)="atualizarCampo(nomeConvidado, $event)"
                  placeholder="Ex.: Rafael Souza"
                  class="block w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>

              <div>
                <label class="mb-1.5 block text-xs font-bold text-slate-700 dark:text-zinc-300">
                  Telefone / WhatsApp (opcional)
                </label>
                <input
                  type="tel"
                  [value]="telefoneConvidado()"
                  (input)="atualizarCampo(telefoneConvidado, $event)"
                  placeholder="Ex.: (71) 99999-0000"
                  class="block w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>

              <div>
                <label class="mb-1.5 block text-xs font-bold text-slate-700 dark:text-zinc-300">
                  Observação (opcional)
                </label>
                <input
                  type="text"
                  [value]="observacaoConvidado()"
                  (input)="atualizarCampo(observacaoConvidado, $event)"
                  placeholder="Ex.: Aula experimental · amigo da Mariana"
                  class="block w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>

              <div class="mt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  (click)="fechar.emit()"
                  class="cursor-pointer rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  [disabled]="nomeConvidado().trim().length < 2"
                  class="cursor-pointer rounded-xl bg-vpv-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-vpv-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Adicionar convidado à aula
                </button>
              </div>
            </form>
          }
        </div>
      </div>
    </div>
  `,
})
export class AdicionarParticipanteModalComponent {
  readonly abaInicial = input<'outra-turma' | 'convidado'>('outra-turma');
  readonly alunosDisponiveis = input.required<AlunoPerfil[]>();
  readonly fotosPorAluno = input<Record<number, string>>({});

  readonly fechar = output<void>();
  readonly adicionarAlunoOutraTurma = output<AlunoPerfil>();
  readonly adicionarConvidado = output<NovoConvidadoPayload>();

  protected readonly abaAtiva = signal<'outra-turma' | 'convidado'>('outra-turma');
  protected readonly busca = signal<string>('');
  protected readonly nomeConvidado = signal<string>('');
  protected readonly telefoneConvidado = signal<string>('');
  protected readonly observacaoConvidado = signal<string>('');

  ngOnInit(): void {
    this.abaAtiva.set(this.abaInicial());
  }

  protected readonly alunosFiltrados = computed(() => {
    const termo = this.busca().trim().toLowerCase();
    if (!termo) {
      return this.alunosDisponiveis();
    }
    return this.alunosDisponiveis().filter(
      (a) =>
        a.nome.toLowerCase().includes(termo) ||
        (a.divisaoTurma ?? '').toLowerCase().includes(termo) ||
        (a.generoTurma ?? '').toLowerCase().includes(termo) ||
        (a.categoria ?? '').toLowerCase().includes(termo),
    );
  });

  protected atualizarBusca(event: Event): void {
    this.busca.set((event.target as HTMLInputElement).value);
  }

  protected atualizarCampo(alvo: ReturnType<typeof signal<string>>, event: Event): void {
    alvo.set((event.target as HTMLInputElement).value);
  }

  protected salvarConvidado(event: Event): void {
    event.preventDefault();
    const nome = this.nomeConvidado().trim();
    if (nome.length < 2) {
      return;
    }

    this.adicionarConvidado.emit({
      nome,
      telefone: this.telefoneConvidado().trim() || null,
      observacao: this.observacaoConvidado().trim() || null,
    });

    this.nomeConvidado.set('');
    this.telefoneConvidado.set('');
    this.observacaoConvidado.set('');
  }

  protected aoClicarBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.fechar.emit();
    }
  }

  protected iniciais(nome: string): string {
    const partes = nome.trim().split(/\s+/);
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
  }

  protected formatarTurma(aluno: AlunoPerfil): string {
    const div =
      aluno.divisaoTurma === 'INICIANTES'
        ? 'Iniciantes'
        : aluno.divisaoTurma === 'INTERMEDIARIOS'
          ? 'Intermediários'
          : aluno.divisaoTurma === 'AVANCADOS'
            ? 'Avançados'
            : 'Geral';
    const gen =
      aluno.generoTurma === 'FEMININO'
        ? 'Feminino'
        : aluno.generoTurma === 'MASCULINO'
          ? 'Masculino'
          : 'Misto';
    return `${div} · ${gen}${aluno.categoria ? ' (' + aluno.categoria + ')' : ''}`;
  }
}
