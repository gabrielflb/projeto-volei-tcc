import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';
import { Noticia } from '../../models/noticia.models';

@Component({
  selector: 'app-noticia-detalhe-modal',
  standalone: true,
  imports: [DatePipe, UiButtonComponent],
  template: `
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      (click)="fechar.emit()"
      role="dialog"
      aria-modal="true"
    >
      <div
        class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
        (click)="$event.stopPropagation()"
      >
        @if (noticia().imagemUrl) {
          <img
            [src]="noticia().imagemUrl"
            [alt]="noticia().titulo"
            class="h-60 w-full object-cover"
          />
        } @else {
          <div class="flex h-32 items-center justify-between bg-gradient-to-r from-vpv-700 to-vpv-900 px-8 text-white">
            <span class="rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider">
              {{ noticia().categoria }}
            </span>
            <span class="text-xl font-extrabold tracking-widest opacity-80">VPV</span>
          </div>
        }

        <div class="space-y-5 p-6 sm:p-8">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-400">
            <div class="flex items-center gap-2">
              <span class="rounded-full bg-vpv-100 px-2.5 py-0.5 font-bold text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
                {{ noticia().categoria }}
              </span>
              <span>Por <strong class="text-slate-700 dark:text-zinc-200">{{ noticia().autorNome }}</strong></span>
            </div>
            <time>{{ noticia().publicadaEm | date: 'dd/MM/yyyy HH:mm' }}</time>
          </div>

          <h2 class="text-2xl font-extrabold leading-tight text-slate-900 dark:text-white">
            {{ noticia().titulo }}
          </h2>

          <p class="rounded-2xl border-l-4 border-vpv-600 bg-vpv-50/60 px-4 py-3 text-sm font-medium text-slate-700 dark:bg-vpv-950/30 dark:text-zinc-200">
            {{ noticia().resumo }}
          </p>

          <div class="whitespace-pre-line text-sm leading-7 text-slate-700 dark:text-zinc-300">
            {{ noticia().conteudo }}
          </div>

          <div class="flex justify-end border-t border-slate-100 pt-4 dark:border-zinc-800">
            <app-ui-button variant="outline" size="md" (click)="fechar.emit()">
              Fechar
            </app-ui-button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class NoticiaDetalheModalComponent {
  readonly noticia = input.required<Noticia>();
  readonly fechar = output<void>();
}
