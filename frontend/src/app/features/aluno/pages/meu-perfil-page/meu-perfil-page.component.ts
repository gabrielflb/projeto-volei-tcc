import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { AppShellComponent } from '../../../../shared/components/app-shell/app-shell.component';
import { UiAlertComponent } from '../../../../shared/components/ui-alert/ui-alert.component';
import { AlunoFrequenciaDashboardComponent } from '../../../frequencia/components/aluno-frequencia-dashboard/aluno-frequencia-dashboard.component';
import { FrequenciaRegistro, ResumoFrequenciaAluno } from '../../../frequencia/models/frequencia.models';
import { FrequenciaService } from '../../../frequencia/services/frequencia.service';
import { AlunoPerfilEditFormComponent } from '../../components/aluno-perfil-edit-form/aluno-perfil-edit-form.component';
import { AlunoPerfilInfoCardComponent } from '../../components/aluno-perfil-info-card/aluno-perfil-info-card.component';
import { AlunoPerfil, AtualizarMeuPerfilRequest } from '../../models/aluno.models';
import { AlunoPerfilService } from '../../services/aluno-perfil.service';

@Component({
  selector: 'app-meu-perfil-page',
  standalone: true,
  imports: [
    DecimalPipe,
    AppShellComponent,
    AlunoFrequenciaDashboardComponent,
    AlunoPerfilInfoCardComponent,
    AlunoPerfilEditFormComponent,
    UiAlertComponent,
  ],
  template: `
    <app-shell
      pageTitle="Meu Perfil"
      pageSubtitle="Acompanhe sua frequência, campeonatos jogados e atualize sua foto e contato"
    >
        <!-- Student Profile Hero Banner -->
        <section class="rounded-3xl bg-gradient-to-r from-vpv-700 via-vpv-800 to-zinc-950 p-6 text-white shadow-lg sm:p-8">
          <div class="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div class="flex items-center gap-4">
              <div class="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white/25 bg-white/10 text-white shadow-md sm:h-20 sm:w-20">
                @if (fotoObjectUrl()) {
                  <img [src]="fotoObjectUrl()!" alt="Foto do aluno" class="h-full w-full object-cover" />
                } @else {
                  <svg class="h-9 w-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 20.118a7.5 7.5 0 0115 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.5-1.632z" />
                  </svg>
                }
              </div>

              <div class="min-w-0 space-y-1">
                <span class="inline-flex rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-vpv-100">
                  Perfil do Aluno · VPV
                </span>
                <h1 class="truncate text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {{ perfil()?.nome || 'Meu Perfil' }}
                </h1>
                @if (perfil()) {
                  <p class="text-xs text-vpv-100/85 sm:text-sm">
                    {{ perfil()!.divisaoTurma || 'Sem divisão' }}
                    @if (perfil()!.generoTurma) {
                      <span> · {{ perfil()!.generoTurma }}</span>
                    }
                    @if (perfil()!.categoria) {
                      <span> · {{ perfil()!.categoria }}</span>
                    }
                  </p>
                }
              </div>
            </div>

            @if (resumoFrequencia()) {
              <div class="flex shrink-0 items-center gap-3 rounded-2xl border border-white/15 bg-black/25 px-5 py-3 backdrop-blur-xs">
                <div>
                  <p class="text-[11px] font-semibold uppercase tracking-wider text-vpv-200">
                    Frequência ({{ periodoDias() }}d)
                  </p>
                  <p class="text-2xl font-extrabold text-white">
                    {{ resumoFrequencia()!.percentualPresenca | number: '1.0-1' }}%
                  </p>
                </div>
              </div>
            }
          </div>
        </section>

        @if (carregando()) {
          <div class="flex flex-col gap-6 lg:flex-row">
            <div class="h-96 w-full animate-pulse rounded-3xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 lg:flex-[7]"></div>
            <div class="h-96 w-full animate-pulse rounded-3xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 lg:flex-[5]"></div>
          </div>
        } @else if (erroCarregamento()) {
          <app-ui-alert variant="error" title="Erro ao carregar perfil" [message]="erroCarregamento()" />
        } @else if (perfil()) {
          <!-- Student Attendance Dashboard & Charts -->
          <app-aluno-frequencia-dashboard
            [resumo]="resumoFrequencia()"
            [historico]="historicoFrequencia()"
            [periodoDias]="periodoDias()"
            [carregando]="carregandoFrequencia()"
            (alterarPeriodo)="trocarPeriodoFrequencia($event)"
          />

          <!-- Profile Info + Self-Service Contact/Photo Edit -->
          <div class="flex flex-col items-start gap-6 lg:flex-row">
            <div class="w-full min-w-0 lg:flex-[7]">
              <app-aluno-perfil-info-card [perfil]="perfil()!" />
            </div>

            <div class="w-full min-w-0 lg:flex-[5]">
              <app-aluno-perfil-edit-form
                [perfil]="perfil()!"
                [fotoUrl]="fotoObjectUrl()"
                [salvandoDados]="salvandoDados()"
                [enviandoFoto]="enviandoFoto()"
                [sucessoMensagem]="sucessoMensagem()"
                [erroMensagem]="erroEdicao()"
                (salvarContato)="atualizarContato($event)"
                (alterarFoto)="atualizarFoto($event)"
                (limparMensagens)="limparMensagens()"
              />
            </div>
          </div>
        }
    </app-shell>
  `,
})
export class MeuPerfilPageComponent implements OnInit, OnDestroy {
  private readonly alunoPerfilService = inject(AlunoPerfilService);
  private readonly frequenciaService = inject(FrequenciaService);

