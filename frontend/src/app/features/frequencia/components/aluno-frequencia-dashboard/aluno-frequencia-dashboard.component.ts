import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import {
  FrequenciaRegistro,
  PERIODOS_FREQUENCIA,
  ResumoFrequenciaAluno,
  StatusPresenca,
} from '../../models/frequencia.models';
import { FrequenciaDonutChartComponent } from '../frequencia-donut-chart/frequencia-donut-chart.component';
import { FrequenciaEvolucaoChartComponent } from '../frequencia-evolucao-chart/frequencia-evolucao-chart.component';

@Component({
  selector: 'app-aluno-frequencia-dashboard',
  standalone: true,
  imports: [
    DatePipe,
    DecimalPipe,
    FrequenciaDonutChartComponent,
    FrequenciaEvolucaoChartComponent,
  ],
  template: `
    <section class="space-y-6" aria-label="Dashboard de Frequência do Aluno">
      <!-- Header & Period Filter -->
      <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span class="text-xs font-extrabold uppercase tracking-widest text-vpv-600 dark:text-vpv-400">
            Dashboard de Frequência · VPV
          </span>
          <h2 class="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
            Desempenho e Presença nos Treinos
          </h2>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          @for (p of periodos; track p.dias) {
            <button
              type="button"
              (click)="alterarPeriodo.emit(p.dias)"
              class="cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition"
              [class]="
                periodoDias() === p.dias
                  ? 'bg-vpv-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-vpv-300 hover:text-vpv-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-vpv-700 dark:hover:text-vpv-400'
              "
            >
              {{ p.label }}
            </button>
          }
        </div>
      </div>

      @if (carregando()) {
        <div class="flex flex-wrap gap-4">
          @for (n of [1, 2, 3, 4]; track n) {
            <div class="h-28 min-w-[180px] flex-1 basis-[calc(50%-0.5rem)] animate-pulse rounded-3xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 lg:basis-[calc(25%-0.75rem)]"></div>
          }
        </div>
        <div class="flex flex-col gap-6 xl:flex-row">
          <div class="h-80 flex-1 animate-pulse rounded-3xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"></div>
          <div class="h-80 flex-1 animate-pulse rounded-3xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"></div>
        </div>
      } @else if (resumo()) {
        <!-- KPI Flexbox Row -->
        <div class="flex flex-wrap items-stretch gap-4">
          <article class="flex min-w-[180px] flex-1 basis-[calc(50%-0.5rem)] flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:basis-[calc(25%-0.75rem)]">
            <span class="text-xs font-semibold text-slate-500 dark:text-zinc-400">Taxa de Presença</span>
            <div class="mt-2 flex items-baseline gap-2">
              <span class="text-3xl font-extrabold" [class]="taxaCorClass()">
                {{ resumo()!.percentualPresenca | number: '1.0-1' }}%
              </span>
              <span class="text-xs font-bold" [class]="taxaCorClass()">
                {{ statusMetaTexto() }}
              </span>
            </div>
          </article>

          <article class="flex min-w-[180px] flex-1 basis-[calc(50%-0.5rem)] flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:basis-[calc(25%-0.75rem)]">
            <span class="text-xs font-semibold text-slate-500 dark:text-zinc-400">Treinos Registrados</span>
            <div class="mt-2 flex items-baseline gap-2">
              <span class="text-3xl font-extrabold text-slate-900 dark:text-white">
                {{ resumo()!.totalTreinos }}
              </span>
              <span class="text-xs text-slate-500 dark:text-zinc-400">chamada(s)</span>
            </div>
          </article>

          <article class="flex min-w-[180px] flex-1 basis-[calc(50%-0.5rem)] flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:basis-[calc(25%-0.75rem)]">
            <span class="text-xs font-semibold text-slate-500 dark:text-zinc-400">Presenças + Atrasos</span>
            <div class="mt-2 flex items-baseline gap-2">
              <span class="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {{ resumo()!.presentes + resumo()!.atrasos }}
              </span>
              <span class="text-xs text-slate-500 dark:text-zinc-400">
                ({{ resumo()!.atrasos }} atraso(s))
              </span>
            </div>
          </article>

          <article class="flex min-w-[180px] flex-1 basis-[calc(50%-0.5rem)] flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:basis-[calc(25%-0.75rem)]">
            <span class="text-xs font-semibold text-slate-500 dark:text-zinc-400">Última Presença</span>
            <div class="mt-2">
              @if (resumo()!.ultimaPresenca) {
                <span class="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {{ resumo()!.ultimaPresenca | date: 'dd/MM/yyyy' }}
                </span>
              } @else {
                <span class="text-lg font-bold text-slate-400 dark:text-zinc-500">Sem registro</span>
              }
            </div>
          </article>
        </div>

        <!-- Charts Flexbox Row -->
        <div class="flex flex-col items-stretch gap-6 xl:flex-row">
          <div class="min-w-0 flex-1 xl:flex-[5]">
            <app-frequencia-donut-chart [resumo]="resumo()!" />
          </div>
          <div class="min-w-0 flex-1 xl:flex-[7]">
            <app-frequencia-evolucao-chart [historico]="historico()" />
          </div>
        </div>

        <!-- Recent Training Timeline -->
        <section class="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-zinc-800">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-vpv-600 dark:text-vpv-400">
                Histórico Recente
              </span>
              <h3 class="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
                Últimas Chamadas de Treino
              </h3>
            </div>
            <span class="text-xs font-semibold text-slate-500 dark:text-zinc-400">
              Exibindo {{ ultimosRegistros().length }} de {{ historico().length }}
            </span>
          </div>

          @if (ultimosRegistros().length === 0) {
            <p class="mt-5 text-sm text-slate-500 dark:text-zinc-400">
              Nenhum registro de presença encontrado neste período.
            </p>
          } @else {
            <ul class="mt-4 divide-y divide-slate-100 dark:divide-zinc-800">
              @for (item of ultimosRegistros(); track item.id) {
                <li class="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center">
                  <div class="min-w-0 space-y-0.5">
                    <div class="flex flex-wrap items-center gap-2">
                      <time class="text-sm font-bold text-slate-900 dark:text-white">
                        {{ item.dataTreino | date: 'dd/MM/yyyy' }}
                      </time>
                      <span class="text-xs text-slate-500 dark:text-zinc-400">
                        Prof. {{ item.professorResponsavelNome }}
                      </span>
                    </div>
                    @if (item.observacao) {
                      <p class="text-xs text-slate-600 dark:text-zinc-400">{{ item.observacao }}</p>
                    }
                  </div>

                  <span
                    class="inline-flex w-fit shrink-0 rounded-full px-3 py-1 text-xs font-bold"
                    [class]="badgeStatusClass(item.status)"
                  >
                    {{ labelStatus(item.status) }}
                  </span>
                </li>
              }
            </ul>
          }
        </section>
      }
    </section>
  `,
})
export class AlunoFrequenciaDashboardComponent {
  readonly resumo = input<ResumoFrequenciaAluno | null>(null);
  readonly historico = input<FrequenciaRegistro[]>([]);
  readonly periodoDias = input<number>(90);
  readonly carregando = input<boolean>(false);

