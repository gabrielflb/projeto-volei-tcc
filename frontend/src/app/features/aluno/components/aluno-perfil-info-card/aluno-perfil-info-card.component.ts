import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { AlunoPerfil, CampeonatoJogado } from '../../models/aluno.models';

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

      <!-- Conquistas & Campeonatos Jogados -->
      <section class="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-7">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-zinc-800">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-vpv-600 dark:text-vpv-400">
              Galeria de Conquistas · VPV
            </span>
            <h2 class="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
              Conquistas & Campeonatos Jogados
            </h2>
          </div>
          <span class="rounded-full bg-vpv-50 px-3 py-1 text-xs font-bold text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
            {{ perfil().campeonatosJogados.length }} torneio(s)
          </span>
        </div>

        <!-- Quadro de Medalhas / Conquistas -->
        @if (perfil().campeonatosJogados.length > 0) {
          <div class="mt-5 flex flex-wrap gap-3">
            <div class="min-w-[115px] flex-1 rounded-2xl border border-amber-200 bg-amber-50/80 px-3.5 py-3 dark:border-amber-800/60 dark:bg-amber-950/25">
              <p class="text-[11px] font-bold text-amber-800 dark:text-amber-300">🥇 1º Lugar</p>
              <p class="mt-0.5 text-xl font-black text-amber-950 dark:text-white">{{ totalOuros() }}</p>
            </div>
            <div class="min-w-[115px] flex-1 rounded-2xl border border-slate-200 bg-slate-100/80 px-3.5 py-3 dark:border-zinc-700 dark:bg-zinc-800/70">
              <p class="text-[11px] font-bold text-slate-700 dark:text-zinc-300">🥈 2º Lugar</p>
              <p class="mt-0.5 text-xl font-black text-slate-900 dark:text-white">{{ totalPratas() }}</p>
            </div>
            <div class="min-w-[115px] flex-1 rounded-2xl border border-orange-200 bg-orange-50/80 px-3.5 py-3 dark:border-orange-900/60 dark:bg-orange-950/25">
              <p class="text-[11px] font-bold text-orange-800 dark:text-orange-300">🥉 3º Lugar</p>
              <p class="mt-0.5 text-xl font-black text-orange-950 dark:text-white">{{ totalBronzes() }}</p>
            </div>
            <div class="min-w-[115px] flex-1 rounded-2xl border border-vpv-200 bg-vpv-50/70 px-3.5 py-3 dark:border-vpv-900/60 dark:bg-vpv-950/30">
              <p class="text-[11px] font-bold text-vpv-700 dark:text-vpv-300">🏆 Pódios</p>
              <p class="mt-0.5 text-xl font-black text-vpv-950 dark:text-white">{{ totalPodios() }}</p>
            </div>
          </div>
        }

        @if (perfil().campeonatosJogados.length === 0) {
          <p class="mt-5 text-sm text-slate-500 dark:text-zinc-400">
            Ainda não há conquistas ou campeonatos registrados neste perfil. Quando o professor lançar o resultado de um campeonato disputado pela equipe, a conquista aparecerá aqui automaticamente!
          </p>
        } @else {
          <div class="mt-5 space-y-3">
            @for (camp of perfil().campeonatosJogados; track camp.participacaoId) {
              <article
                class="rounded-2xl border p-4 transition"
                [class]="cardConquistaClasses(camp)"
              >
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-2.5">
                    <span class="text-xl" aria-hidden="true">{{ iconeConquista(camp) }}</span>
                    <h3 class="font-extrabold text-slate-900 dark:text-white">{{ camp.campeonatoNome }}</h3>
                  </div>
                  @if (camp.resultado) {
                    <span class="rounded-full px-3 py-1 text-xs font-extrabold" [class]="badgeConquistaClasses(camp)">
                      {{ camp.resultado }}
                    </span>
                  }
                </div>
                <p class="mt-1.5 text-xs text-slate-600 dark:text-zinc-400">
                  {{ camp.dataInicio | date: 'dd/MM/yyyy' }}
                  @if (camp.local) {
                    <span> · {{ camp.local }}</span>
                  }
                  @if (camp.posicaoJogada) {
                    <span> · Posição: {{ camp.posicaoJogada }}</span>
                  }
                </p>
                @if (camp.observacao) {
                  <p class="mt-1.5 text-xs font-medium text-slate-700 dark:text-zinc-300">
                    {{ camp.observacao }}
                  </p>
                }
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

  protected readonly totalOuros = computed(
    () => this.perfil().campeonatosJogados.filter((c) => this.resolverColocacao(c) === 1).length,
  );

  protected readonly totalPratas = computed(
    () => this.perfil().campeonatosJogados.filter((c) => this.resolverColocacao(c) === 2).length,
  );

  protected readonly totalBronzes = computed(
    () => this.perfil().campeonatosJogados.filter((c) => this.resolverColocacao(c) === 3).length,
  );

  protected readonly totalPodios = computed(
    () => this.totalOuros() + this.totalPratas() + this.totalBronzes(),
  );

  protected iconeConquista(camp: CampeonatoJogado): string {
    const col = this.resolverColocacao(camp);
    if (col === 1) return '🥇';
    if (col === 2) return '🥈';
    if (col === 3) return '🥉';
    return '🏐';
  }

  protected cardConquistaClasses(camp: CampeonatoJogado): string {
    const col = this.resolverColocacao(camp);
    if (col === 1) {
      return 'border-amber-300 bg-amber-50/60 dark:border-amber-700/60 dark:bg-amber-950/20';
    }
    if (col === 2) {
      return 'border-slate-300 bg-slate-100/60 dark:border-zinc-700 dark:bg-zinc-800/50';
    }
    if (col === 3) {
      return 'border-orange-300 bg-orange-50/60 dark:border-orange-800/60 dark:bg-orange-950/20';
    }
    return 'border-slate-200 bg-slate-50/70 dark:border-zinc-800 dark:bg-zinc-950/50';
  }

  protected badgeConquistaClasses(camp: CampeonatoJogado): string {
    const col = this.resolverColocacao(camp);
    if (col === 1) return 'bg-amber-500 text-white';
    if (col === 2) return 'bg-slate-600 text-white';
    if (col === 3) return 'bg-orange-600 text-white';
    return 'bg-vpv-600 text-white';
  }

  private resolverColocacao(camp: CampeonatoJogado): number | null {
    if (camp.colocacaoEquipe && camp.colocacaoEquipe >= 1) {
      return camp.colocacaoEquipe;
    }
    const texto = (camp.resultado ?? '').toLowerCase();
    if (texto.includes('1º') || texto.includes('1°') || texto.includes('campeã') || texto.includes('campeo')) {
      return 1;
    }
    if (texto.includes('2º') || texto.includes('2°') || texto.includes('vice')) {
      return 2;
    }
    if (texto.includes('3º') || texto.includes('3°') || texto.includes('bronze')) {
      return 3;
    }
    return null;
  }
}
