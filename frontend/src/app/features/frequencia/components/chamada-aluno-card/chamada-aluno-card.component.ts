import { Component, computed, input, output } from '@angular/core';
import { AlunoPerfil } from '../../../aluno/models/aluno.models';
import { StatusPresenca } from '../../models/frequencia.models';

@Component({
  selector: 'app-chamada-aluno-card',
  standalone: true,
  template: `
    <div
      role="button"
      tabindex="0"
      (click)="alternarPresenca.emit()"
      (keydown.enter)="alternarPresenca.emit()"
      (keydown.space)="$event.preventDefault(); alternarPresenca.emit()"
      [attr.aria-pressed]="estaPresente()"
      class="group relative flex h-full w-full cursor-pointer select-none flex-col justify-between rounded-2xl border-2 p-4 text-left transition-all duration-200 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-vpv-500/40"
      [class]="cardClasses()"
    >
      <!-- Top Row: Remove button (if from another class) & Status Pill -->
      <div class="flex items-start justify-between gap-2">
        <div class="flex flex-wrap items-center gap-1.5">
          @if (outraTurma()) {
            <span class="rounded-full bg-vpv-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
              Outra turma
            </span>
          }
          @if (aluno().categoria) {
            <span class="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
              {{ aluno().categoria }}
            </span>
          }
        </div>

        <div class="flex items-center gap-1.5">
          <span class="rounded-full px-2.5 py-0.5 text-[11px] font-extrabold" [class]="statusBadgeClasses()">
            {{ statusLabel() }}
          </span>

          @if (outraTurma()) {
            <button
              type="button"
              title="Remover aluno desta aula"
              (click)="$event.stopPropagation(); remover.emit()"
              class="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-100 hover:text-red-700 dark:text-zinc-400 dark:hover:bg-red-950/60 dark:hover:text-red-300"
            >
              <svg class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
              </svg>
            </button>
          }
        </div>
      </div>

      <!-- Photo + Name (Main Click Target) -->
      <div class="mt-3 flex items-center gap-3.5">
        <div class="relative shrink-0">
          @if (fotoSrc()) {
            <img
              [src]="fotoSrc()!"
              [alt]="'Foto de ' + aluno().nome"
              class="h-16 w-16 rounded-2xl object-cover ring-2 transition"
              [class]="estaPresente() ? 'ring-emerald-500' : 'ring-slate-200 dark:ring-zinc-700'"
            />
          } @else {
            <div
              class="flex h-16 w-16 items-center justify-center rounded-2xl text-lg font-black text-white shadow-sm ring-2 transition"
              [class]="
                estaPresente()
                  ? 'bg-gradient-to-br from-emerald-500 to-emerald-700 ring-emerald-400'
                  : 'bg-gradient-to-br from-vpv-500 to-vpv-700 ring-vpv-200 dark:ring-vpv-900'
              "
            >
              {{ iniciais() }}
            </div>
          }

          <!-- Checkmark indicator overlay -->
          <span
            class="absolute -right-1.5 -bottom-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white shadow-sm transition-transform duration-200 dark:border-zinc-900"
            [class]="
              status() === 'PRESENTE'
                ? 'scale-100 bg-emerald-500 text-white'
                : status() === 'ATRASO'
                  ? 'scale-100 bg-amber-500 text-white'
                  : status() === 'FALTA_JUSTIFICADA'
                    ? 'scale-100 bg-sky-500 text-white'
                    : 'scale-90 bg-slate-200 text-slate-400 dark:bg-zinc-700 dark:text-zinc-400'
            "
          >
            @if (estaPresente()) {
              <svg class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  fill-rule="evenodd"
                  d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                  clip-rule="evenodd"
                />
              </svg>
            } @else {
              <svg class="h-3 w-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
              </svg>
            }
          </span>
        </div>

        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-extrabold text-slate-900 dark:text-white">
            {{ aluno().nome }}
          </p>
          <p class="mt-0.5 truncate text-xs text-slate-500 dark:text-zinc-400">
            {{ resumoTurma() }}
          </p>
          <p class="mt-1 text-[11px] font-semibold" [class]="estaPresente() ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400 dark:text-zinc-500'">
            {{ estaPresente() ? 'Clique para desmarcar' : 'Clique na foto ou nome p/ marcar' }}
          </p>
        </div>
      </div>

      <!-- Optional Secondary Status Pills -->
      <div class="mt-3.5 flex items-center justify-between gap-1.5 border-t border-slate-100 pt-2.5 dark:border-zinc-800">
        <button
          type="button"
          (click)="$event.stopPropagation(); selecionarStatus.emit('PRESENTE')"
          class="flex-1 cursor-pointer rounded-lg py-1 text-[11px] font-bold transition"
          [class]="
            status() === 'PRESENTE'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-emerald-950/60'
          "
        >
          Presente
        </button>
        <button
          type="button"
          (click)="$event.stopPropagation(); selecionarStatus.emit('ATRASO')"
          class="flex-1 cursor-pointer rounded-lg py-1 text-[11px] font-bold transition"
          [class]="
            status() === 'ATRASO'
              ? 'bg-amber-500 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-amber-50 hover:text-amber-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-amber-950/60'
          "
        >
          Atraso
        </button>
        <button
          type="button"
          (click)="$event.stopPropagation(); selecionarStatus.emit('FALTA_JUSTIFICADA')"
          class="flex-1 cursor-pointer rounded-lg py-1 text-[11px] font-bold transition"
          [class]="
            status() === 'FALTA_JUSTIFICADA'
              ? 'bg-sky-600 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-sky-50 hover:text-sky-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-sky-950/60'
          "
        >
          Justif.
        </button>
        <button
          type="button"
          (click)="$event.stopPropagation(); selecionarStatus.emit('FALTA')"
          class="flex-1 cursor-pointer rounded-lg py-1 text-[11px] font-bold transition"
          [class]="
            status() === 'FALTA'
              ? 'bg-rose-600 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-rose-950/60'
          "
        >
          Falta
        </button>
      </div>
    </div>
  `,
})
export class ChamadaAlunoCardComponent {
  readonly aluno = input.required<AlunoPerfil>();
  readonly status = input.required<StatusPresenca>();
  readonly fotoSrc = input<string | null>(null);
  readonly outraTurma = input<boolean>(false);

