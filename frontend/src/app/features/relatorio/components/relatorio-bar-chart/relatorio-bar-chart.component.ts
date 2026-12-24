import { Component, input } from '@angular/core';
import { DistribuicaoItem } from '../../models/relatorio.models';

@Component({
  selector: 'app-relatorio-bar-chart',
  standalone: true,
  template: `
    <div class="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
      <div class="mb-4">
        <h3 class="text-sm font-extrabold text-slate-900 dark:text-white">{{ titulo() }}</h3>
        @if (subtitulo()) {
          <p class="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">{{ subtitulo() }}</p>
        }
      </div>

      @if (itens().length === 0) {
        <div class="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-200 py-8 text-xs font-semibold text-slate-400 dark:border-zinc-800 dark:text-zinc-500">
          Sem dados para exibir neste filtro.
        </div>
      } @else {
        <div class="flex flex-col gap-3.5">
          @for (item of itens(); track item.label) {
            <div class="flex flex-col gap-1.5">
              <div class="flex items-center justify-between gap-2 text-xs">
                <span class="font-bold text-slate-700 dark:text-zinc-200">{{ item.label }}</span>
                <span class="font-extrabold text-slate-900 dark:text-white">
                  {{ item.quantidade }} {{ unidade() }}
                  <span class="font-semibold text-slate-500 dark:text-zinc-400">({{ item.percentual }}%)</span>
                </span>
              </div>
              <div class="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
                <div
                  class="h-full rounded-full transition-all duration-500"
                  [class]="corBarra()"
                  [style.width.%]="item.percentual > 0 ? Math.max(item.percentual, 4) : 0"
                ></div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class RelatorioBarChartComponent {
  readonly titulo = input.required<string>();
  readonly subtitulo = input<string>('');
  readonly unidade = input<string>('');
  readonly itens = input.required<DistribuicaoItem[]>();
  readonly corBarra = input<string>('bg-gradient-to-r from-vpv-500 to-vpv-600');

  protected readonly Math = Math;
}