  readonly alterarPeriodo = output<number>();

  protected readonly periodos = PERIODOS_FREQUENCIA;

  protected readonly ultimosRegistros = computed(() => this.historico().slice(0, 8));

  protected readonly taxaCorClass = computed(() => {
    const pct = this.resumo()?.percentualPresenca ?? 0;
    if (pct >= 75) return 'text-emerald-600 dark:text-emerald-400';
    if (pct >= 50) return 'text-amber-600 dark:text-amber-400';
    return 'text-vpv-600 dark:text-vpv-400';
  });

  protected readonly statusMetaTexto = computed(() => {
    const total = this.resumo()?.totalTreinos ?? 0;
    if (total === 0) return 'Sem dados';
    const pct = this.resumo()?.percentualPresenca ?? 0;
    if (pct >= 75) return 'Na meta';
    if (pct >= 50) return 'Atenção';
    return 'Abaixo';
  });

  protected labelStatus(status: StatusPresenca): string {
    const mapa: Record<StatusPresenca, string> = {
      PRESENTE: 'Presente',
      ATRASO: 'Atraso',
      FALTA: 'Falta',
      FALTA_JUSTIFICADA: 'Falta Justificada',
    };
    return mapa[status];
  }

  protected badgeStatusClass(status: StatusPresenca): string {
    const mapa: Record<StatusPresenca, string> = {
      PRESENTE: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
      ATRASO: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
      FALTA: 'bg-vpv-100 text-vpv-800 dark:bg-vpv-950 dark:text-vpv-300',
      FALTA_JUSTIFICADA: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300',
    };
    return mapa[status];
  }
}
