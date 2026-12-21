import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { BrandLogoComponent } from '../../../../shared/components/brand-logo/brand-logo.component';
import { FormFieldComponent } from '../../../../shared/components/form-field/form-field.component';
import { ThemeToggleComponent } from '../../../../shared/components/theme-toggle/theme-toggle.component';
import { UiAlertComponent } from '../../../../shared/components/ui-alert/ui-alert.component';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';
import { DivisaoTurma, GeneroTurma, ValidacaoCodigoResponse } from '../../models/precadastro.models';
import { PreCadastroService } from '../../services/precadastro.service';

@Component({
  selector: 'app-cadastro-page',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    ReactiveFormsModule,
    BrandLogoComponent,
    ThemeToggleComponent,
    FormFieldComponent,
    UiButtonComponent,
    UiAlertComponent,
  ],
  template: `
    <div class="min-h-screen bg-gradient-to-b from-vpv-50 via-white to-slate-50 transition-colors dark:from-vpv-950/50 dark:via-zinc-950 dark:to-zinc-950">
      <!-- Red Accent Top Header -->
      <header class="border-b border-vpv-200/80 bg-vpv-700 text-white shadow-sm dark:border-vpv-900 dark:bg-vpv-900">
        <div class="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <a routerLink="/">
            <app-brand-logo variant="light" size="sm" />
          </a>

          <div class="flex items-center gap-3">
            <a
              routerLink="/"
              class="hidden rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20 sm:inline-flex"
            >
              Voltar ao site
            </a>
            <app-theme-toggle [showLabel]="false" />
          </div>
        </div>
      </header>

      <main class="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-12">
        <!-- Hero Banner in Red -->
        <div class="mb-8 rounded-3xl bg-gradient-to-r from-vpv-600 via-vpv-700 to-vpv-900 p-6 text-white shadow-xl shadow-vpv-600/20 sm:p-8">
          <span class="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold tracking-wider uppercase text-vpv-100">
            Ficha de Pré-Cadastro · VPV
          </span>
          <h1 class="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Cadastro de Aluno — Vôlei para Vencer
          </h1>
          <p class="mt-2 max-w-2xl text-sm leading-relaxed text-vpv-100/90">
            Informe o código fornecido pelo seu professor (válido por 2 dias), preencha sua ficha e envie uma foto. Após o envio, o professor confirmará seu cadastro no projeto.
          </p>
        </div>

        @if (fichaEnviada()) {
          <div class="rounded-3xl border-2 border-vpv-200 bg-white p-8 text-center shadow-lg dark:border-vpv-900 dark:bg-zinc-900">
            <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-vpv-600 text-white shadow-md">
              <svg class="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            </div>
            <h2 class="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">
              Ficha enviada com sucesso!
            </h2>
            <p class="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-zinc-400">
              Seus dados foram registrados como <strong class="text-vpv-600 dark:text-vpv-400">pendentes de aprovação</strong>. Assim que o professor do VPV confirmar sua ficha, seu cadastro estará ativo.
            </p>
            <div class="mt-6 flex justify-center">
              <a routerLink="/">
                <app-ui-button variant="primary" size="md">Voltar à página principal VPV</app-ui-button>
              </a>
            </div>
          </div>
        } @else {
          <div class="space-y-6">
            @if (erroGeral()) {
              <app-ui-alert
                variant="error"
                title="Atenção"
                [message]="erroGeral()"
                [dismissible]="true"
                (dismissed)="erroGeral.set('')"
              />
            }

            <!-- Step 1: Invite Code Card (Red Priority) -->
            <section class="rounded-3xl border-2 border-vpv-200 bg-white p-6 shadow-md shadow-vpv-100/50 dark:border-vpv-900/70 dark:bg-zinc-900 dark:shadow-none sm:p-8">
              <div class="flex items-center gap-3">
                <span class="flex h-8 w-8 items-center justify-center rounded-xl bg-vpv-600 text-sm font-extrabold text-white">
                  1
                </span>
                <div>
                  <h2 class="text-lg font-extrabold text-slate-900 dark:text-white">
                    Validar código do professor
                  </h2>
                  <p class="text-xs text-slate-500 dark:text-zinc-400">
                    Digite o código no formato XXXX-XXXX (validade de 2 dias)
                  </p>
                </div>
              </div>

              <div class="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
                <div class="flex-1">
                  <app-form-field
                    id="codigo-convite"
                    label="Código de cadastro"
                    icon="key"
                    placeholder="Ex: K7M9-P4Q2"
                    [required]="true"
                    [formControl]="codigoControl"
                  />
                </div>
                <app-ui-button
                  variant="primary"
                  size="lg"
                  [loading]="validandoCodigo()"
                  loadingText="Validando..."
                  (click)="validarCodigo()"
                >
                  Validar código
                </app-ui-button>
              </div>

              @if (validacao()) {
                <div class="mt-4">
                  <app-ui-alert
                    [variant]="validacao()!.valido ? 'success' : 'error'"
                    [message]="validacao()!.mensagem"
                  />
                  @if (validacao()!.valido && validacao()!.expiraEm) {
                    <p class="mt-2 text-xs text-slate-500 dark:text-zinc-400">
                      Professor emissor: <strong class="text-slate-700 dark:text-zinc-200">{{ validacao()!.professorNome }}</strong> ·
                      Expira em {{ validacao()!.expiraEm | date: 'dd/MM/yyyy HH:mm' }}
                    </p>
                  }
                </div>
              }
            </section>

            <!-- Step 2: Student Registration Form (Red Priority) -->
            <section class="rounded-3xl border-2 border-vpv-200 bg-white p-6 shadow-md shadow-vpv-100/50 dark:border-vpv-900/70 dark:bg-zinc-900 dark:shadow-none sm:p-8">
              <div class="flex items-center gap-3 border-b border-vpv-100 pb-4 dark:border-zinc-800">
                <span class="flex h-8 w-8 items-center justify-center rounded-xl bg-vpv-600 text-sm font-extrabold text-white">
                  2
                </span>
                <div>
                  <h2 class="text-lg font-extrabold text-slate-900 dark:text-white">
                    Dados da Ficha do Aluno
                  </h2>
                  <p class="text-xs text-slate-500 dark:text-zinc-400">
                    Preencha suas informações pessoais, turma e foto de perfil
                  </p>
                </div>
              </div>

              <form [formGroup]="form" (ngSubmit)="enviarFicha()" class="mt-6 space-y-6" novalidate>
                <!-- Photo Upload Preview -->
                <div class="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-vpv-300 bg-vpv-50/50 p-4 dark:border-vpv-800 dark:bg-vpv-950/30 sm:flex-row sm:items-center">
                  <div class="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-vpv-200 bg-white text-vpv-600 dark:border-vpv-800 dark:bg-zinc-900 dark:text-vpv-400">
                    @if (fotoPreviewUrl()) {
                      <img [src]="fotoPreviewUrl()!" alt="Prévia da foto do aluno" class="h-full w-full object-cover" />
                    } @else {
                      <svg class="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                        <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
                      </svg>
                    }
                  </div>
                  <div class="flex-1 space-y-1">
                    <p class="text-sm font-bold text-slate-800 dark:text-zinc-100">Foto do aluno (opcional)</p>
                    <p class="text-xs text-slate-500 dark:text-zinc-400">Envie JPG, PNG ou WEBP com até 5 MB.</p>
                    <label class="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-vpv-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-vpv-700">
                      <span>{{ fotoSelecionada() ? 'Trocar foto' : 'Selecionar foto' }}</span>
                      <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden" (change)="onFotoSelecionada($event)" />
                    </label>
                  </div>
                </div>

                <div class="flex flex-wrap gap-5">
                  <div class="w-full">
                    <app-form-field
                      id="aluno-nome"
                      label="Nome completo"
                      icon="user"
                      placeholder="Nome completo do aluno"
                      [required]="true"
                      [errorMessage]="campoErro('nome', 'Informe o nome completo do aluno.')"
                      formControlName="nome"
                    />
                  </div>

                  <div class="min-w-[240px] flex-1 basis-[calc(50%-0.625rem)]">
                    <app-form-field
                      id="aluno-nascimento"
                      label="Data de nascimento"
                      type="date"
                      [required]="true"
                      [errorMessage]="campoErro('dataNascimento', 'Informe a data de nascimento.')"
                      formControlName="dataNascimento"
                    />
                  </div>

                  <div class="min-w-[240px] flex-1 basis-[calc(50%-0.625rem)]">
                    <app-form-field
                      id="aluno-cpf"
                      label="CPF"
                      placeholder="000.000.000-00"
                      formControlName="cpf"
                    />
                  </div>

                  <div class="min-w-[240px] flex-1 basis-[calc(50%-0.625rem)]">
                    <app-form-field
                      id="aluno-telefone"
                      label="Telefone / WhatsApp"
                      icon="phone"
                      placeholder="(71) 99999-9999"
                      formControlName="telefone"
                    />
                  </div>

                  <div class="min-w-[240px] flex-1 basis-[calc(50%-0.625rem)]">
                    <app-form-field
                      id="aluno-email"
                      label="E-mail (usado para login)"
                      type="email"
                      icon="mail"
                      placeholder="aluno@email.com"
                      [errorMessage]="campoErro('email', 'Informe um e-mail válido.')"
                      formControlName="email"
                    />
                  </div>

                  <div class="w-full">
                    <app-form-field
                      id="aluno-endereco"
                      label="Endereço"
                      placeholder="Rua, número, bairro, cidade"
                      formControlName="endereco"
                    />
                  </div>

                  <div class="min-w-[240px] flex-1 basis-[calc(50%-0.625rem)]">
                    <app-form-field
                      id="aluno-senha"
                      label="Senha para acesso ao perfil (opcional)"
                      type="password"
                      icon="lock"
                      placeholder="Mínimo 6 caracteres"
                      hint="Com e-mail e senha você poderá acessar seu perfil após aprovação do professor."
                      [errorMessage]="campoErro('senha', 'A senha deve ter pelo menos 6 caracteres.')"
                      formControlName="senha"
                    />
                  </div>

                  <div class="min-w-[240px] flex-1 basis-[calc(50%-0.625rem)]">
                    <app-form-field
                      id="aluno-responsavel"
                      label="Nome do responsável"
                      icon="user"
                      placeholder="Para menores de 18 anos"
                      formControlName="responsavel"
                    />
                  </div>

                  <div class="min-w-[240px] flex-1 basis-[calc(50%-0.625rem)]">
                    <app-form-field
                      id="aluno-categoria"
                      label="Categoria etária"
                      placeholder="Ex: Sub-13, Sub-15, Sub-17"
                      formControlName="categoria"
                    />
                  </div>

                  <div class="flex min-w-[240px] flex-1 basis-[calc(50%-0.625rem)] flex-col gap-1.5">
                    <label for="aluno-divisao" class="text-sm font-semibold text-slate-700 dark:text-zinc-200">
                      Divisão de turma
                    </label>
                    <select
                      id="aluno-divisao"
                      formControlName="divisaoTurma"
                      class="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                    >
                      <option value="">Selecione o nível</option>
                      <option value="INICIANTES">Iniciantes</option>
                      <option value="INTERMEDIARIOS">Intermediários</option>
                      <option value="AVANCADOS">Avançados</option>
                    </select>
                  </div>

                  <div class="flex min-w-[240px] flex-1 basis-[calc(50%-0.625rem)] flex-col gap-1.5">
                    <label for="aluno-genero" class="text-sm font-semibold text-slate-700 dark:text-zinc-200">
                      Turma (Gênero)
                    </label>
                    <select
                      id="aluno-genero"
                      formControlName="generoTurma"
                      class="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                    >
                      <option value="">Selecione a turma</option>
                      <option value="FEMININO">Feminino</option>
                      <option value="MASCULINO">Masculino</option>
                    </select>
                  </div>
                </div>

                <div class="flex flex-col-reverse gap-3 border-t border-vpv-100 pt-6 dark:border-zinc-800 sm:flex-row sm:justify-end">
                  <a routerLink="/">
                    <app-ui-button variant="outline" size="lg" [fullWidth]="true">
                      Cancelar
                    </app-ui-button>
                  </a>
                  <app-ui-button
                    type="submit"
                    variant="primary"
                    size="lg"
                    [loading]="enviando()"
                    loadingText="Enviando ficha..."
                  >
                    Enviar ficha para confirmação do professor
                  </app-ui-button>
                </div>
              </form>
            </section>
          </div>
        }
      </main>
    </div>
  `,
})
export class CadastroPageComponent {
  private readonly preCadastroService = inject(PreCadastroService);

