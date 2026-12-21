import { Component, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormFieldComponent } from '../../../../shared/components/form-field/form-field.component';
import { UiAlertComponent } from '../../../../shared/components/ui-alert/ui-alert.component';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';
import { LoginRequest } from '../../models/auth.models';

export interface LoginSubmitEvent {
  credentials: LoginRequest;
  rememberMe: boolean;
}

@Component({
  selector: 'app-login-form',
  standalone: true,
  imports: [ReactiveFormsModule, FormFieldComponent, UiButtonComponent, UiAlertComponent],
  template: `
    <div class="w-full space-y-5">
      @if (errorMessage()) {
        <app-ui-alert
          variant="error"
          [message]="errorMessage()"
          [dismissible]="true"
          (dismissed)="clearError.emit()"
        />
      }

      <form
        [formGroup]="form"
        (ngSubmit)="onSubmit()"
        novalidate
        class="space-y-4"
      >
        <app-form-field
          id="login-email"
          label="E-mail"
          type="email"
          icon="mail"
          placeholder="seu@email.com"
          autocomplete="email"
          [required]="true"
          [errorMessage]="emailError()"
          formControlName="email"
        />

        <app-form-field
          id="login-password"
          label="Senha"
          type="password"
          icon="lock"
          placeholder="Sua senha"
          autocomplete="current-password"
          [required]="true"
          [errorMessage]="passwordError()"
          formControlName="password"
        />

        <label class="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 select-none dark:text-zinc-400">
          <input
            type="checkbox"
            formControlName="rememberMe"
            class="h-4 w-4 rounded border-slate-300 accent-vpv-600 focus:ring-vpv-500 dark:border-zinc-700"
          />
          <span>Manter conectado</span>
        </label>

        <div class="pt-1">
          <app-ui-button
            type="submit"
            variant="primary"
            size="lg"
            [fullWidth]="true"
            [loading]="loading()"
            loadingText="Entrando..."
          >
            Entrar
          </app-ui-button>
        </div>
      </form>
    </div>
  `,
})
export class LoginFormComponent {
  readonly loading = input<boolean>(false);
  readonly errorMessage = input<string>('');

  readonly submitted = output<LoginSubmitEvent>();
  readonly clearError = output<void>();

  protected readonly form = new FormGroup({
    email: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)],
    }),
    rememberMe: new FormControl<boolean>(true, { nonNullable: true }),
  });

  protected emailError(): string {
    const control = this.form.controls.email;
    if (!control.touched && !control.dirty) {
      return '';
    }
    if (control.hasError('required')) {
      return 'Informe seu e-mail.';
    }
    if (control.hasError('email')) {
      return 'E-mail inválido.';
    }
    return '';
  }

  protected passwordError(): string {
    const control = this.form.controls.password;
    if (!control.touched && !control.dirty) {
      return '';
    }
    if (control.hasError('required')) {
      return 'Informe sua senha.';
    }
    if (control.hasError('minlength')) {
      return 'Mínimo de 6 caracteres.';
    }
    return '';
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, password, rememberMe } = this.form.getRawValue();
    this.submitted.emit({
      credentials: {
        email: email.trim(),
        password,
      },
      rememberMe,
    });
  }
}
