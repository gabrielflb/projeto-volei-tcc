import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { AppShellComponent } from '../../../../shared/components/app-shell/app-shell.component';
import { FormFieldComponent } from '../../../../shared/components/form-field/form-field.component';
import { UiAlertComponent } from '../../../../shared/components/ui-alert/ui-alert.component';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';
import { AuthService } from '../../../auth/services/auth.service';
import { AlunoPerfil } from '../../../aluno/models/aluno.models';
import { AlunoPerfilService } from '../../../aluno/services/aluno-perfil.service';
import { DivisaoTurma } from '../../../precadastro/models/precadastro.models';
import { LancarResultadoCampeonatoModalComponent } from '../../components/lancar-resultado-modal/lancar-resultado-modal.component';
import {
  Campeonato,
  GeneroCampeonato,
  LancarResultadoCampeonatoRequest,
} from '../../models/campeonato.models';
import { CampeonatoService } from '../../services/campeonato.service';

@Component({
  selector: 'app-campeonatos-page',
  standalone: true,
  imports: [
    DatePipe,
    ReactiveFormsModule,
    AppShellComponent,
    FormFieldComponent,
    UiButtonComponent,
    UiAlertComponent,
    LancarResultadoCampeonatoModalComponent,
  ],
  template: `
    <app-shell
      pageTitle="Campeonatos"
      pageSubtitle="Filtre por idade, divisão de turma e gênero · Professores podem cadastrar novos campeonatos"
    >
      @if (isProfessor()) {
        <div shell-actions>
          <app-ui-button variant="primary" size="sm" (click)="mostrarFormulario.set(!mostrarFormulario())">
            {{ mostrarFormulario() ? 'Fechar formulário' : '+ Novo Campeonato' }}
          </app-ui-button>
        </div>
      }

      @if (sucesso()) {
        <app-ui-alert variant="success" [message]="sucesso()" [dismissible]="true" (dismissed)="sucesso.set('')" />
      }

      @if (erro()) {
        <app-ui-alert variant="error" [message]="erro()" [dismissible]="true" (dismissed)="erro.set('')" />
      }

      <!-- Master Only: Create Championship Form -->
      @if (isProfessor() && mostrarFormulario()) {
        <section class="rounded-3xl border-2 border-vpv-200 bg-white p-6 shadow-sm dark:border-vpv-900/70 dark:bg-zinc-900 sm:p-8">
          <h2 class="text-lg font-extrabold text-slate-900 dark:text-white">
            Cadastrar Novo Campeonato
          </h2>
          <p class="mt-1 text-xs text-slate-500 dark:text-zinc-400">
            Ao cadastrar, uma notificação por E-mail e WhatsApp é disparada aos participantes elegíveis com a data e o local.
          </p>

          <form [formGroup]="form" (ngSubmit)="cadastrar()" class="mt-5 flex flex-wrap gap-4" novalidate>
            <div class="w-full">
              <app-form-field
                id="camp-nome"
                label="Nome do campeonato"
                placeholder="Ex: Copa VPV Sub-15"
                [required]="true"
                formControlName="nome"
              />
            </div>

            <div class="min-w-[220px] flex-1 basis-[calc(50%-0.5rem)]">
              <app-form-field
                id="camp-local"
                label="Local"
                placeholder="Ginásio / Quadra"
                formControlName="local"
              />
            </div>

            <div class="min-w-[180px] flex-1 basis-[calc(25%-0.5rem)]">
              <app-form-field
                id="camp-inicio"
                label="Data de início"
                type="date"
                [required]="true"
                formControlName="dataInicio"
              />
            </div>

            <div class="min-w-[180px] flex-1 basis-[calc(25%-0.5rem)]">
              <app-form-field
                id="camp-fim"
                label="Data de término"
                type="date"
                formControlName="dataFim"
              />
            </div>

            <div class="flex min-w-[140px] flex-1 flex-col gap-1.5">
              <label for="camp-idade-min" class="text-sm font-semibold text-slate-700 dark:text-zinc-200">Idade mín.</label>
              <input
                id="camp-idade-min"
                type="number"
                min="0"
                formControlName="idadeMinima"
                placeholder="Ex: 12"
                class="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div class="flex min-w-[140px] flex-1 flex-col gap-1.5">
              <label for="camp-idade-max" class="text-sm font-semibold text-slate-700 dark:text-zinc-200">Idade máx.</label>
              <input
                id="camp-idade-max"
                type="number"
                min="0"
                formControlName="idadeMaxima"
                placeholder="Ex: 17"
                class="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            <div class="flex min-w-[180px] flex-1 flex-col gap-1.5">
              <label for="camp-divisao" class="text-sm font-semibold text-slate-700 dark:text-zinc-200">Divisão</label>
              <select
                id="camp-divisao"
                formControlName="divisaoTurma"
                class="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              >
                <option value="">Todas as divisões</option>
                <option value="INICIANTES">Iniciantes</option>
                <option value="INTERMEDIARIOS">Intermediários</option>
                <option value="AVANCADOS">Avançados</option>
              </select>
            </div>

            <div class="flex min-w-[180px] flex-1 flex-col gap-1.5">
              <label for="camp-genero" class="text-sm font-semibold text-slate-700 dark:text-zinc-200">Turma</label>
              <select
                id="camp-genero"
                formControlName="generoTurma"
                class="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
              >
                <option value="MISTO">Misto</option>
                <option value="FEMININO">Feminino</option>
                <option value="MASCULINO">Masculino</option>
              </select>
            </div>

            <div class="flex w-full flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-zinc-800">
              <label class="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-600 dark:text-zinc-300">
                <input type="checkbox" formControlName="notificarParticipantes" class="h-4 w-4 rounded accent-vpv-600" />
                <span>Enviar aviso automático por E-mail e WhatsApp aos participantes</span>
              </label>

              <app-ui-button type="submit" variant="primary" size="md" [loading]="salvando()" loadingText="Salvando...">
                Cadastrar Campeonato
              </app-ui-button>
            </div>
          </form>
        </section>
      }

      <!-- Filters Bar -->
      <section class="flex flex-wrap items-end gap-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div class="min-w-[130px] flex-1 sm:max-w-[160px]">
          <label for="f-idade" class="mb-1.5 block text-xs font-bold text-slate-600 dark:text-zinc-300">
            Idade do atleta
          </label>
          <input
            id="f-idade"
            type="number"
            min="0"
            [value]="idadeFiltro() ?? ''"
            (input)="onIdadeChange($event)"
            placeholder="Ex: 15"
            class="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>

        <div class="min-w-[170px] flex-1 sm:max-w-[210px]">
          <label for="f-divisao" class="mb-1.5 block text-xs font-bold text-slate-600 dark:text-zinc-300">
            Divisão de Turma
          </label>
          <select
            id="f-divisao"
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
          <label for="f-genero" class="mb-1.5 block text-xs font-bold text-slate-600 dark:text-zinc-300">
            Turma (Gênero)
          </label>
          <select
            id="f-genero"
            [value]="generoFiltro()"
            (change)="onGeneroChange($event)"
            class="block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          >
            <option value="">Todas</option>
            <option value="FEMININO">Feminino</option>
            <option value="MASCULINO">Masculino</option>
            <option value="MISTO">Misto</option>
          </select>
        </div>

        <app-ui-button variant="outline" size="md" (click)="carregar()">
          Aplicar filtros
        </app-ui-button>
      </section>

      <!-- Championships Flex Cards -->
      @if (campeonatos().length === 0) {
        <div class="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <p class="text-base font-bold text-slate-800 dark:text-zinc-200">
            Nenhum campeonato encontrado para esses filtros.
          </p>
        </div>
      } @else {
        <section class="flex flex-wrap items-stretch gap-5">
          @for (camp of campeonatos(); track camp.id) {
            <article class="flex min-w-[280px] flex-1 basis-full flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-vpv-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-vpv-600 md:basis-[calc(50%-0.625rem)] md:max-w-[calc(50%-0.625rem)]">
              <div>
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex flex-wrap gap-1.5">
                    @if (camp.divisaoTurma) {
                      <span class="rounded-full bg-vpv-100 px-2.5 py-0.5 text-[11px] font-bold text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
                        {{ camp.divisaoTurma }}
                      </span>
                    }
                    @if (camp.generoTurma) {
                      <span class="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">
                        {{ camp.generoTurma }}
                      </span>
                    }
                  </div>
                  <span class="text-xs font-semibold text-slate-500 dark:text-zinc-400">
                    {{ camp.dataInicio | date: 'dd/MM/yyyy' }}
                    @if (camp.dataFim && camp.dataFim !== camp.dataInicio) {
                      <span> – {{ camp.dataFim | date: 'dd/MM/yyyy' }}</span>
                    }
                  </span>
                </div>

                <h3 class="mt-3 text-lg font-extrabold text-slate-900 dark:text-white">
                  {{ camp.nome }}
                </h3>

                @if (camp.descricao) {
                  <p class="mt-1.5 text-sm text-slate-600 dark:text-zinc-400">{{ camp.descricao }}</p>
                }

                <div class="mt-4 space-y-1 text-xs text-slate-600 dark:text-zinc-400">
                  <p><strong class="text-slate-800 dark:text-zinc-200">Local:</strong> {{ camp.local || 'A definir' }}</p>
                  <p>
                    <strong class="text-slate-800 dark:text-zinc-200">Faixa etária:</strong>
                    {{ camp.idadeMinima !== null ? camp.idadeMinima + ' anos' : 'Livre' }}
                    até
                    {{ camp.idadeMaxima !== null ? camp.idadeMaxima + ' anos' : 'Livre' }}
                  </p>
                  <p><strong class="text-slate-800 dark:text-zinc-200">Responsável:</strong> {{ camp.professorResponsavelNome }}</p>
                </div>

                @if (camp.resultadoEquipe) {
                  <div
                    class="mt-4 rounded-2xl border p-3.5"
                    [class]="
                      camp.colocacaoEquipe === 1
                        ? 'border-amber-300 bg-amber-50/80 dark:border-amber-700/70 dark:bg-amber-950/30'
                        : camp.colocacaoEquipe === 2
                          ? 'border-slate-300 bg-slate-100/80 dark:border-zinc-700 dark:bg-zinc-800/70'
                          : camp.colocacaoEquipe === 3
                            ? 'border-orange-300 bg-orange-50/80 dark:border-orange-800/70 dark:bg-orange-950/30'
                            : 'border-vpv-200 bg-vpv-50/70 dark:border-vpv-900/70 dark:bg-vpv-950/30'
                    "
                  >
                    <p class="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-zinc-300">
                      Resultado Oficial da Equipe
                    </p>
                    <p class="mt-1 text-sm font-black text-slate-900 dark:text-white">
                      {{ badgeMedalha(camp.colocacaoEquipe) }} {{ camp.resultadoEquipe }}
                    </p>
                    @if (camp.observacaoResultado) {
                      <p class="mt-1 text-xs text-slate-600 dark:text-zinc-300">
                        {{ camp.observacaoResultado }}
                      </p>
                    }
                  </div>
                }
              </div>

              <div class="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-xs dark:border-zinc-800">
                <span class="font-bold text-vpv-600 dark:text-vpv-400">
                  {{ camp.totalParticipantes }} inscrito(s)
                </span>

                <div class="flex items-center gap-2">
                  @if (isProfessor()) {
                    <button
                      type="button"
                      (click)="abrirModalResultado(camp)"
                      class="cursor-pointer rounded-xl px-3 py-1.5 text-xs font-extrabold transition"
                      [class]="
                        camp.ativo
                          ? 'bg-vpv-600 text-white shadow-xs hover:bg-vpv-700'
                          : 'border border-slate-200 bg-white text-slate-700 hover:border-vpv-400 hover:text-vpv-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200'
                      "
                    >
                      {{ camp.resultadoEquipe ? 'Editar resultado' : 'Lançar resultado' }}
                    </button>
                  }
                  <span
                    class="rounded-full px-2.5 py-0.5 font-semibold"
                    [class]="
                      camp.ativo
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-300'
                    "
                  >
                    {{ camp.ativo ? 'Aberto' : 'Encerrado' }}
                  </span>
                </div>
              </div>
            </article>
          }
        </section>
      }

      @if (campeonatoParaResultado()) {
        <app-lancar-resultado-modal
          [campeonato]="campeonatoParaResultado()!"
          [alunos]="todosAlunos()"
          [salvando]="salvandoResultado()"
          (fechar)="campeonatoParaResultado.set(null)"
          (salvar)="salvarResultadoCampeonato($event)"
        />
      }
    </app-shell>
  `,
})
export class CampeonatosPageComponent implements OnInit {
  private readonly campeonatoService = inject(CampeonatoService);
  private readonly alunoPerfilService = inject(AlunoPerfilService);
  private readonly authService = inject(AuthService);

