import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { Noticia } from '../../models/noticia.models';

@Component({
  selector: 'app-noticia-card',
  standalone: true,
  imports: [DatePipe],
  template: `
    <article
      class="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-vpv-300 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-vpv-700/70"
    >
      <!-- Cover Image or VPV Branded Banner -->
      <div class="relative h-48 w-full overflow-hidden bg-gradient-to-br from-vpv-700 via-vpv-800 to-zinc-950">
        @if (noticia().imagemUrl) {
          <img
            [src]="noticia().imagemUrl"
            [alt]="noticia().titulo"
            class="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
        } @else {
          <svg
            class="pointer-events-none absolute inset-0 h-full w-full opacity-20"
            viewBox="0 0 400 220"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <circle cx="330" cy="40" r="95" stroke="#FFFFFF" stroke-width="2" />
            <line x1="20" y1="110" x2="380" y2="110" stroke="#FECACA" stroke-width="2" stroke-dasharray="6 6" />
          </svg>
          <div class="flex h-full items-center justify-center">
            <span class="rounded-2xl border border-white/20 bg-white/10 px-4 py-1.5 text-lg font-extrabold tracking-widest text-white backdrop-blur-xs">
              VPV
            </span>
          </div>
        }

        <div class="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-2">
          <span class="rounded-full bg-vpv-600 px-3 py-1 text-[11px] font-bold tracking-wide text-white shadow-xs">
            {{ noticia().categoria }}
          </span>
          @if (noticia().destaque) {
            <span class="rounded-full bg-zinc-950/80 px-2.5 py-1 text-[11px] font-semibold text-amber-300 backdrop-blur-xs">
              ★ Destaque
            </span>
          }
        </div>
      </div>

      <!-- Content -->
      <div class="flex flex-1 flex-col p-6">
        <div class="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
          <span class="font-semibold text-slate-700 dark:text-zinc-300">{{ noticia().autorNome }}</span>
          <span>·</span>
          <time [attr.datetime]="noticia().publicadaEm">
            {{ noticia().publicadaEm | date: 'dd/MM/yyyy' }}
          </time>
        </div>

        <h3 class="mt-2.5 text-lg font-extrabold leading-snug text-slate-900 transition group-hover:text-vpv-600 dark:text-white dark:group-hover:text-vpv-400">
          {{ noticia().titulo }}
        </h3>

        <p class="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
          {{ noticia().resumo }}
        </p>

        <div class="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-zinc-800">
          <button
            type="button"
            (click)="lerMais.emit(noticia())"
            class="inline-flex cursor-pointer items-center gap-1.5 text-sm font-bold text-vpv-600 transition hover:text-vpv-700 dark:text-vpv-400 dark:hover:text-vpv-300"
          >
            <span>Ler notícia</span>
            <svg class="h-4 w-4 transition group-hover:translate-x-0.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                fill-rule="evenodd"
                d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
                clip-rule="evenodd"
              />
            </svg>
          </button>

          @if (podeGerenciar()) {
            <div class="flex items-center gap-1.5">
              <button
                type="button"
                (click)="editar.emit(noticia())"
                class="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
              >
                Editar
              </button>
              <button
                type="button"
                (click)="excluir.emit(noticia())"
                class="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold text-vpv-600 transition hover:bg-vpv-50 dark:text-vpv-400 dark:hover:bg-vpv-950/60"
              >
                Excluir
              </button>
            </div>
          }
        </div>
      </div>
    </article>
  `,
})
export class NoticiaCardComponent {
  readonly noticia = input.required<Noticia>();
  readonly podeGerenciar = input<boolean>(false);

  readonly lerMais = output<Noticia>();
  readonly editar = output<Noticia>();
  readonly excluir = output<Noticia>();
}
