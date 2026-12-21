import { Component, effect, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormFieldComponent } from '../../../../shared/components/form-field/form-field.component';
import { UiAlertComponent } from '../../../../shared/components/ui-alert/ui-alert.component';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';
import { AlunoPerfil, AtualizarMeuPerfilRequest } from '../../models/aluno.models';

@Component({
  selector: 'app-aluno-perfil-edit-form',
  standalone: true,
  imports: [ReactiveFormsModule, FormFieldComponent, UiButtonComponent, UiAlertComponent],
  template: `
    <section class="rounded-3xl border-2 border-vpv-200 bg-white p-6 shadow-md dark:border-vpv-900/70 dark:bg-zinc-900 sm:p-7">
      <div class="border-b border-vpv-100 pb-4 dark:border-zinc-800">
        <span class="inline-flex rounded-full bg-vpv-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
          Edição liberada para o aluno
        </span>
        <h2 class="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
          Atualizar Foto e Contato
        </h2>
        <p class="mt-1 text-xs text-slate-500 dark:text-zinc-400">
          Você pode alterar apenas sua foto, endereço, e-mail e telefone.
        </p>
      </div>

      @if (sucessoMensagem()) {
        <div class="mt-4">
          <app-ui-alert
            variant="success"
            [message]="sucessoMensagem()"
            [dismissible]="true"
            (dismissed)="limparMensagens.emit()"
          />
        </div>
      }

      @if (erroMensagem()) {
        <div class="mt-4">
          <app-ui-alert
            variant="error"
            [message]="erroMensagem()"
            [dismissible]="true"
            (dismissed)="limparMensagens.emit()"
          />
        </div>
      }

      <!-- Photo Upload Block -->
      <div class="mt-6 flex flex-col items-center gap-4 rounded-2xl border border-dashed border-vpv-300 bg-vpv-50/50 p-5 text-center dark:border-vpv-800 dark:bg-vpv-950/30">
        <div class="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-2 border-vpv-200 bg-white text-vpv-600 shadow-sm dark:border-vpv-800 dark:bg-zinc-900 dark:text-vpv-400">
          @if (fotoUrl()) {
            <img [src]="fotoUrl()!" alt="Foto de perfil do aluno" class="h-full w-full object-cover" />
          } @else {
            <svg class="h-10 w-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 20.118a7.5 7.5 0 0115 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.5-1.632z" />
            </svg>
          }
        </div>

        <div class="space-y-1">
          <p class="text-sm font-bold text-slate-800 dark:text-zinc-100">Foto do Perfil</p>
          <p class="text-xs text-slate-500 dark:text-zinc-400">JPG, PNG ou WEBP (máx. 5 MB)</p>
        </div>

        <label class="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-vpv-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-vpv-700">
          <span>{{ enviandoFoto() ? 'Enviando foto...' : 'Alterar foto' }}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            class="hidden"
            [disabled]="enviandoFoto()"
            (change)="onFileSelected($event)"
          />
        </label>
      </div>

      <!-- Editable Contact Fields (ONLY endereco, email, telefone) -->
      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="mt-6 space-y-4" novalidate>
        <app-form-field
          id="perfil-endereco"
          label="Endereço"
          placeholder="Rua, número, bairro, cidade"
          formControlName="endereco"
        />

        <app-form-field
          id="perfil-email"
          label="E-mail"
          type="email"
          icon="mail"
          placeholder="seu@email.com"
          [errorMessage]="emailError()"
          formControlName="email"
        />

        <app-form-field
          id="perfil-telefone"
          label="Telefone / WhatsApp"
          icon="phone"
          placeholder="(71) 99999-9999"
          formControlName="telefone"
        />

        <div class="pt-2">
          <app-ui-button
            type="submit"
            variant="primary"
            size="lg"
            [fullWidth]="true"
            [loading]="salvandoDados()"
            loadingText="Salvando alterações..."
          >
            Salvar contato e endereço
          </app-ui-button>
        </div>
      </form>
    </section>
  `,
})
export class AlunoPerfilEditFormComponent {
  readonly perfil = input.required<AlunoPerfil>();
  readonly fotoUrl = input<string | null>(null);
  readonly salvandoDados = input<boolean>(false);
  readonly enviandoFoto = input<boolean>(false);
  readonly sucessoMensagem = input<string>('');
  readonly erroMensagem = input<string>('');

  readonly salvarContato = output<AtualizarMeuPerfilRequest>();
  readonly alterarFoto = output<File>();
  readonly limparMensagens = output<void>();

  protected readonly form = new FormGroup({
    endereco: new FormControl<string>('', { nonNullable: true }),
    email: new FormControl<string>('', { nonNullable: true, validators: [Validators.email] }),
    telefone: new FormControl<string>('', { nonNullable: true }),
  });

  constructor() {
    effect(() => {
      const p = this.perfil();
      this.form.patchValue({
        endereco: p.endereco ?? '',
        email: p.email ?? '',
        telefone: p.telefone ?? '',
      });
    });
  }

  protected emailError(): string {
    const c = this.form.controls.email;
    return (c.touched || c.dirty) && c.invalid ? 'Informe um endereço de e-mail válido.' : '';
  }

  protected onFileSelected(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    if (file) {
      this.alterarFoto.emit(file);
      inputEl.value = '';
    }
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.salvarContato.emit({
      endereco: raw.endereco.trim() || null,
      email: raw.email.trim() || null,
      telefone: raw.telefone.trim() || null,
    });
  }
}