  protected readonly codigoControl = new FormControl<string>('', {
    nonNullable: true,
    validators: [Validators.required],
  });

  protected readonly form = new FormGroup({
    nome: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    dataNascimento: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    cpf: new FormControl<string>('', { nonNullable: true }),
    telefone: new FormControl<string>('', { nonNullable: true }),
    email: new FormControl<string>('', { nonNullable: true, validators: [Validators.email] }),
    endereco: new FormControl<string>('', { nonNullable: true }),
    senha: new FormControl<string>('', { nonNullable: true, validators: [Validators.minLength(6)] }),
    responsavel: new FormControl<string>('', { nonNullable: true }),
    categoria: new FormControl<string>('', { nonNullable: true }),
    divisaoTurma: new FormControl<DivisaoTurma | ''>('', { nonNullable: true }),
    generoTurma: new FormControl<GeneroTurma | ''>('', { nonNullable: true }),
  });

  protected readonly validandoCodigo = signal<boolean>(false);
  protected readonly validacao = signal<ValidacaoCodigoResponse | null>(null);
  protected readonly fotoSelecionada = signal<File | null>(null);
  protected readonly fotoPreviewUrl = signal<string | null>(null);
  protected readonly enviando = signal<boolean>(false);
  protected readonly erroGeral = signal<string>('');
  protected readonly fichaEnviada = signal<boolean>(false);