  protected readonly perfil = signal<AlunoPerfil | null>(null);
  protected readonly fotoObjectUrl = signal<string | null>(null);
  protected readonly carregando = signal<boolean>(true);
  protected readonly erroCarregamento = signal<string>('');
  protected readonly salvandoDados = signal<boolean>(false);
  protected readonly enviandoFoto = signal<boolean>(false);
  protected readonly sucessoMensagem = signal<string>('');
  protected readonly erroEdicao = signal<string>('');

  protected readonly periodoDias = signal<number>(90);
  protected readonly carregandoFrequencia = signal<boolean>(false);
  protected readonly resumoFrequencia = signal<ResumoFrequenciaAluno | null>(null);
  protected readonly historicoFrequencia = signal<FrequenciaRegistro[]>([]);

  ngOnInit(): void {
    this.carregarPerfil();
    this.carregarFrequencia(this.periodoDias());
  }

  ngOnDestroy(): void {
    this.revogarFotoUrl();
  }

  protected limparMensagens(): void {
    this.sucessoMensagem.set('');
    this.erroEdicao.set('');
  }

  protected trocarPeriodoFrequencia(dias: number): void {
    this.periodoDias.set(dias);
    this.carregarFrequencia(dias);
  }

  protected atualizarContato(payload: AtualizarMeuPerfilRequest): void {
    this.limparMensagens();
    this.salvandoDados.set(true);

    this.alunoPerfilService
      .atualizarMeuPerfil(payload)
      .pipe(finalize(() => this.salvandoDados.set(false)))
      .subscribe({
        next: (atualizado) => {
          this.perfil.set(atualizado);
          this.sucessoMensagem.set('Endereço, e-mail e telefone atualizados com sucesso!');
        },
        error: (err: HttpErrorResponse) => {
          this.erroEdicao.set(
            err.error?.message || 'Não foi possível atualizar seus dados de contato.',
          );
        },
      });
  }

  protected atualizarFoto(arquivo: File): void {
    this.limparMensagens();
    this.enviandoFoto.set(true);

    this.alunoPerfilService
      .atualizarMinhaFoto(arquivo)
      .pipe(finalize(() => this.enviandoFoto.set(false)))
      .subscribe({
        next: (atualizado) => {
          this.perfil.set(atualizado);
          this.carregarFotoStream();
          this.sucessoMensagem.set('Foto de perfil atualizada com sucesso!');
        },
        error: (err: HttpErrorResponse) => {
          this.erroEdicao.set(
            err.error?.message || 'Não foi possível atualizar a foto. Envie JPG, PNG ou WEBP até 5 MB.',
          );
        },
      });
  }

  private carregarPerfil(): void {
    this.carregando.set(true);
    this.erroCarregamento.set('');

    this.alunoPerfilService
      .buscarMeuPerfil()
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (dados) => {
          this.perfil.set(dados);
          if (dados.possuiFoto) {
            this.carregarFotoStream();
          }
        },
        error: (err: HttpErrorResponse) => {
          this.erroCarregamento.set(
            err.error?.message || 'Não foi possível carregar seu perfil de aluno.',
          );
        },
      });
  }

  private carregarFrequencia(dias: number): void {
    this.carregandoFrequencia.set(true);

    this.frequenciaService
      .carregarMinhaFrequencia(dias)
      .pipe(finalize(() => this.carregandoFrequencia.set(false)))
      .subscribe({
        next: ({ resumo, historico }) => {
          this.resumoFrequencia.set(resumo);
          this.historicoFrequencia.set(historico);
        },
        error: () => {
          this.resumoFrequencia.set(null);
          this.historicoFrequencia.set([]);
        },
      });
  }

  private carregarFotoStream(): void {
    this.alunoPerfilService.buscarMinhaFoto().subscribe({
      next: (blob) => {
        this.revogarFotoUrl();
        this.fotoObjectUrl.set(URL.createObjectURL(blob));
      },
      error: () => {
        this.revogarFotoUrl();
      },
    });
  }

  private revogarFotoUrl(): void {
    const atual = this.fotoObjectUrl();
    if (atual) {
      URL.revokeObjectURL(atual);
      this.fotoObjectUrl.set(null);
    }
  }
}