  readonly alternarPresenca = output<void>();
  readonly selecionarStatus = output<StatusPresenca>();
  readonly remover = output<void>();

  protected readonly estaPresente = computed(
    () => this.status() === 'PRESENTE' || this.status() === 'ATRASO',
  );

  protected readonly iniciais = computed(() => {
    const partes = this.aluno().nome.trim().split(/\s+/);
    if (partes.length === 1) {
      return partes[0].slice(0, 2).toUpperCase();
    }
    return `${partes[0][0]}${partes[partes.length - 1][0]}`.toUpperCase();
  });

  protected readonly resumoTurma = computed(() => {
    const divisao = this.formatarDivisao(this.aluno().divisaoTurma);
    const genero = this.formatarGenero(this.aluno().generoTurma);
    return `${divisao} · ${genero}`;
  });

  protected readonly statusLabel = computed(() => {
    switch (this.status()) {
      case 'PRESENTE':
        return 'Presente';
      case 'ATRASO':
        return 'Atraso';
      case 'FALTA_JUSTIFICADA':
        return 'Justificada';
      case 'FALTA':
        return 'Ausente';
    }
  });

  protected readonly cardClasses = computed(() => {
    switch (this.status()) {
      case 'PRESENTE':
        return 'border-emerald-500 bg-emerald-50/60 shadow-sm shadow-emerald-500/10 dark:border-emerald-500/80 dark:bg-emerald-950/25';
      case 'ATRASO':
        return 'border-amber-400 bg-amber-50/50 dark:border-amber-500/70 dark:bg-amber-950/20';
      case 'FALTA_JUSTIFICADA':
        return 'border-sky-400 bg-sky-50/50 dark:border-sky-500/70 dark:bg-sky-950/20';
      case 'FALTA':
        return 'border-slate-200 bg-white hover:border-vpv-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-vpv-700';
    }
  });

  protected readonly statusBadgeClasses = computed(() => {
    switch (this.status()) {
      case 'PRESENTE':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200';
      case 'ATRASO':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200';
      case 'FALTA_JUSTIFICADA':
        return 'bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-200';
      case 'FALTA':
        return 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400';
    }
  });

  private formatarDivisao(divisao: string | null): string {
    if (divisao === 'INICIANTES') return 'Iniciantes';
    if (divisao === 'INTERMEDIARIOS') return 'Intermediários';
    if (divisao === 'AVANCADOS') return 'Avançados';
    return 'Turma VPV';
  }

  private formatarGenero(genero: string | null): string {
    if (genero === 'FEMININO') return 'Feminino';
    if (genero === 'MASCULINO') return 'Masculino';
    return 'Misto';
  }
}