  protected readonly isProfessor = this.authService.isProfessor;
  protected readonly campeonatos = signal<Campeonato[]>([]);
  protected readonly todosAlunos = signal<AlunoPerfil[]>([]);
  protected readonly mostrarFormulario = signal<boolean>(false);
  protected readonly salvando = signal<boolean>(false);
  protected readonly salvandoResultado = signal<boolean>(false);
  protected readonly campeonatoParaResultado = signal<Campeonato | null>(null);
  protected readonly sucesso = signal<string>('');
  protected readonly erro = signal<string>('');

  protected readonly idadeFiltro = signal<number | null>(null);
  protected readonly divisaoFiltro = signal<DivisaoTurma | ''>('');
  protected readonly generoFiltro = signal<GeneroCampeonato | ''>('');

  protected readonly form = new FormGroup({
    nome: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    local: new FormControl<string>('', { nonNullable: true }),
    dataInicio: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    dataFim: new FormControl<string>('', { nonNullable: true }),
    idadeMinima: new FormControl<number | null>(null),
    idadeMaxima: new FormControl<number | null>(null),
    divisaoTurma: new FormControl<DivisaoTurma | ''>('', { nonNullable: true }),
    generoTurma: new FormControl<GeneroCampeonato>('MISTO', { nonNullable: true }),
    notificarParticipantes: new FormControl<boolean>(true, { nonNullable: true }),
  });

