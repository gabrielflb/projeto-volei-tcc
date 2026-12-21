import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { FrequenciaRegistro } from '../../models/frequencia.models';

interface PontoMensal {
  chave: string;
  rotulo: string;
  total: number;
  presencasEfetivas: number;
  faltas: number;
  percentual: number;
}

const MESES_PT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

@Component({
  selector: 'app-frequencia-evolucao-chart',
  standalone: true,
  imports: [DecimalPipe],
  template: `
    <section class="flex h-full flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span class="text-xs font-bold uppercase tracking-wider text-vpv-600 dark:text-vpv-400">
            Evolução Mensal
          </span>
          <h3 class="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
            Histórico de Assiduidade por Mês
          </h3>
        </div>
        <span class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
          Meta 75%
        </span>
      </div>

      @if (pontos().length === 0) {
        <div class="my-8 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 p-8 text-center dark:border-zinc-800">
          <p class="text-sm font-semibold text-slate-700 dark:text-zinc-300">
            Sem treinos registrados no período
          </p>
          <p class="mt-1 text-xs text-slate-500 dark:text-zinc-400">
            Assim que o professor lançar as chamadas, a evolução mensal aparecerá aqui.
          </p>
        </div>
      } @else {
        <div class="relative mt-6 mb-2 flex h-56 flex-col justify-end pt-6">
          <!-- 75% Target Guide Line -->
          <div
            class="pointer-events-none absolute right-0 left-0 border-t border-dashed border-vpv-400/70 dark:border-vpv-500/60"
            style="bottom: calc(2rem + (100% - 3.5rem) * 0.75)"
            aria-hidden="true"
          >
            <span class="absolute -top-4 right-0 rounded bg-vpv-50 px-1.5 py-0.5 text-[10px] font-bold text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
              75%
            </span>
          </div>

          <!-- Flex Bar Chart -->
          <div class="flex h-full items-end justify-around gap-3 border-b border-slate-200 pb-2 dark:border-zinc-800">
            @for (ponto of pontos(); track ponto.chave) {
              <div class="group relative flex h-full min-w-[44px] flex-1 max-w-[72px] flex-col items-center justify-end gap-1.5">
                <!-- Hover Tooltip -->
                <div
                  class="pointer-events-none absolute -top-2 z-10 hidden -translate-y-full whitespace-nowrap rounded-xl bg-zinc-900 px-3 py-1.5 text-[11px] font-medium text-white shadow-lg group-hover:block dark:bg-zinc-100 dark:text-zinc-900"
                >
                  {{ ponto.presencasEfetivas }}/{{ ponto.total }} treinos ({{ ponto.percentual | number: '1.0-0' }}%)
                </div>

                <span class="text-[11px] font-extrabold text-slate-700 dark:text-zinc-200">
                  {{ ponto.percentual | number: '1.0-0' }}%
                </span>

                <div class="flex h-36 w-full items-end justify-center rounded-xl bg-slate-100/80 p-1 dark:bg-zinc-800/70">
                  <div
                    class="w-full rounded-lg transition-all duration-500"
                    [style.height.%]="ponto.percentual > 0 ? Math.max(ponto.percentual, 6) : 0"
                    [class]="corBarra(ponto.percentual)"
                  ></div>
                </div>
              </div>
            }
          </div>

          <!-- X Axis Labels -->
          <div class="mt-2 flex items-center justify-around gap-3">
            @for (ponto of pontos(); track ponto.chave) {
              <span class="min-w-[44px] flex-1 max-w-[72px] text-center text-xs font-semibold text-slate-600 dark:text-zinc-400">
                {{ ponto.rotulo }}
              </span>
            }
          </div>
        </div>
      }

      <div class="mt-2 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3 text-[11px] text-slate-500 dark:border-zinc-800 dark:text-zinc-400">
        <span class="inline-flex items-center gap-1.5">
          <span class="h-2.5 w-2.5 rounded-full bg-emerald-500"></span> ≥ 75% Ótimo
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="h-2.5 w-2.5 rounded-full bg-amber-500"></span> 50–74% Atenção
        </span>
        <span class="inline-flex items-center gap-1.5">
          <span class="h-2.5 w-2.5 rounded-full bg-vpv-600"></span> &lt; 50% Alerta
        </span>
      </div>
    </section>
  `,
})
export class FrequenciaEvolucaoChartComponent {
  readonly historico = input.required<FrequenciaRegistro[]>();
  protected readonly Math = Math;

  protected readonly pontos = computed<PontoMensal[]>(() => {
    const mapa = new Map<string, FrequenciaRegistro[]>();

    for (const reg of this.historico()) {
      const chave = reg.dataTreino.slice(0, 7); // YYYY-MM
      const atual = mapa.get(chave) ?? [];
      atual.push(reg);
      mapa.set(chave, atual);
    }

    return Array.from(mapa.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-8)
      .map(([chave, lista]) => {
        const [ano, mesStr] = chave.split('-');
        const mesIdx = Math.max(0, Math.min(11, Number(mesStr) - 1));
        const presencasEfetivas = lista.filter(
          (f) => f.status === 'PRESENTE' || f.status === 'ATRASO',
        ).length;
        const faltas = lista.length - presencasEfetivas;
        const percentual = lista.length > 0 ? (presencasEfetivas * 100) / lista.length : 0;

        return {
          chave,
          rotulo: `${MESES_PT[mesIdx]}/${ano.slice(2)}`,
          total: lista.length,
          presencasEfetivas,
          faltas,
          percentual,
        };
      });
  });

  protected corBarra(percentual: number): string {
    if (percentual >= 75) {
      return 'bg-gradient-to-t from-emerald-600 to-emerald-400';
    }
    if (percentual >= 50) {
      return 'bg-gradient-to-t from-amber-600 to-amber-400';
    }
    return 'bg-gradient-to-t from-vpv-700 to-vpv-500';
  }
}
