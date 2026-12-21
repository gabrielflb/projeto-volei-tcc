import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppShellComponent } from '../../../../shared/components/app-shell/app-shell.component';
import { DivisaoTurma, GeneroTurma } from '../../../precadastro/models/precadastro.models';
import { AlunoPerfil } from '../../models/aluno.models';
import { AlunoPerfilService } from '../../services/aluno-perfil.service';

@Component({
  selector: 'app-alunos-list-page',
  standalone: true,
  imports: [RouterLink, AppShellComponent],
  template: `
    <app-shell
      pageTitle="Visualizar Alunos"
      pageSubtitle="Filtre por divisão, gênero ou nome e clique no aluno para abrir o perfil com gráficos de frequência"
    >
      <!-- Filter Bar -->
      <section class="flex flex-wrap items-end gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div class="min-w-[220px] flex-1">
          <label for="busca-aluno" class="mb-1.5 block text-xs font-bold text-slate-600 dark:text-zinc-300">
            Buscar aluno
          </label>
          <input
            id="busca-aluno"
            type="search"
            [value]="busca()"
            (input)="onBusca($event)"
            placeholder="Nome, e-mail ou categoria..."
            class="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>

        <div class="min-w-[170px] flex-1 sm:max-w-[210px]">
          <label for="filtro-divisao" class="mb-1.5 block text-xs font-bold text-slate-600 dark:text-zinc-300">
            Divisão de Turma
          </label>
          <select
            id="filtro-divisao"
            [value]="divisaoFiltro()"
            (change)="onDivisaoChange($event)"
            class="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          >
            <option value="">Todas</option>
            <option value="INICIANTES">Iniciantes</option>
            <option value="INTERMEDIARIOS">Intermediários</option>
            <option value="AVANCADOS">Avançados</option>
          </select>
        </div>

        <div class="min-w-[150px] flex-1 sm:max-w-[190px]">
          <label for="filtro-genero" class="mb-1.5 block text-xs font-bold text-slate-600 dark:text-zinc-300">
            Turma (Gênero)
          </label>
          <select
            id="filtro-genero"
            [value]="generoFiltro()"
            (change)="onGeneroChange($event)"
            class="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          >
            <option value="">Todas</option>
            <option value="FEMININO">Feminino</option>
            <option value="MASCULINO">Masculino</option>
          </select>
        </div>
      </section>

      <!-- Students Flex Grid -->
      @if (alunosFiltrados().length === 0) {
        <div class="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <p class="text-base font-bold text-slate-800 dark:text-zinc-200">
            Nenhum aluno encontrado com esses filtros.
          </p>
        </div>
      } @else {
        <section class="flex flex-wrap items-stretch gap-5">
          @for (aluno of alunosFiltrados(); track aluno.id) {
            <a
              [routerLink]="['/alunos', aluno.id]"
              class="group flex min-w-[270px] flex-1 basis-full flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-vpv-400 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-vpv-600 md:basis-[calc(50%-0.625rem)] md:max-w-[calc(50%-0.625rem)] xl:basis-[calc(33.333%-0.833rem)] xl:max-w-[calc(33.333%-0.833rem)]"
            >
              <div>
                <div class="flex items-start justify-between gap-3">
                  <div class="flex items-center gap-3 min-w-0">
                    <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-vpv-100 text-sm font-extrabold text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
                      {{ iniciais(aluno.nome) }}
                    </div>
                    <div class="min-w-0">
                      <h2 class="truncate text-base font-extrabold text-slate-900 group-hover:text-vpv-600 dark:text-white dark:group-hover:text-vpv-400">
                        {{ aluno.nome }}
                      </h2>
                      <p class="truncate text-xs text-slate-500 dark:text-zinc-400">
                        {{ aluno.email || 'Sem e-mail' }}
                      </p>
                    </div>
                  </div>

                  @if (aluno.idade !== null) {
                    <span class="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {{ aluno.idade }} anos
                    </span>
                  }
                </div>

                <div class="mt-4 flex flex-wrap gap-2">
                  @if (aluno.divisaoTurma) {
                    <span class="rounded-full bg-vpv-50 px-2.5 py-1 text-[11px] font-bold text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
                      {{ aluno.divisaoTurma }}
                    </span>
                  }
                  @if (aluno.generoTurma) {
                    <span class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {{ aluno.generoTurma }}
                    </span>
                  }
                  @if (aluno.categoria) {
                    <span class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:bg-zinc-800 dark:text-zinc-400">
                      {{ aluno.categoria }}
                    </span>
                  }
                </div>
              </div>

              <div class="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs dark:border-zinc-800">
                <span class="text-slate-500 dark:text-zinc-400">
                  {{ aluno.campeonatosJogados.length }} campeonato(s)
                </span>
                <span class="font-bold text-vpv-600 dark:text-vpv-400">
                  Abrir perfil e gráficos →
                </span>
              </div>
            </a>
          }
        </section>
      }
    </app-shell>
  `,
})
export class AlunosListPageComponent implements OnInit {
  private readonly alunoPerfilService = inject(AlunoPerfilService);

  protected readonly alunos = signal<AlunoPerfil[]>([]);
  protected readonly busca = signal<string>('');
  protected readonly divisaoFiltro = signal<DivisaoTurma | ''>('');
  protected readonly generoFiltro = signal<GeneroTurma | ''>('');

  protected readonly alunosFiltrados = computed(() => {
    const q = this.busca().trim().toLowerCase();
    const div = this.divisaoFiltro();
    const gen = this.generoFiltro();

    return this.alunos().filter((a) => {
      const okBusca =
        !q ||
        a.nome.toLowerCase().includes(q) ||
        (a.email ?? '').toLowerCase().includes(q) ||
        (a.categoria ?? '').toLowerCase().includes(q);
      const okDiv = !div || a.divisaoTurma === div;
      const okGen = !gen || a.generoTurma === gen;
      return okBusca && okDiv && okGen;
    });
  });

  ngOnInit(): void {
    this.alunoPerfilService.listarTodos().subscribe((lista) => this.alunos.set(lista));
  }

  protected onBusca(event: Event): void {
    this.busca.set((event.target as HTMLInputElement).value);
  }

  protected onDivisaoChange(event: Event): void {
    this.divisaoFiltro.set((event.target as HTMLSelectElement).value as DivisaoTurma | '');
  }

  protected onGeneroChange(event: Event): void {
    this.generoFiltro.set((event.target as HTMLSelectElement).value as GeneroTurma | '');
  }

  protected iniciais(nome: string): string {
    return nome
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('');
  }
}