  ngOnInit(): void {
    this.carregar();
    if (this.isProfessor()) {
      this.alunoPerfilService.listarTodos().subscribe((lista) => this.todosAlunos.set(lista));
    }
  }

  protected abrirModalResultado(camp: Campeonato): void {
    this.erro.set('');
    this.campeonatoParaResultado.set(camp);
  }

  protected salvarResultadoCampeonato(payload: LancarResultadoCampeonatoRequest): void {
    const camp = this.campeonatoParaResultado();
    if (!camp) return;

    this.salvandoResultado.set(true);
    this.erro.set('');
    this.sucesso.set('');

    this.campeonatoService
      .lancarResultado(camp.id, payload)
      .pipe(finalize(() => this.salvandoResultado.set(false)))
      .subscribe({
        next: (atualizado) => {
          this.campeonatos.update((lista) =>
            lista.map((item) => (item.id === atualizado.id ? atualizado : item)),
          );
          this.campeonatoParaResultado.set(null);
          this.sucesso.set(
            `Resultado "${atualizado.resultadoEquipe}" lançado em "${atualizado.nome}" e vinculado como conquista no perfil dos atletas participantes!`,
          );
        },
        error: (err: HttpErrorResponse) => {
          this.erro.set(err.error?.message || 'Não foi possível lançar o resultado do campeonato.');
        },
      });
  }

