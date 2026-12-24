import { DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { AppShellComponent } from '../../../../shared/components/app-shell/app-shell.component';
import { UiAlertComponent } from '../../../../shared/components/ui-alert/ui-alert.component';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';
import { AlunoPerfil } from '../../../aluno/models/aluno.models';
import { AlunoPerfilService } from '../../../aluno/services/aluno-perfil.service';
import { DivisaoTurma } from '../../../precadastro/models/precadastro.models';
import {
  AdicionarParticipanteModalComponent,
  NovoConvidadoPayload,
} from '../../components/adicionar-participante-modal/adicionar-participante-modal.component';
import { ChamadaAlunoCardComponent } from '../../components/chamada-aluno-card/chamada-aluno-card.component';
import {
  AulaChamadaResponse,
  ConvidadoAulaItem,
  DIVISOES_TURMA_OPCOES,
  GENEROS_TURMA_OPCOES,
  GeneroTurmaAula,
  LancarAulaChamadaRequest,
  StatusPresenca,
} from '../../models/frequencia.models';
import { FrequenciaService } from '../../services/frequencia.service';

@Component({
  selector: 'app-chamada-page',
  standalone: true,
  imports: [
    DatePipe,
    AppShellComponent,
    UiAlertComponent,
    UiButtonComponent,
    ChamadaAlunoCardComponent,
    AdicionarParticipanteModalComponent,
  ],
  template: `
    <app-shell
      pageTitle="Lista de Presença"
      pageSubtitle="Escolha a turma, clique na foto ou nome do aluno para marcar presença e lance a aula."
    >
      <div class="flex flex-col gap-6">
        @if (feedbackSucesso()) {
          <app-ui-alert
            variant="success"
            [message]="feedbackSucesso()"
            [dismissible]="true"
            (dismissed)="feedbackSucesso.set('')"
          />
        }

        @if (feedbackErro()) {
          <app-ui-alert
            variant="error"
            [message]="feedbackErro()"
            [dismissible]="true"
            (dismissed)="feedbackErro.set('')"
          />
        }

        @if (frequenciaService.modoOfflineAulas()) {
          <app-ui-alert
            variant="info"
            message="Modo demonstração ativo: as aulas lançadas ficam salvas localmente no navegador enquanto o backend HTTPS não estiver conectado."
          />
        }

        <!-- 1. Configuração da Aula & Turma -->
        <section class="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
          <div class="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 dark:border-zinc-800 lg:flex-row lg:items-center">
            <div>
              <span class="text-xs font-extrabold tracking-widest uppercase text-vpv-600 dark:text-vpv-400">
                Configuração da Aula
              </span>
              <h2 class="mt-0.5 text-xl font-extrabold text-slate-900 dark:text-white">
                Selecione a turma para iniciar a chamada
              </h2>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                (click)="abrirModal('outra-turma')"
                class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-vpv-200 bg-vpv-50 px-3.5 py-2 text-xs font-extrabold text-vpv-700 transition hover:bg-vpv-100 dark:border-vpv-800/70 dark:bg-vpv-950/60 dark:text-vpv-300 dark:hover:bg-vpv-900/60"
              >
                + Aluno de outra turma
              </button>
              <button
                type="button"
                (click)="abrirModal('convidado')"
                class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-700 transition hover:border-vpv-300 hover:text-vpv-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:border-vpv-600"
              >
                + Adicionar convidado
              </button>
            </div>
          </div>

          <!-- Turma pills + Date/Title -->
          <div class="mt-5 flex flex-col gap-5">
            <div class="flex flex-wrap gap-5">
              <!-- Divisão -->
              <div class="min-w-[240px] flex-1">
                <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Nível / Divisão da Turma
                </span>
                <div class="flex flex-wrap gap-2">
                  @for (div of divisoesOpcoes; track div.valor) {
                    <button
                      type="button"
                      (click)="selecionarDivisao(div.valor)"
                      class="cursor-pointer rounded-xl px-4 py-2 text-xs font-extrabold transition"
                      [class]="
                        divisaoSelecionada() === div.valor
                          ? 'bg-vpv-600 text-white shadow-sm shadow-vpv-600/25'
                          : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-vpv-300 hover:text-vpv-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                      "
                    >
                      {{ div.label }}
                    </button>
                  }
                </div>
              </div>

              <!-- Gênero -->
              <div class="min-w-[240px] flex-1">
                <span class="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Turma (Gênero)
                </span>
                <div class="flex flex-wrap gap-2">
                  @for (gen of generosOpcoes; track gen.valor) {
                    <button
                      type="button"
                      (click)="selecionarGenero(gen.valor)"
                      class="cursor-pointer rounded-xl px-4 py-2 text-xs font-extrabold transition"
                      [class]="
                        generoSelecionado() === gen.valor
                          ? 'bg-vpv-600 text-white shadow-sm shadow-vpv-600/25'
                          : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-vpv-300 hover:text-vpv-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                      "
                    >
                      {{ gen.label }}
                    </button>
                  }
                </div>
              </div>
            </div>

            <!-- Título, Data e Observação -->
            <div class="flex flex-wrap gap-4">
              <div class="min-w-[240px] flex-[2]">
                <label class="mb-1.5 block text-xs font-bold text-slate-700 dark:text-zinc-300">
                  Título da Aula *
                </label>
                <input
                  type="text"
                  [value]="tituloAula()"
                  (input)="aoEditarTitulo($event)"
                  placeholder="Ex.: Treino Técnico · Intermediários Feminino"
                  class="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>

              <div class="min-w-[170px] flex-1">
                <label class="mb-1.5 block text-xs font-bold text-slate-700 dark:text-zinc-300">
                  Data da Aula *
                </label>
                <input
                  type="date"
                  [value]="dataAula()"
                  (input)="atualizarTexto(dataAula, $event)"
                  class="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>

              <div class="min-w-[220px] flex-[2]">
                <label class="mb-1.5 block text-xs font-bold text-slate-700 dark:text-zinc-300">
                  Observação do treino (opcional)
                </label>
                <input
                  type="text"
                  [value]="observacaoAula()"
                  (input)="atualizarTexto(observacaoAula, $event)"
                  placeholder="Ex.: Treino de saque, recepção e coletivo"
                  class="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </div>
            </div>
          </div>
        </section>

        <!-- 2. Resumo em Tempo Real + Ações Rápidas -->
        <section class="flex flex-wrap items-stretch gap-4">
          <div class="min-w-[155px] flex-1 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/25">
            <p class="text-xs font-bold text-emerald-700 dark:text-emerald-300">Presentes na aula</p>
            <p class="mt-1 text-2xl font-black text-emerald-900 dark:text-white">
              {{ totalPresentesGeral() }}
              <span class="text-sm font-semibold text-emerald-700/80 dark:text-emerald-300">
                / {{ totalParticipantesAula() }}
              </span>
            </p>
          </div>

          <div class="min-w-[155px] flex-1 rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <p class="text-xs font-bold text-slate-500 dark:text-zinc-400">Ausentes / Faltas</p>
            <p class="mt-1 text-2xl font-black text-slate-900 dark:text-white">
              {{ totalAusentesAlunos() }}
            </p>
          </div>

          <div class="min-w-[155px] flex-1 rounded-2xl border border-vpv-200 bg-vpv-50/70 p-4 dark:border-vpv-900/60 dark:bg-vpv-950/30">
            <p class="text-xs font-bold text-vpv-700 dark:text-vpv-300">Outras turmas</p>
            <p class="mt-1 text-2xl font-black text-vpv-900 dark:text-white">
              {{ alunosOutraTurma().length }}
            </p>
          </div>

          <div class="min-w-[155px] flex-1 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/60 dark:bg-amber-950/25">
            <p class="text-xs font-bold text-amber-700 dark:text-amber-300">Convidados</p>
            <p class="mt-1 text-2xl font-black text-amber-900 dark:text-white">
              {{ convidadosPresentes() }}
              <span class="text-sm font-semibold text-amber-700/80 dark:text-amber-300">
                / {{ convidados().length }}
              </span>
            </p>
          </div>
        </section>

        <!-- Action Toolbar -->
        <div class="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 dark:border-zinc-800 dark:bg-zinc-900 sm:flex-row sm:items-center">
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              (click)="marcarTodosPresentes()"
              class="cursor-pointer rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-emerald-700"
            >
              Marcar todos presentes
            </button>
            <button
              type="button"
              (click)="limparMarcacoes()"
              class="cursor-pointer rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Limpar marcações
            </button>
          </div>

          <div class="flex items-center gap-3">
            <div class="hidden items-center gap-2 sm:flex">
              <div class="h-2 w-28 overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
                <div
                  class="h-full rounded-full bg-emerald-500 transition-all duration-300"
                  [style.width.%]="percentualPresencaAula()"
                ></div>
              </div>
              <span class="text-xs font-extrabold text-slate-700 dark:text-zinc-300">
                {{ percentualPresencaAula() }}%
              </span>
            </div>

            <app-ui-button
              variant="primary"
              size="md"
              [loading]="salvandoAula()"
              [disabled]="totalParticipantesAula() === 0"
              (click)="lancarAula()"
            >
              Lançar Aula e Salvar Presença
            </app-ui-button>
          </div>
        </div>

        <!-- 3. Lista Clicável de Alunos da Turma -->
        <section class="flex flex-col gap-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-base font-extrabold text-slate-900 dark:text-white">
              Alunos da turma · {{ labelTurmaAtual() }} ({{ alunosDaTurma().length }})
            </h3>
            <span class="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Toque ou clique na foto/nome de cada aluno para marcar presença
            </span>
          </div>

          @if (carregandoAlunos()) {
            <div class="flex flex-wrap gap-4">
              @for (item of [1, 2, 3, 4]; track item) {
                <div class="h-40 min-w-[260px] flex-1 basis-full animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 sm:basis-[calc(50%-0.5rem)] lg:basis-[calc(33.333%-0.75rem)]"></div>
              }
            </div>
          } @else if (alunosDaTurma().length === 0) {
            <div class="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center dark:border-zinc-800 dark:bg-zinc-900">
              <p class="text-sm font-extrabold text-slate-800 dark:text-zinc-200">
                Nenhum aluno cadastrado exatamente nesta combinação de turma.
              </p>
              <p class="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                Você pode selecionar "Misto (Todas)" ou adicionar alunos de outras turmas e convidados clicando nos botões acima.
              </p>
            </div>
          } @else {
            <div class="flex flex-wrap items-stretch gap-4">
              @for (aluno of alunosDaTurma(); track aluno.id) {
                <div class="flex min-w-[260px] flex-1 basis-full sm:basis-[calc(50%-0.5rem)] sm:max-w-[calc(50%-0.5rem)] lg:basis-[calc(33.333%-0.7rem)] lg:max-w-[calc(33.333%-0.7rem)]">
                  <app-chamada-aluno-card
                    class="flex w-full"
                    [aluno]="aluno"
                    [status]="obterStatusAluno(aluno.id)"
                    [fotoSrc]="obterFotoAluno(aluno.id)"
                    [outraTurma]="false"
                    (alternarPresenca)="alternarPresencaAluno(aluno.id)"
                    (selecionarStatus)="definirStatusAluno(aluno.id, $event)"
                  />
                </div>
              }
            </div>
          }
        </section>

        <!-- 4. Alunos de Outras Turmas Adicionados na Aula -->
        @if (alunosOutraTurma().length > 0) {
          <section class="flex flex-col gap-3">
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-base font-extrabold text-vpv-700 dark:text-vpv-400">
                Alunos de outras turmas nesta aula ({{ alunosOutraTurma().length }})
              </h3>
              <button
                type="button"
                (click)="abrirModal('outra-turma')"
                class="cursor-pointer text-xs font-extrabold text-vpv-600 hover:underline dark:text-vpv-400"
              >
                + Adicionar mais
              </button>
            </div>

            <div class="flex flex-wrap items-stretch gap-4">
              @for (aluno of alunosOutraTurma(); track aluno.id) {
                <div class="flex min-w-[260px] flex-1 basis-full sm:basis-[calc(50%-0.5rem)] sm:max-w-[calc(50%-0.5rem)] lg:basis-[calc(33.333%-0.7rem)] lg:max-w-[calc(33.333%-0.7rem)]">
                  <app-chamada-aluno-card
                    class="flex w-full"
                    [aluno]="aluno"
                    [status]="obterStatusAluno(aluno.id)"
                    [fotoSrc]="obterFotoAluno(aluno.id)"
                    [outraTurma]="true"
                    (alternarPresenca)="alternarPresencaAluno(aluno.id)"
                    (selecionarStatus)="definirStatusAluno(aluno.id, $event)"
                    (remover)="removerAlunoOutraTurma(aluno.id)"
                  />
                </div>
              }
            </div>
          </section>
        }

        <!-- 5. Convidados / Visitantes na Aula -->
        @if (convidados().length > 0) {
          <section class="flex flex-col gap-3">
            <div class="flex items-center justify-between gap-2">
              <h3 class="text-base font-extrabold text-amber-700 dark:text-amber-400">
                Convidados nesta aula ({{ convidados().length }})
              </h3>
              <button
                type="button"
                (click)="abrirModal('convidado')"
                class="cursor-pointer text-xs font-extrabold text-vpv-600 hover:underline dark:text-vpv-400"
              >
                + Novo convidado
              </button>
            </div>

            <div class="flex flex-wrap items-stretch gap-4">
              @for (conv of convidados(); track conv.localId) {
                <div
                  role="button"
                  tabindex="0"
                  (click)="alternarPresencaConvidado(conv.localId)"
                  (keydown.enter)="alternarPresencaConvidado(conv.localId)"
                  class="flex min-w-[260px] flex-1 basis-full cursor-pointer select-none items-center justify-between gap-3 rounded-2xl border-2 p-4 transition sm:basis-[calc(50%-0.5rem)] sm:max-w-[calc(50%-0.5rem)] lg:basis-[calc(33.333%-0.7rem)] lg:max-w-[calc(33.333%-0.7rem)]"
                  [class]="
                    conv.presente
                      ? 'border-emerald-500 bg-emerald-50/60 dark:border-emerald-500/80 dark:bg-emerald-950/25'
                      : 'border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
                  "
                >
                  <div class="flex min-w-0 items-center gap-3">
                    <div
                      class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-black text-white"
                      [class]="conv.presente ? 'bg-emerald-600' : 'bg-amber-500'"
                    >
                      {{ iniciaisTexto(conv.nome) }}
                    </div>
                    <div class="min-w-0">
                      <div class="flex items-center gap-1.5">
                        <span class="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold uppercase text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                          Convidado
                        </span>
                        <span
                          class="rounded-full px-2 py-0.5 text-[10px] font-extrabold"
                          [class]="
                            conv.presente
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200'
                              : 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400'
                          "
                        >
                          {{ conv.presente ? 'Presente' : 'Ausente' }}
                        </span>
                      </div>
                      <p class="mt-1 truncate text-sm font-extrabold text-slate-900 dark:text-white">
                        {{ conv.nome }}
                      </p>
                      <p class="truncate text-xs text-slate-500 dark:text-zinc-400">
                        {{ conv.observacao || conv.telefone || 'Visitante / Aula experimental' }}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    title="Remover convidado"
                    (click)="$event.stopPropagation(); removerConvidado(conv.localId)"
                    class="shrink-0 cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-red-100 hover:text-red-700 dark:hover:bg-red-950/60 dark:hover:text-red-300"
                  >
                    <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                    </svg>
                  </button>
                </div>
              }
            </div>
          </section>
        }

        <!-- 6. Histórico de Aulas Lançadas -->
        <section class="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-base font-extrabold text-slate-900 dark:text-white">
                Histórico de Aulas Lançadas
              </h3>
              <p class="text-xs text-slate-500 dark:text-zinc-400">
                Últimas chamadas registradas por turma, com resumo de presentes, outras turmas e convidados.
              </p>
            </div>
            <span class="rounded-full bg-vpv-50 px-3 py-1 text-xs font-extrabold text-vpv-700 dark:bg-vpv-950/70 dark:text-vpv-300">
              {{ historicoAulas().length }} aula(s)
            </span>
          </div>

          @if (historicoAulas().length === 0) {
            <div class="mt-4 rounded-2xl border border-dashed border-slate-200 px-4 py-8 text-center dark:border-zinc-800">
              <p class="text-sm font-semibold text-slate-600 dark:text-zinc-400">
                Nenhuma aula lançada ainda. Marque as presenças acima e clique em "Lançar Aula e Salvar Presença".
              </p>
            </div>
          } @else {
            <div class="mt-4 flex flex-col gap-3">
              @for (aula of historicoAulas(); track aula.id) {
                <div class="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50 sm:flex-row sm:items-center">
                  <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="rounded-lg bg-vpv-100 px-2.5 py-0.5 text-[11px] font-extrabold text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
                        {{ formatarDivisao(aula.divisaoTurma) }} · {{ formatarGenero(aula.generoTurma) }}
                      </span>
                      <span class="text-xs font-semibold text-slate-500 dark:text-zinc-400">
                        {{ aula.dataAula | date: 'dd/MM/yyyy' }}
                      </span>
                    </div>
                    <p class="mt-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
                      {{ aula.titulo }}
                    </p>
                    @if (aula.observacao) {
                      <p class="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                        {{ aula.observacao }}
                      </p>
                    }
                  </div>

                  <div class="flex shrink-0 flex-wrap items-center gap-2 text-xs font-extrabold">
                    <span class="rounded-xl bg-emerald-100 px-3 py-1.5 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                      {{ aula.totalPresentes }} presentes
                    </span>
                    <span class="rounded-xl bg-slate-200/80 px-3 py-1.5 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {{ aula.totalFaltas }} faltas
                    </span>
                    @if (aula.totalOutraTurma > 0) {
                      <span class="rounded-xl bg-vpv-100 px-3 py-1.5 text-vpv-800 dark:bg-vpv-950/70 dark:text-vpv-300">
                        +{{ aula.totalOutraTurma }} outra turma
                      </span>
                    }
                    @if (aula.totalConvidados > 0) {
                      <span class="rounded-xl bg-amber-100 px-3 py-1.5 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                        +{{ aula.totalConvidados }} convidado(s)
                      </span>
                    }
                  </div>
                </div>
              }
            </div>
          }
        </section>
      </div>

      <!-- Modal Adicionar Aluno de Outra Turma ou Convidado -->
      @if (modalAberto()) {
        <app-adicionar-participante-modal
          [abaInicial]="abaModalInicial()"
          [alunosDisponiveis]="alunosDisponiveisOutraTurma()"
          [fotosPorAluno]="fotosPorAluno()"
          (fechar)="modalAberto.set(false)"
          (adicionarAlunoOutraTurma)="adicionarAlunoDeOutraTurma($event)"
          (adicionarConvidado)="adicionarConvidado($event)"
        />
      }
    </app-shell>
  `,
})
export class ChamadaPageComponent implements OnInit, OnDestroy {
  private readonly alunoService = inject(AlunoPerfilService);
  protected readonly frequenciaService = inject(FrequenciaService);

  protected readonly divisoesOpcoes = DIVISOES_TURMA_OPCOES;
  protected readonly generosOpcoes = GENEROS_TURMA_OPCOES;

  protected readonly todosAlunos = signal<AlunoPerfil[]>([]);
  protected readonly carregandoAlunos = signal<boolean>(true);
  protected readonly fotosPorAluno = signal<Record<number, string>>({});

  protected readonly divisaoSelecionada = signal<DivisaoTurma>('INTERMEDIARIOS');
  protected readonly generoSelecionado = signal<GeneroTurmaAula>('FEMININO');
  protected readonly dataAula = signal<string>(this.hojeIso());
  protected readonly tituloAula = signal<string>('Treino · Intermediários Feminino');
  protected readonly tituloEditadoManualmente = signal<boolean>(false);
  protected readonly observacaoAula = signal<string>('');

  protected readonly statusPorAluno = signal<Record<number, StatusPresenca>>({});
  protected readonly alunosOutraTurmaIds = signal<number[]>([]);
  protected readonly convidados = signal<ConvidadoAulaItem[]>([]);

  protected readonly modalAberto = signal<boolean>(false);
  protected readonly abaModalInicial = signal<'outra-turma' | 'convidado'>('outra-turma');
  protected readonly salvandoAula = signal<boolean>(false);
  protected readonly feedbackSucesso = signal<string>('');
  protected readonly feedbackErro = signal<string>('');
  protected readonly historicoAulas = signal<AulaChamadaResponse[]>([]);

  private readonly objectUrlsCriadas: string[] = [];

  protected readonly alunosDaTurma = computed(() => {
    const divisao = this.divisaoSelecionada();
    const genero = this.generoSelecionado();

    return this.todosAlunos().filter((aluno) => {
      if (!aluno.ativo) {
        return false;
      }
      const okDivisao = aluno.divisaoTurma === divisao;
      const okGenero = genero === 'MISTO' || aluno.generoTurma === genero;
      return okDivisao && okGenero;
    });
  });

  protected readonly alunosOutraTurma = computed(() => {
    const idsDaTurma = new Set(this.alunosDaTurma().map((a) => a.id));
    const extras = new Set(this.alunosOutraTurmaIds());
    return this.todosAlunos().filter((a) => extras.has(a.id) && !idsDaTurma.has(a.id));
  });

  protected readonly alunosDisponiveisOutraTurma = computed(() => {
    const jaNaAula = new Set([
      ...this.alunosDaTurma().map((a) => a.id),
      ...this.alunosOutraTurma().map((a) => a.id),
    ]);
    return this.todosAlunos().filter((a) => a.ativo && !jaNaAula.has(a.id));
  });

  protected readonly todosAlunosNaAula = computed(() => [
    ...this.alunosDaTurma(),
    ...this.alunosOutraTurma(),
  ]);

  protected readonly totalPresentesAlunos = computed(() =>
    this.todosAlunosNaAula().filter((a) => {
      const st = this.obterStatusAluno(a.id);
      return st === 'PRESENTE' || st === 'ATRASO';
    }).length,
  );

  protected readonly totalAusentesAlunos = computed(
    () => this.todosAlunosNaAula().length - this.totalPresentesAlunos(),
  );

  protected readonly convidadosPresentes = computed(
    () => this.convidados().filter((c) => c.presente).length,
  );

  protected readonly totalPresentesGeral = computed(
    () => this.totalPresentesAlunos() + this.convidadosPresentes(),
  );

  protected readonly totalParticipantesAula = computed(
    () => this.todosAlunosNaAula().length + this.convidados().length,
  );

  protected readonly percentualPresencaAula = computed(() => {
    const total = this.totalParticipantesAula();
    if (total === 0) return 0;
    return Math.round((this.totalPresentesGeral() / total) * 100);
  });

  protected readonly labelTurmaAtual = computed(
    () => `${this.formatarDivisao(this.divisaoSelecionada())} · ${this.formatarGenero(this.generoSelecionado())}`,
  );

  ngOnInit(): void {
    this.carregarAlunos();
    this.carregarHistoricoAulas();
  }

  ngOnDestroy(): void {
    for (const url of this.objectUrlsCriadas) {
      URL.revokeObjectURL(url);
    }
  }

  protected selecionarDivisao(divisao: DivisaoTurma): void {
    this.divisaoSelecionada.set(divisao);
    this.atualizarTituloSugerido();
  }

  protected selecionarGenero(genero: GeneroTurmaAula): void {
    this.generoSelecionado.set(genero);
    this.atualizarTituloSugerido();
  }

  protected aoEditarTitulo(event: Event): void {
    this.tituloEditadoManualmente.set(true);
    this.tituloAula.set((event.target as HTMLInputElement).value);
  }

  protected atualizarTexto(alvo: ReturnType<typeof signal<string>>, event: Event): void {
    alvo.set((event.target as HTMLInputElement).value);
  }

  protected obterStatusAluno(alunoId: number): StatusPresenca {
    return this.statusPorAluno()[alunoId] ?? 'FALTA';
  }

  protected obterFotoAluno(alunoId: number): string | null {
    return this.fotosPorAluno()[alunoId] ?? null;
  }

  protected alternarPresencaAluno(alunoId: number): void {
    const atual = this.obterStatusAluno(alunoId);
    const proximo: StatusPresenca = atual === 'PRESENTE' ? 'FALTA' : 'PRESENTE';
    this.definirStatusAluno(alunoId, proximo);
  }

  protected definirStatusAluno(alunoId: number, status: StatusPresenca): void {
    this.statusPorAluno.update((mapa) => ({
      ...mapa,
      [alunoId]: status,
    }));
  }

  protected marcarTodosPresentes(): void {
    const atualizado = { ...this.statusPorAluno() };
    for (const aluno of this.todosAlunosNaAula()) {
      atualizado[aluno.id] = 'PRESENTE';
    }
    this.statusPorAluno.set(atualizado);
    this.convidados.update((lista) => lista.map((c) => ({ ...c, presente: true })));
  }

  protected limparMarcacoes(): void {
    const atualizado = { ...this.statusPorAluno() };
    for (const aluno of this.todosAlunosNaAula()) {
      atualizado[aluno.id] = 'FALTA';
    }
    this.statusPorAluno.set(atualizado);
    this.convidados.update((lista) => lista.map((c) => ({ ...c, presente: false })));
  }

  protected abrirModal(aba: 'outra-turma' | 'convidado'): void {
    this.abaModalInicial.set(aba);
    this.modalAberto.set(true);
  }

  protected adicionarAlunoDeOutraTurma(aluno: AlunoPerfil): void {
    this.alunosOutraTurmaIds.update((ids) => (ids.includes(aluno.id) ? ids : [...ids, aluno.id]));
    this.definirStatusAluno(aluno.id, 'PRESENTE');
  }

  protected removerAlunoOutraTurma(alunoId: number): void {
    this.alunosOutraTurmaIds.update((ids) => ids.filter((id) => id !== alunoId));
  }

  protected adicionarConvidado(payload: NovoConvidadoPayload): void {
    const novo: ConvidadoAulaItem = {
      localId: `conv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      nome: payload.nome,
      telefone: payload.telefone,
      observacao: payload.observacao,
      presente: true,
    };
    this.convidados.update((lista) => [...lista, novo]);
    this.modalAberto.set(false);
  }

  protected alternarPresencaConvidado(localId: string): void {
    this.convidados.update((lista) =>
      lista.map((c) => (c.localId === localId ? { ...c, presente: !c.presente } : c)),
    );
  }

  protected removerConvidado(localId: string): void {
    this.convidados.update((lista) => lista.filter((c) => c.localId !== localId));
  }

  protected lancarAula(): void {
    this.feedbackSucesso.set('');
    this.feedbackErro.set('');

    const titulo = this.tituloAula().trim();
    if (!titulo) {
      this.feedbackErro.set('Informe o título da aula antes de lançar a chamada.');
      return;
    }

    if (this.totalParticipantesAula() === 0) {
      this.feedbackErro.set('Inclua ao menos um aluno ou convidado para lançar a aula.');
      return;
    }

    const idsOutraTurma = new Set(this.alunosOutraTurma().map((a) => a.id));

    const payload: LancarAulaChamadaRequest = {
      titulo,
      dataAula: this.dataAula(),
      divisaoTurma: this.divisaoSelecionada(),
      generoTurma: this.generoSelecionado(),
      observacao: this.observacaoAula().trim() || null,
      registros: this.todosAlunosNaAula().map((aluno) => ({
        alunoId: aluno.id,
        status: this.obterStatusAluno(aluno.id),
        alunoOutraTurma: idsOutraTurma.has(aluno.id),
      })),
      convidados: this.convidados().map((conv) => ({
        nome: conv.nome,
        telefone: conv.telefone,
        observacao: conv.observacao,
        presente: conv.presente,
      })),
    };

    this.salvandoAula.set(true);
    this.frequenciaService
      .lancarAulaChamada(payload)
      .pipe(finalize(() => this.salvandoAula.set(false)))
      .subscribe({
        next: (aulaSalva) => {
          this.historicoAulas.update((lista) => [aulaSalva, ...lista]);
          this.feedbackSucesso.set(
            `Aula "${aulaSalva.titulo}" lançada com sucesso! (${aulaSalva.totalPresentes} presentes, ${aulaSalva.totalOutraTurma} de outra turma e ${aulaSalva.totalConvidados} convidado(s)).`,
          );
        },
        error: () => {
          this.feedbackErro.set('Não foi possível salvar a lista de presença. Tente novamente.');
        },
      });
  }

  protected iniciaisTexto(nome: string): string {
    const partes = nome.trim().split(/\s+/);
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
  }

  protected formatarDivisao(divisao: DivisaoTurma): string {
    if (divisao === 'INICIANTES') return 'Iniciantes';
    if (divisao === 'INTERMEDIARIOS') return 'Intermediários';
    return 'Avançados';
  }

  protected formatarGenero(genero: GeneroTurmaAula): string {
    if (genero === 'FEMININO') return 'Feminino';
    if (genero === 'MASCULINO') return 'Masculino';
    return 'Misto';
  }

  private carregarAlunos(): void {
    this.carregandoAlunos.set(true);
    this.alunoService
      .listarTodos()
      .pipe(finalize(() => this.carregandoAlunos.set(false)))
      .subscribe({
        next: (alunos) => {
          this.todosAlunos.set(alunos);
          this.carregarFotosAlunos(alunos);
        },
      });
  }

  private carregarFotosAlunos(alunos: AlunoPerfil[]): void {
    for (const aluno of alunos) {
      if (!aluno.possuiFoto) {
        continue;
      }
      this.alunoService.buscarFotoPorId(aluno.id).subscribe({
        next: (blob) => {
          if (blob.size > 0) {
            const url = URL.createObjectURL(blob);
            this.objectUrlsCriadas.push(url);
            this.fotosPorAluno.update((mapa) => ({ ...mapa, [aluno.id]: url }));
          }
        },
        error: () => {
          // Mantém avatar com iniciais se a foto falhar
        },
      });
    }
  }

  private carregarHistoricoAulas(): void {
    this.frequenciaService.listarAulasChamada().subscribe({
      next: (aulas) => this.historicoAulas.set(aulas),
    });
  }

  private atualizarTituloSugerido(): void {
    if (!this.tituloEditadoManualmente()) {
      this.tituloAula.set(
        `Treino · ${this.formatarDivisao(this.divisaoSelecionada())} ${this.formatarGenero(this.generoSelecionado())}`,
      );
    }
  }

  private hojeIso(): string {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  }
}
