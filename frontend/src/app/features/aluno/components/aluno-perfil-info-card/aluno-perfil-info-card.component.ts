import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { AlunoPerfil } from '../../models/aluno.models';

@Component({
  selector: 'app-aluno-perfil-info-card',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div class="space-y-6">
      <!-- Institutional Student Summary (Read-only) -->
      <section class="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-7">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-zinc-800">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-vpv-600 dark:text-vpv-400">
              Ficha Oficial · Somente Leitura
            </span>
            <h2 class="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
              Dados Cadastrais do Atleta
            </h2>
          </div>
          <span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-zinc-800 dark:text-zinc-300">
            Gerenciado pelo Professor Master
          </span>
        </div>

        <dl class="mt-5 flex flex-wrap gap-4 text-sm">
          <div class="min-w-[200px] flex-1 basis-[calc(50%-0.5rem)] rounded-2xl bg-slate-50 p-3.5 dark:bg-zinc-950/60">
            <dt class="text-xs font-semibold text-slate-500 dark:text-zinc-400">Nome completo</dt>
            <dd class="mt-1 font-bold text-slate-900 dark:text-white">{{ perfil().nome }}</dd>
          </div>

          <div class="min-w-[200px] flex-1 basis-[calc(50%-0.5rem)] rounded-2xl bg-slate-50 p-3.5 dark:bg-zinc-950/60">
            <dt class="text-xs font-semibold text-slate-500 dark:text-zinc-400">Nascimento / Idade</dt>
            <dd class="mt-1 font-bold text-slate-900 dark:text-white">
              {{ perfil().dataNascimento | date: 'dd/MM/yyyy' }}
              @if (perfil().idade !== null) {
                <span class="font-medium text-slate-500 dark:text-zinc-400">({{ perfil().idade }} anos)</span>
              }
            </dd>
          </div>

          <div class="min-w-[200px] flex-1 basis-[calc(50%-0.5rem)] rounded-2xl bg-slate-50 p-3.5 dark:bg-zinc-950/60">
            <dt class="text-xs font-semibold text-slate-500 dark:text-zinc-400">Divisão de Turma</dt>
            <dd class="mt-1 font-bold text-vpv-600 dark:text-vpv-400">
              {{ perfil().divisaoTurma || 'Não definida' }}
            </dd>
          </div>

          <div class="min-w-[200px] flex-1 basis-[calc(50%-0.5rem)] rounded-2xl bg-slate-50 p-3.5 dark:bg-zinc-950/60">
            <dt class="text-xs font-semibold text-slate-500 dark:text-zinc-400">Turma (Gênero)</dt>
            <dd class="mt-1 font-bold text-slate-900 dark:text-white">
              {{ perfil().generoTurma || 'Não definida' }}
            </dd>
          </div>

          <div class="min-w-[200px] flex-1 basis-[calc(50%-0.5rem)] rounded-2xl bg-slate-50 p-3.5 dark:bg-zinc-950/60">
            <dt class="text-xs font-semibold text-slate-500 dark:text-zinc-400">Categoria</dt>
            <dd class="mt-1 font-bold text-slate-900 dark:text-white">{{ perfil().categoria || '—' }}</dd>
          </div>

          <div class="min-w-[200px] flex-1 basis-[calc(50%-0.5rem)] rounded-2xl bg-slate-50 p-3.5 dark:bg-zinc-950/60">
            <dt class="text-xs font-semibold text-slate-500 dark:text-zinc-400">Professor Responsável</dt>
            <dd class="mt-1 font-bold text-slate-900 dark:text-white">{{ perfil().professorResponsavelNome || '—' }}</dd>
          </div>

          <div class="min-w-[200px] flex-1 basis-[calc(50%-0.5rem)] rounded-2xl bg-slate-50 p-3.5 dark:bg-zinc-950/60">
            <dt class="text-xs font-semibold text-slate-500 dark:text-zinc-400">CPF</dt>
            <dd class="mt-1 font-semibold text-slate-800 dark:text-zinc-200">{{ perfil().cpf || '—' }}</dd>
          </div>

          <div class="min-w-[200px] flex-1 basis-[calc(50%-0.5rem)] rounded-2xl bg-slate-50 p-3.5 dark:bg-zinc-950/60">
            <dt class="text-xs font-semibold text-slate-500 dark:text-zinc-400">Responsável</dt>
            <dd class="mt-1 font-semibold text-slate-800 dark:text-zinc-200">{{ perfil().responsavel || '—' }}</dd>
          </div>
        </dl>
      </section>

      <!-- Campeonatos Jogados -->
      <section class="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-7">
        <div class="flex items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-zinc-800">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-vpv-600 dark:text-vpv-400">
              Histórico Esportivo
            </span>
            <h2 class="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
              Campeonatos Jogados
            </h2>
          </div>
          <span class="rounded-full bg-vpv-50 px-3 py-1 text-xs font-bold text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
            {{ perfil().campeonatosJogados.length }} registro(s)
          </span>
        </div>

        @if (perfil().campeonatosJogados.length === 0) {
          <p class="mt-5 text-sm text-slate-500 dark:text-zinc-400">
            Você ainda não possui campeonatos registrados no seu perfil. Quando o professor inscrever você em um torneio do VPV, ele aparecerá aqui!
          </p>
        } @else {
          <div class="mt-5 space-y-3">
            @for (camp of perfil().campeonatosJogados; track camp.participacaoId) {
              <article class="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <h3 class="font-bold text-slate-900 dark:text-white">{{ camp.campeonatoNome }}</h3>
                  @if (camp.resultado) {
                    <span class="rounded-full bg-vpv-600 px-2.5 py-0.5 text-xs font-bold text-white">
                      {{ camp.resultado }}
                    </span>
                  }
                </div>
                <p class="mt-1 text-xs text-slate-600 dark:text-zinc-400">
                  {{ camp.dataInicio | date: 'dd/MM/yyyy' }}
                  @if (camp.local) {
                    <span>· {{ camp.local }}</span>
                  }
                  @if (camp.posicaoJogada) {
                    <span>· Posição: {{ camp.posicaoJogada }}</span>
                  }
                </p>
              </article>
            }
          </div>
        }
      </section>
    </div>
  `,
})
export class AlunoPerfilInfoCardComponent {
  readonly perfil = input.required<AlunoPerfil>();
}
