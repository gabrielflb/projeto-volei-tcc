import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AppShellComponent } from '../../../../shared/components/app-shell/app-shell.component';
import { UiAlertComponent } from '../../../../shared/components/ui-alert/ui-alert.component';
import {
  CATEGORIAS_MATERIAL,
  CategoriaMaterial,
  ESTADOS_CONSERVACAO,
  EstadoConservacaoMaterial,
} from '../../../material/models/material.models';
import { DivisaoTurma } from '../../../precadastro/models/precadastro.models';
import { RelatorioBarChartComponent } from '../../components/relatorio-bar-chart/relatorio-bar-chart.component';
import {
  AbaRelatorio,
  GeneroRelatorio,
  RelatorioAlunosIdade,
  RelatorioCampeonato,
  RelatorioMaterial,
  RelatorioPresenca,
  RelatorioTurmas,
} from '../../models/relatorio.models';
import { RelatorioService } from '../../services/relatorio.service';

@Component({
  selector: 'app-relatorios-page',
  standalone: true,
  imports: [DatePipe, AppShellComponent, UiAlertComponent, RelatorioBarChartComponent],
  template: `
    <app-shell
      pageTitle="Central de Relatórios"
      pageSubtitle="Escolha o relatório abaixo ou na sidebar para visualizar, exportar em Excel (CSV) ou imprimir em PDF."
    >
      <div class="flex flex-col gap-6">
        <!-- Print-Only Header -->
        <div class="hidden border-b-2 border-vpv-600 pb-3 print:block">
          <p class="text-xs font-extrabold uppercase tracking-widest text-vpv-700">
            Vôlei para Vencer (VPV) · Projeto Social
          </p>
          <h1 class="mt-1 text-2xl font-black text-slate-900">
            Relatório de {{ labelAbaAtual() }}
          </h1>
          <p class="mt-0.5 text-xs text-slate-600">
            Gerado em {{ dataGeracao | date: 'dd/MM/yyyy HH:mm' }}
          </p>
        </div>

        @if (relatorioService.modoOffline()) {
          <div class="print:hidden">
            <app-ui-alert
              variant="info"
              message="Exibindo relatórios em modo demonstração com base nos dados mockados do VPV. Conecte o backend Spring Boot para dados em tempo real."
            />
          </div>
        }

        <!-- Tabs + Export Actions -->
        <section class="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs print:hidden dark:border-zinc-800 dark:bg-zinc-900 lg:flex-row lg:items-center">
          <div class="flex flex-wrap items-center gap-2">
            @for (aba of abas; track aba.id) {
              <button
                type="button"
                (click)="trocarAba(aba.id)"
                class="cursor-pointer rounded-xl px-4 py-2 text-xs font-extrabold transition"
                [class]="
                  abaAtiva() === aba.id
                    ? 'bg-vpv-600 text-white shadow-sm shadow-vpv-600/25'
                    : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-vpv-300 hover:text-vpv-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                "
              >
                {{ aba.label }}
              </button>
            }
          </div>

          <div class="flex flex-wrap items-center gap-2 print:hidden">
            <button
              type="button"
              (click)="exportarCsvAtual()"
              class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-extrabold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300"
            >
              <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M10.75 2.75a.75.75 0 00-1.5 0v8.614L6.295 8.235a.75.75 0 10-1.09 1.03l4.25 4.5a.75.75 0 001.09 0l4.25-4.5a.75.75 0 00-1.09-1.03l-2.955 3.129V2.75z" />
                <path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" />
              </svg>
              Exportar CSV (Excel)
            </button>

            <button
              type="button"
              (click)="imprimirRelatorio()"
              class="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-700 transition hover:border-vpv-300 hover:text-vpv-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fill-rule="evenodd" d="M5 2.75C5 1.784 5.784 1 6.75 1h6.5c.966 0 1.75.784 1.75 1.75v3.552c.377.046.752.097 1.126.153A2.212 2.212 0 0118 8.653v4.097A2.25 2.25 0 0115.75 15h-.241l.305 1.984A1.75 1.75 0 0114.084 19H5.915a1.75 1.75 0 01-1.73-2.016L4.492 15H4.25A2.25 2.25 0 012 12.75V8.653c0-1.082.775-2.034 1.874-2.198.374-.056.75-.107 1.127-.153L5 6.25v-3.5zm8.5 3.397a41.533 41.533 0 00-7 0V2.75a.25.25 0 01.25-.25h6.5a.25.25 0 01.25.25v3.397zM6.608 12.5a.25.25 0 00-.247.212l-.693 4.5a.25.25 0 00.247.288h8.17a.25.25 0 00.246-.288l-.692-4.5a.25.25 0 00-.247-.212H6.608z" clip-rule="evenodd" />
              </svg>
              Imprimir {{ labelAbaAtual() }} (PDF)
            </button>
          </div>
        </section>

        <!-- ==================== ABA 1: PRESENÇA ==================== -->
        @if (abaAtiva() === 'presenca') {
          <div class="flex flex-col gap-5">
            <!-- Filtros -->
            <div class="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 print:hidden">
              <div class="min-w-[150px] flex-1">
                <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-zinc-400">Período</label>
                <select
                  [value]="filtroDiasPresenca()"
                  (change)="alterarDiasPresenca($event)"
                  class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  <option value="30">Últimos 30 dias</option>
                  <option value="90">Últimos 90 dias</option>
                  <option value="180">Últimos 6 meses</option>
                  <option value="365">Último 1 ano</option>
                </select>
              </div>
              <div class="min-w-[160px] flex-1">
                <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-zinc-400">Divisão</label>
                <select
                  [value]="filtroDivisao()"
                  (change)="alterarDivisao($event)"
                  class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  <option value="">Todas as divisões</option>
                  <option value="INICIANTES">Iniciantes</option>
                  <option value="INTERMEDIARIOS">Intermediários</option>
                  <option value="AVANCADOS">Avançados</option>
                </select>
              </div>
              <div class="min-w-[160px] flex-1">
                <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-zinc-400">Turma</label>
                <select
                  [value]="filtroGenero()"
                  (change)="alterarGenero($event)"
                  class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  <option value="">Todos os gêneros</option>
                  <option value="FEMININO">Feminino</option>
                  <option value="MASCULINO">Masculino</option>
                </select>
              </div>
            </div>

            @if (relatorioPresenca(); as rel) {
              <!-- KPIs -->
              <div class="flex flex-wrap gap-4">
                <div class="min-w-[165px] flex-1 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/25">
                  <p class="text-xs font-bold text-emerald-700 dark:text-emerald-300">Taxa de presença</p>
                  <p class="mt-1 text-2xl font-black text-emerald-900 dark:text-white">{{ rel.percentualPresencaGeral }}%</p>
                  <p class="mt-0.5 text-[11px] text-emerald-700/80 dark:text-emerald-400">{{ rel.totalPresentes }} presentes · {{ rel.totalAtrasos }} atrasos</p>
                </div>
                <div class="min-w-[165px] flex-1 rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
                  <p class="text-xs font-bold text-slate-500 dark:text-zinc-400">Faltas no período</p>
                  <p class="mt-1 text-2xl font-black text-slate-900 dark:text-white">{{ rel.totalFaltas }}</p>
                  <p class="mt-0.5 text-[11px] text-slate-500 dark:text-zinc-400">{{ rel.totalFaltasJustificadas }} justificadas</p>
                </div>
                <div class="min-w-[165px] flex-1 rounded-2xl border border-vpv-200 bg-vpv-50/70 p-4 dark:border-vpv-900/60 dark:bg-vpv-950/30">
                  <p class="text-xs font-bold text-vpv-700 dark:text-vpv-300">Aulas lançadas</p>
                  <p class="mt-1 text-2xl font-black text-vpv-900 dark:text-white">{{ rel.totalAulasLancadas }}</p>
                  <p class="mt-0.5 text-[11px] text-vpv-700/80 dark:text-vpv-300">{{ rel.totalParticipacoesOutraTurma }} de outra turma</p>
                </div>
                <div class="min-w-[165px] flex-1 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/60 dark:bg-amber-950/25">
                  <p class="text-xs font-bold text-amber-700 dark:text-amber-300">Convidados presentes</p>
                  <p class="mt-1 text-2xl font-black text-amber-900 dark:text-white">{{ rel.totalConvidadosPresentes }}</p>
                  <p class="mt-0.5 text-[11px] text-amber-700/80 dark:text-amber-300">{{ rel.totalRegistros }} registros totais</p>
                </div>
              </div>

              <!-- Lista Responsiva de Presença por Aluno (Flexbox - sem scroll horizontal) -->
              <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4 dark:border-zinc-800">
                  <h3 class="text-sm font-extrabold text-slate-900 dark:text-white">Frequência Detalhada por Aluno</h3>
                  <span class="text-xs font-semibold text-slate-500 dark:text-zinc-400">
                    {{ rel.porAluno.length }} aluno(s)
                  </span>
                </div>

                @if (rel.porAluno.length === 0) {
                  <div class="px-5 py-8 text-center text-xs font-semibold text-slate-500 dark:text-zinc-400">
                    Nenhum registro de frequência encontrado para este filtro.
                  </div>
                } @else {
                  <div class="divide-y divide-slate-100 dark:divide-zinc-800">
                    @for (item of rel.porAluno; track item.alunoId) {
                      <div class="flex flex-col gap-3 px-5 py-3.5 transition hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 md:flex-row md:items-center md:justify-between">
                        <div class="min-w-0 flex-1">
                          <p class="truncate text-sm font-bold text-slate-900 dark:text-white">
                            {{ item.alunoNome }}
                          </p>
                          <p class="text-xs text-slate-500 dark:text-zinc-400">
                            {{ formatarDivisao(item.divisaoTurma) }} · {{ formatarGenero(item.generoTurma) }}
                          </p>
                        </div>

                        <div class="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
                          <span class="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">
                            {{ item.totalTreinos }} treinos
                          </span>
                          <span class="rounded-lg bg-emerald-100 px-2.5 py-1 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                            {{ item.presentes }} P
                          </span>
                          <span class="rounded-lg bg-amber-100 px-2.5 py-1 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                            {{ item.atrasos }} A
                          </span>
                          <span class="rounded-lg bg-rose-100 px-2.5 py-1 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300">
                            {{ item.faltas }} F
                          </span>
                        </div>

                        <div class="flex shrink-0 items-center gap-2.5 md:w-36 md:justify-end">
                          <div class="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800 md:w-20 md:flex-none">
                            <div
                              class="h-full rounded-full"
                              [class]="item.percentualPresenca >= 75 ? 'bg-emerald-500' : item.percentualPresenca >= 50 ? 'bg-amber-500' : 'bg-rose-500'"
                              [style.width.%]="item.percentualPresenca"
                            ></div>
                          </div>
                          <span class="w-11 text-right text-xs font-black text-slate-900 dark:text-white">
                            {{ item.percentualPresenca }}%
                          </span>
                        </div>
                      </div>
                    }
                  </div>
                }
              </div>
            }
          </div>
        }

        <!-- ==================== ABA 2: CAMPEONATOS ==================== -->
        @if (abaAtiva() === 'campeonatos') {
          <div class="flex flex-col gap-5">
            <div class="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 print:hidden">
              <div class="min-w-[160px] flex-1">
                <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-zinc-400">Divisão</label>
                <select
                  [value]="filtroDivisao()"
                  (change)="alterarDivisao($event)"
                  class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  <option value="">Todas as divisões</option>
                  <option value="INICIANTES">Iniciantes</option>
                  <option value="INTERMEDIARIOS">Intermediários</option>
                  <option value="AVANCADOS">Avançados</option>
                </select>
              </div>
              <div class="min-w-[160px] flex-1">
                <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-zinc-400">Turma</label>
                <select
                  [value]="filtroGenero()"
                  (change)="alterarGenero($event)"
                  class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  <option value="">Todos os gêneros</option>
                  <option value="FEMININO">Feminino</option>
                  <option value="MASCULINO">Masculino</option>
                  <option value="MISTO">Misto</option>
                </select>
              </div>
            </div>

            @if (relatorioCampeonatos(); as rel) {
              <div class="flex flex-wrap gap-4">
                <div class="min-w-[165px] flex-1 rounded-2xl border border-vpv-200 bg-vpv-50/70 p-4 dark:border-vpv-900/60 dark:bg-vpv-950/30">
                  <p class="text-xs font-bold text-vpv-700 dark:text-vpv-300">Campeonatos</p>
                  <p class="mt-1 text-2xl font-black text-vpv-900 dark:text-white">{{ rel.totalCampeonatos }}</p>
                </div>
                <div class="min-w-[165px] flex-1 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/25">
                  <p class="text-xs font-bold text-emerald-700 dark:text-emerald-300">Ativos</p>
                  <p class="mt-1 text-2xl font-black text-emerald-900 dark:text-white">{{ rel.totalAtivos }}</p>
                </div>
                <div class="min-w-[165px] flex-1 rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
                  <p class="text-xs font-bold text-slate-500 dark:text-zinc-400">Total de participações</p>
                  <p class="mt-1 text-2xl font-black text-slate-900 dark:text-white">{{ rel.totalParticipacoes }}</p>
                </div>
                <div class="min-w-[165px] flex-1 rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
                  <p class="text-xs font-bold text-slate-500 dark:text-zinc-400">Média atletas / torneio</p>
                  <p class="mt-1 text-2xl font-black text-slate-900 dark:text-white">{{ rel.mediaParticipantesPorCampeonato }}</p>
                </div>
              </div>

              <div class="flex flex-wrap gap-4">
                <div class="min-w-[280px] flex-1">
                  <app-relatorio-bar-chart
                    titulo="Campeonatos por Divisão"
                    unidade="torneio(s)"
                    [itens]="rel.porDivisao"
                  />
                </div>
                <div class="min-w-[280px] flex-1">
                  <app-relatorio-bar-chart
                    titulo="Campeonatos por Gênero"
                    unidade="torneio(s)"
                    corBarra="bg-gradient-to-r from-amber-500 to-vpv-600"
                    [itens]="rel.porGenero"
                  />
                </div>
              </div>

              <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <div class="border-b border-slate-100 px-5 py-4 dark:border-zinc-800">
                  <h3 class="text-sm font-extrabold text-slate-900 dark:text-white">Relação de Campeonatos</h3>
                </div>
                <div class="divide-y divide-slate-100 dark:divide-zinc-800">
                  @for (c of rel.campeonatos; track c.id) {
                    <div class="flex flex-col gap-2.5 px-5 py-3.5 transition hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 md:flex-row md:items-center md:justify-between">
                      <div class="min-w-0 flex-1">
                        <p class="font-bold text-slate-900 dark:text-white">{{ c.nome }}</p>
                        <p class="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                          {{ c.local || 'Local não informado' }} · {{ c.dataInicio | date: 'dd/MM/yyyy' }}
                        </p>
                      </div>
                      <div class="flex flex-wrap items-center gap-2 text-xs">
                        <span class="rounded-lg bg-slate-100 px-2.5 py-1 font-bold text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">
                          {{ formatarDivisao(c.divisaoTurma) }} · {{ formatarGenero(c.generoTurma) }}
                        </span>
                        <span class="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
                          {{ c.idadeMinima && c.idadeMaxima ? c.idadeMinima + ' a ' + c.idadeMaxima + ' anos' : 'Idade livre' }}
                        </span>
                        <span class="rounded-lg bg-vpv-100 px-2.5 py-1 font-extrabold text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
                          {{ c.totalParticipantes }} atleta(s)
                        </span>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        }

        <!-- ==================== ABA 3: MATERIAIS ==================== -->
        @if (abaAtiva() === 'materiais') {
          <div class="flex flex-col gap-5">
            <div class="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 print:hidden">
              <div class="min-w-[160px] flex-1">
                <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-zinc-400">Categoria</label>
                <select
                  [value]="filtroCategoriaMaterial()"
                  (change)="alterarCategoriaMaterial($event)"
                  class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  <option value="">Todas as categorias</option>
                  @for (cat of categoriasMaterial; track cat.valor) {
                    <option [value]="cat.valor">{{ cat.label }}</option>
                  }
                </select>
              </div>
              <div class="min-w-[160px] flex-1">
                <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-zinc-400">Conservação</label>
                <select
                  [value]="filtroEstadoMaterial()"
                  (change)="alterarEstadoMaterial($event)"
                  class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  <option value="">Todos os estados</option>
                  @for (est of estadosMaterial; track est.valor) {
                    <option [value]="est.valor">{{ est.label }}</option>
                  }
                </select>
              </div>
            </div>

            @if (relatorioMateriais(); as rel) {
              <div class="flex flex-wrap gap-4">
                <div class="min-w-[165px] flex-1 rounded-2xl border border-vpv-200 bg-vpv-50/70 p-4 dark:border-vpv-900/60 dark:bg-vpv-950/30">
                  <p class="text-xs font-bold text-vpv-700 dark:text-vpv-300">Total de unidades</p>
                  <p class="mt-1 text-2xl font-black text-vpv-900 dark:text-white">{{ rel.totalUnidades }}</p>
                  <p class="mt-0.5 text-[11px] text-vpv-700/80 dark:text-vpv-300">{{ rel.totalItensCadastrados }} itens cadastrados</p>
                </div>
                <div class="min-w-[165px] flex-1 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/25">
                  <p class="text-xs font-bold text-emerald-700 dark:text-emerald-300">Disponíveis</p>
                  <p class="mt-1 text-2xl font-black text-emerald-900 dark:text-white">{{ rel.totalDisponiveis }}</p>
                  <p class="mt-0.5 text-[11px] text-emerald-700/80 dark:text-emerald-300">{{ rel.taxaDisponibilidade }}% do estoque</p>
                </div>
                <div class="min-w-[165px] flex-1 rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
                  <p class="text-xs font-bold text-slate-500 dark:text-zinc-400">Em uso / Indisponíveis</p>
                  <p class="mt-1 text-2xl font-black text-slate-900 dark:text-white">{{ rel.totalIndisponiveis }}</p>
                </div>
                <div class="min-w-[165px] flex-1 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/60 dark:bg-amber-950/25">
                  <p class="text-xs font-bold text-amber-700 dark:text-amber-300">Atenção / Manutenção</p>
                  <p class="mt-1 text-2xl font-black text-amber-900 dark:text-white">{{ rel.itensAtencaoManutencao }}</p>
                </div>
              </div>

              <div class="flex flex-wrap gap-4">
                <div class="min-w-[280px] flex-1">
                  <app-relatorio-bar-chart
                    titulo="Unidades por Categoria"
                    subtitulo="Bolas, redes, carrinhos, antenas e uniformes"
                    unidade="un."
                    [itens]="rel.porCategoria"
                  />
                </div>
                <div class="min-w-[280px] flex-1">
                  <app-relatorio-bar-chart
                    titulo="Estado de Conservação"
                    subtitulo="Itens cadastrados por condição"
                    unidade="item(ns)"
                    corBarra="bg-gradient-to-r from-emerald-500 to-teal-600"
                    [itens]="rel.porEstadoConservacao"
                  />
                </div>
              </div>

              <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <div class="border-b border-slate-100 px-5 py-4 dark:border-zinc-800">
                  <h3 class="text-sm font-extrabold text-slate-900 dark:text-white">Inventário Detalhado de Materiais</h3>
                </div>
                <div class="divide-y divide-slate-100 dark:divide-zinc-800">
                  @for (m of rel.materiais; track m.id) {
                    <div class="flex flex-col gap-2.5 px-5 py-3.5 transition hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 md:flex-row md:items-center md:justify-between">
                      <div class="min-w-0 flex-1">
                        <p class="font-bold text-slate-900 dark:text-white">{{ m.nome }}</p>
                        <p class="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                          {{ m.marca || 'Marca não informada' }}{{ m.tamanho ? ' · Tam. ' + m.tamanho : '' }}{{ m.localArmazenamento ? ' · ' + m.localArmazenamento : '' }}
                        </p>
                      </div>
                      <div class="flex flex-wrap items-center gap-2 text-xs">
                        <span class="rounded-lg bg-slate-100 px-2.5 py-1 font-bold text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">
                          {{ m.categoria }}
                        </span>
                        <span class="rounded-lg bg-emerald-100 px-2.5 py-1 font-bold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                          {{ m.estadoConservacao }}
                        </span>
                        <span class="rounded-lg bg-vpv-100 px-2.5 py-1 font-extrabold text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
                          {{ m.quantidadeDisponivel }} / {{ m.quantidadeTotal }} disp.
                        </span>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        }

        <!-- ==================== ABA 4: ALUNOS POR IDADE ==================== -->
        @if (abaAtiva() === 'idade') {
          <div class="flex flex-col gap-5">
            <div class="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 print:hidden">
              <div class="min-w-[160px] flex-1">
                <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-zinc-400">Divisão</label>
                <select
                  [value]="filtroDivisao()"
                  (change)="alterarDivisao($event)"
                  class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  <option value="">Todas as divisões</option>
                  <option value="INICIANTES">Iniciantes</option>
                  <option value="INTERMEDIARIOS">Intermediários</option>
                  <option value="AVANCADOS">Avançados</option>
                </select>
              </div>
              <div class="min-w-[160px] flex-1">
                <label class="mb-1 block text-xs font-bold text-slate-600 dark:text-zinc-400">Turma</label>
                <select
                  [value]="filtroGenero()"
                  (change)="alterarGenero($event)"
                  class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                >
                  <option value="">Todos os gêneros</option>
                  <option value="FEMININO">Feminino</option>
                  <option value="MASCULINO">Masculino</option>
                </select>
              </div>
            </div>

            @if (relatorioIdade(); as rel) {
              <div class="flex flex-wrap gap-4">
                <div class="min-w-[165px] flex-1 rounded-2xl border border-vpv-200 bg-vpv-50/70 p-4 dark:border-vpv-900/60 dark:bg-vpv-950/30">
                  <p class="text-xs font-bold text-vpv-700 dark:text-vpv-300">Total de alunos</p>
                  <p class="mt-1 text-2xl font-black text-vpv-900 dark:text-white">{{ rel.totalAlunos }}</p>
                </div>
                <div class="min-w-[165px] flex-1 rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
                  <p class="text-xs font-bold text-slate-500 dark:text-zinc-400">Média de idade</p>
                  <p class="mt-1 text-2xl font-black text-slate-900 dark:text-white">{{ rel.mediaIdade }} anos</p>
                </div>
                <div class="min-w-[165px] flex-1 rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
                  <p class="text-xs font-bold text-slate-500 dark:text-zinc-400">Mais jovem</p>
                  <p class="mt-1 text-2xl font-black text-slate-900 dark:text-white">{{ rel.menorIdade ?? '-' }} anos</p>
                </div>
                <div class="min-w-[165px] flex-1 rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
                  <p class="text-xs font-bold text-slate-500 dark:text-zinc-400">Mais experiente</p>
                  <p class="mt-1 text-2xl font-black text-slate-900 dark:text-white">{{ rel.maiorIdade ?? '-' }} anos</p>
                </div>
              </div>

              <app-relatorio-bar-chart
                titulo="Distribuição de Alunos por Faixa Etária"
                unidade="aluno(s)"
                [itens]="rel.porFaixaEtaria"
              />

              <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                <div class="border-b border-slate-100 px-5 py-4 dark:border-zinc-800">
                  <h3 class="text-sm font-extrabold text-slate-900 dark:text-white">Listagem de Alunos por Idade</h3>
                </div>
                <div class="divide-y divide-slate-100 dark:divide-zinc-800">
                  @for (a of rel.alunos; track a.id) {
                    <div class="flex flex-col gap-2 px-5 py-3.5 transition hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 sm:flex-row sm:items-center sm:justify-between">
                      <div class="min-w-0 flex-1">
                        <p class="truncate font-bold text-slate-900 dark:text-white">{{ a.nome }}</p>
                        <p class="text-xs text-slate-500 dark:text-zinc-400">
                          {{ formatarDivisao(a.divisaoTurma) }} · {{ formatarGenero(a.generoTurma) }}{{ a.categoria ? ' · ' + a.categoria : '' }}
                        </p>
                      </div>
                      <div class="flex flex-wrap items-center gap-2 text-xs">
                        <span class="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
                          {{ a.faixaEtaria }}
                        </span>
                        <span class="rounded-lg bg-vpv-100 px-2.5 py-1 font-extrabold text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
                          {{ a.idade !== null ? a.idade + ' anos' : 'Idade N/I' }}
                        </span>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        }

        <!-- ==================== ABA 5: TURMAS ==================== -->
        @if (abaAtiva() === 'turmas') {
          @if (relatorioTurmas(); as rel) {
            <div class="flex flex-col gap-5">
              <div class="flex flex-wrap gap-4">
                <div class="min-w-[165px] flex-1 rounded-2xl border border-vpv-200 bg-vpv-50/70 p-4 dark:border-vpv-900/60 dark:bg-vpv-950/30">
                  <p class="text-xs font-bold text-vpv-700 dark:text-vpv-300">Turmas formadas</p>
                  <p class="mt-1 text-2xl font-black text-vpv-900 dark:text-white">{{ rel.totalTurmas }}</p>
                </div>
                <div class="min-w-[165px] flex-1 rounded-2xl border border-slate-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
                  <p class="text-xs font-bold text-slate-500 dark:text-zinc-400">Alunos ativos</p>
                  <p class="mt-1 text-2xl font-black text-slate-900 dark:text-white">
                    {{ rel.totalAlunosAtivos }} / {{ rel.totalAlunos }}
                  </p>
                </div>
                <div class="min-w-[165px] flex-1 rounded-2xl border border-pink-200 bg-pink-50/60 p-4 dark:border-pink-900/50 dark:bg-pink-950/25">
                  <p class="text-xs font-bold text-pink-700 dark:text-pink-300">Turmas Feminino</p>
                  <p class="mt-1 text-2xl font-black text-pink-900 dark:text-white">{{ rel.totalFeminino }}</p>
                </div>
                <div class="min-w-[165px] flex-1 rounded-2xl border border-sky-200 bg-sky-50/60 p-4 dark:border-sky-900/50 dark:bg-sky-950/25">
                  <p class="text-xs font-bold text-sky-700 dark:text-sky-300">Turmas Masculino</p>
                  <p class="mt-1 text-2xl font-black text-sky-900 dark:text-white">{{ rel.totalMasculino }}</p>
                </div>
              </div>

              <div class="flex flex-wrap gap-4">
                <div class="min-w-[280px] flex-1">
                  <app-relatorio-bar-chart
                    titulo="Alunos por Nível / Divisão"
                    unidade="aluno(s)"
                    [itens]="rel.porDivisao"
                  />
                </div>
                <div class="min-w-[280px] flex-1">
                  <app-relatorio-bar-chart
                    titulo="Alunos por Gênero"
                    unidade="aluno(s)"
                    corBarra="bg-gradient-to-r from-sky-500 to-indigo-600"
                    [itens]="rel.porGenero"
                  />
                </div>
              </div>

              <!-- Cards detalhados por turma -->
              <div class="flex flex-wrap gap-4">
                @for (t of rel.turmas; track t.chaveTurma) {
                  <div class="flex min-w-[280px] flex-1 basis-full flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 md:basis-[calc(50%-0.5rem)]">
                    <div>
                      <div class="flex items-start justify-between gap-2">
                        <div>
                          <h3 class="text-base font-extrabold text-slate-900 dark:text-white">{{ t.chaveTurma }}</h3>
                          <p class="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
                            Média de idade: {{ t.mediaIdade }} anos · {{ t.percentualTotal }}% do projeto
                          </p>
                        </div>
                        <span class="rounded-xl bg-vpv-100 px-3 py-1 text-xs font-black text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
                          {{ t.totalAlunos }} aluno(s)
                        </span>
                      </div>

                      <div class="mt-4 flex flex-wrap gap-1.5">
                        @for (nome of t.nomesAlunos; track nome) {
                          <span class="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:bg-zinc-800 dark:text-zinc-200">
                            {{ nome }}
                          </span>
                        }
                      </div>
                    </div>

                    <div class="mt-4 border-t border-slate-100 pt-3 text-xs font-semibold text-emerald-700 dark:border-zinc-800 dark:text-emerald-400">
                      {{ t.alunosAtivos }} ativo(s) nesta turma
                    </div>
                  </div>
                }
              </div>
            </div>
          }
        }

        @if (carregando()) {
          <p class="text-center text-xs font-semibold text-slate-400 dark:text-zinc-500">
            Atualizando dados do relatório...
          </p>
        }
      </div>
    </app-shell>
  `,
})
export class RelatoriosPageComponent implements OnInit {
  protected readonly relatorioService = inject(RelatorioService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly dataGeracao = new Date();
  protected readonly abas: { id: AbaRelatorio; label: string }[] = [
    { id: 'presenca', label: 'Presença' },
    { id: 'campeonatos', label: 'Campeonatos' },
    { id: 'materiais', label: 'Materiais' },
    { id: 'idade', label: 'Alunos por Idade' },
    { id: 'turmas', label: 'Turmas' },
  ];

  protected readonly categoriasMaterial = CATEGORIAS_MATERIAL;
  protected readonly estadosMaterial = ESTADOS_CONSERVACAO;

  protected readonly abaAtiva = signal<AbaRelatorio>('presenca');
  protected readonly labelAbaAtual = computed(
    () => this.abas.find((a) => a.id === this.abaAtiva())?.label ?? 'Presença',
  );
  protected readonly carregando = signal<boolean>(false);

  protected readonly filtroDiasPresenca = signal<number>(30);
  protected readonly filtroDivisao = signal<string>('');
  protected readonly filtroGenero = signal<string>('');
  protected readonly filtroCategoriaMaterial = signal<string>('');
  protected readonly filtroEstadoMaterial = signal<string>('');

  protected readonly relatorioPresenca = signal<RelatorioPresenca | null>(null);
  protected readonly relatorioCampeonatos = signal<RelatorioCampeonato | null>(null);
  protected readonly relatorioMateriais = signal<RelatorioMaterial | null>(null);
  protected readonly relatorioIdade = signal<RelatorioAlunosIdade | null>(null);
  protected readonly relatorioTurmas = signal<RelatorioTurmas | null>(null);

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const abaParam = params.get('aba') as AbaRelatorio | null;
      const abasValidas: AbaRelatorio[] = ['presenca', 'campeonatos', 'materiais', 'idade', 'turmas'];
      if (abaParam && abasValidas.includes(abaParam)) {
        this.abaAtiva.set(abaParam);
      }
      this.carregarAbaAtual();
    });
  }

  protected trocarAba(aba: AbaRelatorio): void {
    this.abaAtiva.set(aba);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { aba },
      replaceUrl: true,
    });
    this.carregarAbaAtual();
  }

  protected alterarDiasPresenca(event: Event): void {
    this.filtroDiasPresenca.set(Number((event.target as HTMLSelectElement).value));
    this.carregarAbaAtual();
  }

  protected alterarDivisao(event: Event): void {
    this.filtroDivisao.set((event.target as HTMLSelectElement).value);
    this.carregarAbaAtual();
  }

  protected alterarGenero(event: Event): void {
    this.filtroGenero.set((event.target as HTMLSelectElement).value);
    this.carregarAbaAtual();
  }

  protected alterarCategoriaMaterial(event: Event): void {
    this.filtroCategoriaMaterial.set((event.target as HTMLSelectElement).value);
    this.carregarAbaAtual();
  }

  protected alterarEstadoMaterial(event: Event): void {
    this.filtroEstadoMaterial.set((event.target as HTMLSelectElement).value);
    this.carregarAbaAtual();
  }

  protected imprimirRelatorio(): void {
    window.print();
  }

  protected exportarCsvAtual(): void {
    switch (this.abaAtiva()) {
      case 'presenca': {
        const rel = this.relatorioPresenca();
        if (!rel) return;
        this.relatorioService.exportarCsv(
          'vpv-relatorio-presenca',
          ['Aluno', 'Divisão', 'Gênero', 'Treinos', 'Presentes', 'Atrasos', 'Faltas', 'Justificadas', '% Presença'],
          rel.porAluno.map((a) => [
            a.alunoNome,
            this.formatarDivisao(a.divisaoTurma),
            this.formatarGenero(a.generoTurma),
            a.totalTreinos,
            a.presentes,
            a.atrasos,
            a.faltas,
            a.faltasJustificadas,
            `${a.percentualPresenca}%`,
          ]),
        );
        break;
      }
      case 'campeonatos': {
        const rel = this.relatorioCampeonatos();
        if (!rel) return;
        this.relatorioService.exportarCsv(
          'vpv-relatorio-campeonatos',
          ['Campeonato', 'Local', 'Data Início', 'Divisão', 'Gênero', 'Participantes'],
          rel.campeonatos.map((c) => [
            c.nome,
            c.local ?? '',
            c.dataInicio,
            this.formatarDivisao(c.divisaoTurma),
            this.formatarGenero(c.generoTurma),
            c.totalParticipantes,
          ]),
        );
        break;
      }
      case 'materiais': {
        const rel = this.relatorioMateriais();
        if (!rel) return;
        this.relatorioService.exportarCsv(
          'vpv-relatorio-materiais',
          ['Material', 'Categoria', 'Conservação', 'Disponível', 'Total', 'Marca', 'Tamanho', 'Local'],
          rel.materiais.map((m) => [
            m.nome,
            m.categoria,
            m.estadoConservacao,
            m.quantidadeDisponivel,
            m.quantidadeTotal,
            m.marca ?? '',
            m.tamanho ?? '',
            m.localArmazenamento ?? '',
          ]),
        );
        break;
      }
      case 'idade': {
        const rel = this.relatorioIdade();
        if (!rel) return;
        this.relatorioService.exportarCsv(
          'vpv-relatorio-alunos-idade',
          ['Aluno', 'Idade', 'Faixa Etária', 'Categoria', 'Divisão', 'Gênero'],
          rel.alunos.map((a) => [
            a.nome,
            a.idade ?? '',
            a.faixaEtaria,
            a.categoria ?? '',
            this.formatarDivisao(a.divisaoTurma),
            this.formatarGenero(a.generoTurma),
          ]),
        );
        break;
      }
      case 'turmas': {
        const rel = this.relatorioTurmas();
        if (!rel) return;
        this.relatorioService.exportarCsv(
          'vpv-relatorio-turmas',
          ['Turma', 'Total Alunos', 'Ativos', 'Média Idade', '% Projeto', 'Integrantes'],
          rel.turmas.map((t) => [
            t.chaveTurma,
            t.totalAlunos,
            t.alunosAtivos,
            t.mediaIdade,
            `${t.percentualTotal}%`,
            t.nomesAlunos.join(', '),
          ]),
        );
        break;
      }
    }
  }

  protected formatarDivisao(div: DivisaoTurma | null): string {
    if (div === 'INICIANTES') return 'Iniciantes';
    if (div === 'INTERMEDIARIOS') return 'Intermediários';
    if (div === 'AVANCADOS') return 'Avançados';
    return 'Livre';
  }

  protected formatarGenero(gen: GeneroRelatorio | null): string {
    if (gen === 'FEMININO') return 'Feminino';
    if (gen === 'MASCULINO') return 'Masculino';
    return 'Misto';
  }

  private carregarAbaAtual(): void {
    const divisao = (this.filtroDivisao() || null) as DivisaoTurma | null;
    const genero = (this.filtroGenero() || null) as GeneroRelatorio | null;

    this.carregando.set(true);

    switch (this.abaAtiva()) {
      case 'presenca':
        this.relatorioService
          .obterRelatorioPresenca(this.filtroDiasPresenca(), divisao, genero)
          .pipe(finalize(() => this.carregando.set(false)))
          .subscribe((dados) => this.relatorioPresenca.set(dados));
        break;

      case 'campeonatos':
        this.relatorioService
          .obterRelatorioCampeonatos(divisao, genero)
          .pipe(finalize(() => this.carregando.set(false)))
          .subscribe((dados) => this.relatorioCampeonatos.set(dados));
        break;

      case 'materiais': {
        const categoria = (this.filtroCategoriaMaterial() || null) as CategoriaMaterial | null;
        const estado = (this.filtroEstadoMaterial() || null) as EstadoConservacaoMaterial | null;
        this.relatorioService
          .obterRelatorioMateriais(categoria, estado)
          .pipe(finalize(() => this.carregando.set(false)))
          .subscribe((dados) => this.relatorioMateriais.set(dados));
        break;
      }

      case 'idade':
        this.relatorioService
          .obterRelatorioAlunosIdade(divisao, genero)
          .pipe(finalize(() => this.carregando.set(false)))
          .subscribe((dados) => this.relatorioIdade.set(dados));
        break;

      case 'turmas':
        this.relatorioService
          .obterRelatorioTurmas()
          .pipe(finalize(() => this.carregando.set(false)))
          .subscribe((dados) => this.relatorioTurmas.set(dados));
        break;
    }
  }
}
