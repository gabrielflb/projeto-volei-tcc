import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AppShellComponent } from '../../../../shared/components/app-shell/app-shell.component';
import { UiAlertComponent } from '../../../../shared/components/ui-alert/ui-alert.component';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';
import { AuthService } from '../../../auth/services/auth.service';
import { AlunoPerfil } from '../../../aluno/models/aluno.models';
import { AlunoPerfilService } from '../../../aluno/services/aluno-perfil.service';
import { NoticiaFormModalComponent } from '../../../noticias/components/noticia-form-modal/noticia-form-modal.component';
import { NoticiaRequest } from '../../../noticias/models/noticia.models';
import { NoticiasService } from '../../../noticias/services/noticias.service';
import {
  CodigoCadastroResponse,
  FichaCadastroResponse,
} from '../../../precadastro/models/precadastro.models';
import { PreCadastroService } from '../../../precadastro/services/precadastro.service';
import { ProfessorResumo } from '../../../professor/models/professor.models';
import { ProfessorService } from '../../../professor/services/professor.service';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    AppShellComponent,
    UiButtonComponent,
    UiAlertComponent,
    NoticiaFormModalComponent,
  ],
  template: `
    <app-shell
      pageTitle="Painel Master"
      pageSubtitle="Gestão de fichas, códigos de 2 dias, notícias, alunos e campeonatos do VPV"
    >
      <div shell-actions class="flex items-center gap-2">
        <app-ui-button variant="primary" size="sm" (click)="abrirModalNoticia('Comunicados')">
          + Nova Notícia
        </app-ui-button>
      </div>

        <!-- Master Header Banner -->
        <section class="rounded-3xl bg-gradient-to-r from-vpv-700 via-vpv-800 to-zinc-950 p-7 text-white shadow-xl sm:p-9">
          <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div class="space-y-2">
              <span class="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-vpv-100">
                Acesso Restrito · Usuário Master (Professor)
              </span>
              <h1 class="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Painel Master — Vôlei para Vencer (VPV)
              </h1>
              <p class="max-w-2xl text-sm text-vpv-100/85">
                Logado como <strong>{{ user()?.email }}</strong>. Gerencie a aceitação de fichas, lançamento de notícias, treinos e conquistas do projeto.
              </p>
            </div>

            <div class="flex flex-wrap gap-3">
              <app-ui-button
                variant="secondary"
                size="md"
                [loading]="gerandoCodigo()"
                loadingText="Gerando..."
                (click)="gerarNovoCodigo()"
              >
                + Gerar Código (2 dias)
              </app-ui-button>
              <app-ui-button variant="primary" size="md" (click)="abrirModalNoticia('Comunicados')">
                + Lançar Notícia
              </app-ui-button>
            </div>
          </div>

          @if (ultimoCodigoGerado()) {
            <div class="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/20 bg-black/25 px-5 py-4 backdrop-blur-xs">
              <div>
                <p class="text-xs font-semibold uppercase tracking-wider text-vpv-200">
                  Novo código gerado (validade de 2 dias)
                </p>
                <p class="mt-1 font-mono text-2xl font-extrabold tracking-widest text-white">
                  {{ ultimoCodigoGerado()!.codigo }}
                </p>
                <p class="text-xs text-vpv-100/80">
                  Expira em {{ ultimoCodigoGerado()!.expiraEm | date: 'dd/MM/yyyy HH:mm' }}
                </p>
              </div>
              <a routerLink="/cadastro" class="rounded-xl bg-white px-4 py-2 text-xs font-bold text-vpv-700 hover:bg-vpv-50">
                Abrir tela de cadastro
              </a>
            </div>
          }
        </section>

        @if (feedbackSucesso()) {
          <app-ui-alert
            variant="success"
            [message]="feedbackSucesso()"
            [dismissible]="true"
            (dismissed)="feedbackSucesso.set('')"
          />
        }

        @if (feedbackErro()) {
          <app-ui-alert
            variant="error"
            [message]="feedbackErro()"
            [dismissible]="true"
            (dismissed)="feedbackErro.set('')"
          />
        }

        <!-- Restricted Master Modules Flex Row -->
        <section class="flex flex-wrap items-stretch gap-5">
          <article class="flex min-w-[230px] flex-1 basis-[calc(50%-0.625rem)] flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:basis-[calc(25%-0.9375rem)]">
            <div>
              <span class="rounded-full bg-vpv-100 px-2.5 py-1 text-[11px] font-bold uppercase text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
                Restrito Master
              </span>
              <h2 class="mt-3 text-base font-extrabold text-slate-900 dark:text-white">
                Aceitação de Fichas
              </h2>
              <p class="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                Revise fichas enviadas por código, confira foto/dados e aprove matrículas.
              </p>
            </div>
            <p class="mt-4 text-2xl font-extrabold text-vpv-600 dark:text-vpv-400">
              {{ fichasPendentes().length }}
              <span class="text-xs font-medium text-slate-500 dark:text-zinc-400">pendente(s)</span>
            </p>
          </article>

          <article class="flex min-w-[230px] flex-1 basis-[calc(50%-0.625rem)] flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:basis-[calc(25%-0.9375rem)]">
            <div>
              <span class="rounded-full bg-vpv-100 px-2.5 py-1 text-[11px] font-bold uppercase text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
                Restrito Master
              </span>
              <h2 class="mt-3 text-base font-extrabold text-slate-900 dark:text-white">
                Lançamento de Notícias
              </h2>
              <p class="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                Publique avisos e novidades oficiais diretamente na página inicial do VPV.
              </p>
            </div>
            <div class="mt-4">
              <app-ui-button variant="outline" size="sm" [fullWidth]="true" (click)="abrirModalNoticia('Comunicados')">
                Publicar Notícia
              </app-ui-button>
            </div>
          </article>

          <article class="flex min-w-[230px] flex-1 basis-[calc(50%-0.625rem)] flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:basis-[calc(25%-0.9375rem)]">
            <div>
              <span class="rounded-full bg-vpv-100 px-2.5 py-1 text-[11px] font-bold uppercase text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
                Restrito Master
              </span>
              <h2 class="mt-3 text-base font-extrabold text-slate-900 dark:text-white">
                Treinos & Frequência
              </h2>
              <p class="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                Divulgue calendários de treinos e gerencie chamadas das turmas.
              </p>
            </div>
            <div class="mt-4">
              <app-ui-button variant="outline" size="sm" [fullWidth]="true" (click)="abrirModalNoticia('Treinos')">
                Lançar Aviso de Treino
              </app-ui-button>
            </div>
          </article>

          <article class="flex min-w-[230px] flex-1 basis-[calc(50%-0.625rem)] flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:basis-[calc(25%-0.9375rem)]">
            <div>
              <span class="rounded-full bg-vpv-100 px-2.5 py-1 text-[11px] font-bold uppercase text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
                Restrito Master
              </span>
              <h2 class="mt-3 text-base font-extrabold text-slate-900 dark:text-white">
                Conquistas & Torneios
              </h2>
              <p class="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                Publique pódios, medalhas e resultados dos campeonatos do VPV.
              </p>
            </div>
            <div class="mt-4">
              <app-ui-button variant="outline" size="sm" [fullWidth]="true" (click)="abrirModalNoticia('Conquistas')">
                Publicar Conquista
              </app-ui-button>
            </div>
          </article>
        </section>

        <!-- Pending Student Forms Section (Master Only) -->
        <section class="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-zinc-800">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-vpv-600 dark:text-vpv-400">
                Controle Exclusivo Master
              </span>
              <h2 class="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                Fichas de Pré-Cadastro Pendentes
              </h2>
            </div>
            <app-ui-button variant="outline" size="sm" (click)="carregarFichasPendentes()">
              Atualizar lista
            </app-ui-button>
          </div>

          @if (carregandoFichas()) {
            <div class="mt-6 h-32 animate-pulse rounded-2xl bg-slate-100 dark:bg-zinc-800"></div>
          } @else if (fichasPendentes().length === 0) {
            <div class="mt-6 rounded-2xl border border-dashed border-slate-300 p-8 text-center dark:border-zinc-700">
              <p class="text-sm font-semibold text-slate-700 dark:text-zinc-300">
                Nenhuma ficha pendente de aprovação no momento.
              </p>
              <p class="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                Gere um código válido por 2 dias e envie ao aluno para receber novas fichas aqui.
              </p>
            </div>
          } @else {
            <div class="mt-6 space-y-4">
              @for (ficha of fichasPendentes(); track ficha.id) {
                <article class="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-zinc-800 dark:bg-zinc-950/60 md:flex-row md:items-center">
                  <div class="space-y-1">
                    <div class="flex flex-wrap items-center gap-2">
                      <h3 class="text-base font-extrabold text-slate-900 dark:text-white">{{ ficha.nome }}</h3>
                      <span class="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        {{ ficha.status }}
                      </span>
                      <span class="font-mono text-xs text-slate-500 dark:text-zinc-400">
                        Código: {{ ficha.codigoUtilizado }}
                      </span>
                    </div>
                    <p class="text-xs text-slate-600 dark:text-zinc-400">
                      {{ ficha.email || 'Sem e-mail' }} · {{ ficha.telefone || 'Sem telefone' }}
                      @if (ficha.divisaoTurma) {
                        <span> · {{ ficha.divisaoTurma }}</span>
                      }
                      @if (ficha.generoTurma) {
                        <span> ({{ ficha.generoTurma }})</span>
                      }
                    </p>
                    @if (ficha.endereco) {
                      <p class="text-xs text-slate-500 dark:text-zinc-500">Endereço: {{ ficha.endereco }}</p>
                    }
                  </div>

                  <div class="flex shrink-0 items-center gap-2">
                    <app-ui-button variant="primary" size="sm" (click)="aprovarFicha(ficha)">
                      Aceitar Ficha
                    </app-ui-button>
                    <app-ui-button variant="outline" size="sm" (click)="rejeitarFicha(ficha)">
                      Rejeitar
                    </app-ui-button>
                  </div>
                </article>
              }
            </div>
          }
        </section>

        <!-- Professors & Students Directory (with direct link to Student Profile + Charts) -->
        <section class="flex flex-col gap-6 lg:flex-row">
          <!-- Professores -->
          <div class="w-full min-w-0 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:flex-[5]">
            <div class="border-b border-slate-100 pb-4 dark:border-zinc-800">
              <span class="text-xs font-bold uppercase tracking-wider text-vpv-600 dark:text-vpv-400">
                Equipe Técnica Master
              </span>
              <h2 class="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                Professores ({{ professores().length }})
              </h2>
            </div>

            <div class="mt-4 flex flex-col gap-3">
              @for (prof of professores(); track prof.id) {
                <article class="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <h3 class="text-sm font-extrabold text-slate-900 dark:text-white">{{ prof.nome }}</h3>
                    @if (prof.cref) {
                      <span class="rounded-full bg-vpv-100 px-2.5 py-0.5 text-[11px] font-bold text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
                        {{ prof.cref }}
                      </span>
                    }
                  </div>
                  <p class="mt-1 text-xs text-slate-600 dark:text-zinc-400">{{ prof.email }}</p>
                  @if (prof.especialidade) {
                    <p class="mt-0.5 text-xs text-slate-500 dark:text-zinc-500">{{ prof.especialidade }}</p>
                  }
                </article>
              }
            </div>
          </div>

          <!-- Alunos -->
          <div class="w-full min-w-0 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:flex-[7]">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-zinc-800">
              <div>
                <span class="text-xs font-bold uppercase tracking-wider text-vpv-600 dark:text-vpv-400">
                  Turmas VPV
                </span>
                <h2 class="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                  Alunos Cadastrados ({{ alunos().length }})
                </h2>
              </div>
              <span class="text-xs text-slate-500 dark:text-zinc-400">
                Clique para abrir perfil e gráficos de frequência
              </span>
            </div>

            <div class="mt-4 flex flex-wrap gap-3">
              @for (aluno of alunos(); track aluno.id) {
                <a
                  [routerLink]="['/alunos', aluno.id]"
                  class="group flex min-w-[230px] flex-1 basis-[calc(50%-0.375rem)] flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-vpv-400 hover:bg-vpv-50/40 dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-vpv-700"
                >
                  <div>
                    <div class="flex items-center justify-between gap-2">
                      <h3 class="truncate text-sm font-extrabold text-slate-900 group-hover:text-vpv-700 dark:text-white dark:group-hover:text-vpv-400">
                        {{ aluno.nome }}
                      </h3>
                      @if (aluno.categoria) {
                        <span class="shrink-0 rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">
                          {{ aluno.categoria }}
                        </span>
                      }
                    </div>
                    <p class="mt-1 text-xs text-slate-600 dark:text-zinc-400">
                      {{ aluno.divisaoTurma || 'Sem divisão' }}
                      @if (aluno.generoTurma) {
                        <span> · {{ aluno.generoTurma }}</span>
                      }
                    </p>
                  </div>

                  <span class="mt-3 inline-flex items-center gap-1 text-xs font-bold text-vpv-600 dark:text-vpv-400">
                    Ver perfil e dashboard →
                  </span>
                </a>
              }
            </div>
          </div>
        </section>

      @if (modalNoticiaAberto()) {
        <app-noticia-form-modal
          [categoriaInicial]="categoriaNoticiaInicial()"
          [saving]="salvandoNoticia()"
          [errorMessage]="erroNoticia()"
          (salvar)="salvarNoticia($event)"
          (fechar)="modalNoticiaAberto.set(false)"
        />
      }
    </app-shell>
  `,
})
export class DashboardPageComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly preCadastroService = inject(PreCadastroService);
  private readonly noticiasService = inject(NoticiasService);
  private readonly professorService = inject(ProfessorService);
  private readonly alunoPerfilService = inject(AlunoPerfilService);

  protected readonly user = this.authService.currentUser;
  protected readonly fichasPendentes = signal<FichaCadastroResponse[]>([]);
  protected readonly professores = signal<ProfessorResumo[]>([]);
  protected readonly alunos = signal<AlunoPerfil[]>([]);
  protected readonly carregandoFichas = signal<boolean>(false);
  protected readonly gerandoCodigo = signal<boolean>(false);
  protected readonly ultimoCodigoGerado = signal<CodigoCadastroResponse | null>(null);
  protected readonly feedbackSucesso = signal<string>('');
  protected readonly feedbackErro = signal<string>('');

  protected readonly modalNoticiaAberto = signal<boolean>(false);
  protected readonly categoriaNoticiaInicial = signal<string>('Comunicados');
  protected readonly salvandoNoticia = signal<boolean>(false);
  protected readonly erroNoticia = signal<string>('');

  ngOnInit(): void {
    this.carregarFichasPendentes();
    this.professorService.listarTodos().subscribe((lista) => this.professores.set(lista));
    this.alunoPerfilService.listarTodos().subscribe((lista) => this.alunos.set(lista));
  }

  protected carregarFichasPendentes(): void {
    this.carregandoFichas.set(true);
    this.preCadastroService
      .listarFichasPendentes()
      .pipe(finalize(() => this.carregandoFichas.set(false)))
      .subscribe({
        next: (lista) => this.fichasPendentes.set(lista),
        error: () => {
          this.fichasPendentes.set([]);
        },
      });
  }

  protected gerarNovoCodigo(): void {
    this.feedbackErro.set('');
    this.feedbackSucesso.set('');
    this.gerandoCodigo.set(true);

    this.preCadastroService
      .gerarCodigo()
      .pipe(finalize(() => this.gerandoCodigo.set(false)))
      .subscribe({
        next: (codigo) => {
          this.ultimoCodigoGerado.set(codigo);
          this.feedbackSucesso.set(`Código ${codigo.codigo} gerado com validade de 2 dias.`);
        },
        error: (err: HttpErrorResponse) => {
          this.feedbackErro.set(err.error?.message || 'Não foi possível gerar o código.');
        },
      });
  }

  protected aprovarFicha(ficha: FichaCadastroResponse): void {
    this.feedbackErro.set('');
    this.preCadastroService.aprovarFicha(ficha.id).subscribe({
      next: () => {
        this.fichasPendentes.update((atual) => atual.filter((item) => item.id !== ficha.id));
        this.feedbackSucesso.set(`Ficha de ${ficha.nome} aceita! Cadastro oficial do aluno criado.`);
      },
      error: (err: HttpErrorResponse) => {
        this.feedbackErro.set(err.error?.message || 'Erro ao aprovar ficha.');
      },
    });
  }

  protected rejeitarFicha(ficha: FichaCadastroResponse): void {
    const motivo = prompt(`Informe o motivo da rejeição da ficha de ${ficha.nome}:`);
    if (!motivo || !motivo.trim()) {
      return;
    }

    this.feedbackErro.set('');
    this.preCadastroService.rejeitarFicha(ficha.id, motivo.trim()).subscribe({
      next: () => {
        this.fichasPendentes.update((atual) => atual.filter((item) => item.id !== ficha.id));
        this.feedbackSucesso.set(`Ficha de ${ficha.nome} rejeitada.`);
      },
      error: (err: HttpErrorResponse) => {
        this.feedbackErro.set(err.error?.message || 'Erro ao rejeitar ficha.');
      },
    });
  }

  protected abrirModalNoticia(categoriaPadrao: string): void {
    this.categoriaNoticiaInicial.set(categoriaPadrao);
    this.erroNoticia.set('');
    this.modalNoticiaAberto.set(true);
  }

  protected salvarNoticia(payload: NoticiaRequest): void {
    this.salvandoNoticia.set(true);
    this.erroNoticia.set('');

    this.noticiasService
      .publicar(payload)
      .pipe(finalize(() => this.salvandoNoticia.set(false)))
      .subscribe({
        next: () => {
          this.modalNoticiaAberto.set(false);
          this.feedbackSucesso.set('Publicação lançada com sucesso no portal VPV!');
        },
        error: (err: HttpErrorResponse) => {
          this.erroNoticia.set(err.error?.message || 'Erro ao publicar notícia.');
        },
      });
  }
}