  protected validarCodigo(): void {
    const codigo = this.codigoControl.value.trim();
    if (!codigo) {
      this.erroGeral.set('Informe o código de cadastro antes de validar.');
      return;
    }

    this.erroGeral.set('');
    this.validandoCodigo.set(true);

    this.preCadastroService
      .validarCodigo(codigo)
      .pipe(finalize(() => this.validandoCodigo.set(false)))
      .subscribe({
        next: (res) => {
          this.validacao.set(res);
          if (res.valido && res.categoriaSugerida && !this.form.controls.categoria.value) {
            this.form.controls.categoria.setValue(res.categoriaSugerida);
          }
        },
        error: () => {
          this.erroGeral.set('Não foi possível validar o código. Verifique se o backend está em execução.');
        },
      });
  }

  protected onFotoSelecionada(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    if (!file) {
      return;
    }

    this.fotoSelecionada.set(file);
    const reader = new FileReader();
    reader.onload = () => this.fotoPreviewUrl.set(reader.result as string);
    reader.readAsDataURL(file);
  }

  protected campoErro(nomeCampo: keyof typeof this.form.controls, mensagem: string): string {
    const control = this.form.controls[nomeCampo];
    return (control.touched || control.dirty) && control.invalid ? mensagem : '';
  }

  protected enviarFicha(): void {
    const codigo = this.codigoControl.value.trim();
    if (!codigo) {
      this.erroGeral.set('Informe o código fornecido pelo professor para enviar a ficha.');
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.erroGeral.set('Preencha os campos obrigatórios destacados em vermelho.');
      return;
    }

    this.erroGeral.set('');
    this.enviando.set(true);

    this.preCadastroService
      .enviarFicha(codigo, this.form.getRawValue(), this.fotoSelecionada())
      .pipe(finalize(() => this.enviando.set(false)))
      .subscribe({
        next: () => {
          this.fichaEnviada.set(true);
        },
        error: (err: HttpErrorResponse) => {
          this.erroGeral.set(
            err.error?.message || 'Não foi possível enviar a ficha. Verifique o código e os dados informados.',
          );
        },
      });
  }
}
