import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { ResumoFrequenciaAluno } from '../../models/frequencia.models';

interface SegmentoDonut {
  label: string;
  quantidade: number;
  percentual: number;
  corStroke: string;
  corBadge: string;
  dashArray: string;
  dashOffset: number;
}

@Component({
  selector: 'app-frequencia-donut-chart',
  standalone: true,
  imports: [DecimalPipe],
  template: `
    <section class="flex h-full flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div>
        <span class="text-xs font-bold uppercase tracking-wider text-vpv-600 dark:text-vpv-400">
          Distribuição
        </span>
        <h3 class="mt-1 text-base font-extrabold text-slate-900 dark:text-white">
          Presenças vs Faltas
        </h3>
      </div>

      <div class="my-6 flex flex-col items-center gap-6 sm:flex-row sm:justify-around">
        <!-- SVG Donut Ring -->
        <div class="relative flex h-44 w-44 shrink-0 items-center justify-center">
          <svg class="h-full w-full -rotate-90" viewBox="0 0 120 120" role="img" aria-label="Gráfico circular de frequência">
            <circle
              cx="60"
              cy="60"
              r="46"
              fill="none"
              class="stroke-slate-100 dark:stroke-zinc-800"
              stroke-width="14"
            />
            @if (resumo().totalTreinos > 0) {
              @for (seg of segmentos(); track seg.label) {
                @if (seg.quantidade > 0) {
                  <circle
                    cx="60"
                    cy="60"
                    r="46"
                    fill="none"
                    [attr.stroke]="seg.corStroke"
                    stroke-width="14"
                    stroke-linecap="butt"
                    [attr.stroke-dasharray]="seg.dashArray"
                    [attr.stroke-dashoffset]="seg.dashOffset"
                    class="transition-all duration-500"
                  />
                }
              }
            }
          </svg>

          <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span class="text-2xl font-extrabold text-slate-900 dark:text-white">
              {{ resumo().percentualPresenca | number: '1.0-1' }}%
            </span>
            <span class="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-zinc-400">
              Assiduidade
            </span>
          </div>
        </div>

        <!-- Legend -->
        <ul class="flex w-full max-w-xs flex-col gap-2.5 text-sm">
          @for (seg of segmentos(); track seg.label) {
            <li class="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3.5 py-2 dark:bg-zinc-950/60">
              <div class="flex items-center gap-2.5">
                <span class="h-3 w-3 shrink-0 rounded-full" [style.background-color]="seg.corStroke"></span>
                <span class="font-semibold text-slate-700 dark:text-zinc-200">{{ seg.label }}</span>
              </div>
              <div class="flex items-center gap-2 text-xs">
                <span class="font-extrabold text-slate-900 dark:text-white">{{ seg.quantidade }}</span>
                <span class="text-slate-500 dark:text-zinc-400">({{ seg.percentual | number: '1.0-0' }}%)</span>
              </div>
            </li>
          }
        </ul>
      </div>

      <div class="border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-zinc-800 dark:text-zinc-400">
        Meta recomendada do projeto VPV: <strong class="text-slate-700 dark:text-zinc-200">≥ 75% de presença</strong> nos treinos.
      </div>
    </section>
  `,
})
export class FrequenciaDonutChartComponent {
  readonly resumo = input.required<ResumoFrequenciaAluno>();

  private readonly circunferencia = 2 * Math.PI * 46;

  protected readonly segmentos = computed<SegmentoDonut[]>(() => {
    const r = this.resumo();
    const total = r.totalTreinos;

    const itens = [
      { label: 'Presente', quantidade: r.presentes, corStroke: '#10b981', corBadge: 'bg-emerald-500' },
      { label: 'Atraso', quantidade: r.atrasos, corStroke: '#f59e0b', corBadge: 'bg-amber-500' },
      { label: 'Justificada', quantidade: r.faltasJustificadas, corStroke: '#0ea5e9', corBadge: 'bg-sky-500' },
      { label: 'Falta', quantidade: r.faltas, corStroke: '#dc2626', corBadge: 'bg-vpv-600' },
    ];

    let acumulado = 0;

    return itens.map((item) => {
      const fracao = total > 0 ? item.quantidade / total : 0;
      const comprimento = fracao * this.circunferencia;
      const dashArray = `${comprimento} ${this.circunferencia - comprimento}`;
      const dashOffset = -acumulado;
      acumulado += comprimento;

      return {
        ...item,
        percentual: fracao * 100,
        dashArray,
        dashOffset,
      };
    });
  });
}