  protected badgeMedalha(colocacao?: number | null): string {
    if (colocacao === 1) return '🥇';
    if (colocacao === 2) return '🥈';
    if (colocacao === 3) return '🥉';
    return '🏆';
  }

  protected carregar(): void {
    this.campeonatoService
      .listar({
        idade: this.idadeFiltro(),
        divisaoTurma: this.divisaoFiltro(),
        generoTurma: this.generoFiltro(),
      })
      .subscribe((lista) => this.campeonatos.set(lista));
  }

  protected onIdadeChange(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.idadeFiltro.set(val ? Number(val) : null);
  }

  protected onDivisaoChange(event: Event): void {
    this.divisaoFiltro.set((event.target as HTMLSelectElement).value as DivisaoTurma | '');
  }

  protected onGeneroChange(event: Event): void {
    this.generoFiltro.set((event.target as HTMLSelectElement).value as GeneroCampeonato | '');
  }

  protected cadastrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.erro.set('Informe ao menos o nome e a data de início do campeonato.');
      return;
    }

    this.erro.set('');
    this.sucesso.set('');
    this.salvando.set(true);

    const raw = this.form.getRawValue();
    this.campeonatoService
      .cadastrar({
        nome: raw.nome.trim(),
        local: raw.local.trim() || null,
        dataInicio: raw.dataInicio,
        dataFim: raw.dataFim || null,
        idadeMinima: raw.idadeMinima,
        idadeMaxima: raw.idadeMaxima,
        divisaoTurma: raw.divisaoTurma || null,
        generoTurma: raw.generoTurma,
        notificarParticipantes: raw.notificarParticipantes,
      })
      .pipe(finalize(() => this.salvando.set(false)))
      .subscribe({
        next: (criado) => {
          this.campeonatos.update((atual) => [criado, ...atual]);
          this.mostrarFormulario.set(false);
          this.form.reset({ generoTurma: 'MISTO', notificarParticipantes: true });
          const notif = criado.resumoNotificacao;
          this.sucesso.set(
            notif
              ? `Campeonato "${criado.nome}" cadastrado! Notificações: ${notif.emailsEnviados} e-mail(s) e ${notif.whatsappEnviados} WhatsApp(s).`
              : `Campeonato "${criado.nome}" cadastrado com sucesso!`,
          );
        },
        error: (err: HttpErrorResponse) => {
          this.erro.set(err.error?.message || 'Não foi possível cadastrar o campeonato.');
        },
      });
  }
}
