import { Component, effect, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormFieldComponent } from '../../../../shared/components/form-field/form-field.component';
import { UiAlertComponent } from '../../../../shared/components/ui-alert/ui-alert.component';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';
import { Noticia, NoticiaRequest } from '../../models/noticia.models';

@Component({
  selector: 'app-noticia-form-modal',
  standalone: true,
  imports: [ReactiveFormsModule, FormFieldComponent, UiButtonComponent, UiAlertComponent],
  template: `
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      (click)="fechar.emit()"
      role="dialog"
      aria-modal="true"
    >
      <div
        class="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 sm:p-8"
        (click)="$event.stopPropagation()"
      >
        <div class="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-zinc-800">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-vpv-600 dark:text-vpv-400">
              Portal VPV · Publicação do Professor
            </span>
            <h2 class="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
              {{ noticiaEdicao() ? 'Editar notícia' : 'Publicar nova notícia' }}
            </h2>
          </div>

          <button
            type="button"
            (click)="fechar.emit()"
            class="cursor-pointer rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            aria-label="Fechar modal"
          >
            <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path
                d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z"
              />
            </svg>
          </button>
        </div>

        @if (errorMessage()) {
          <div class="mt-4">
            <app-ui-alert variant="error" [message]="errorMessage()" />
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="mt-6 space-y-5" novalidate>
          <app-form-field
            id="noticia-titulo"
            label="Título da notícia"
            placeholder="Ex: VPV participa do torneio estadual Sub-15"
            [required]="true"
            [errorMessage]="tituloError()"
            formControlName="titulo"
          />

          <div class="flex flex-wrap gap-4">
            <div class="flex min-w-[200px] flex-1 flex-col gap-1.5">
              <label for="noticia-categoria" class="text-sm font-semibold text-slate-700 dark:text-zinc-200">
                Categoria <span class="text-vpv-600 dark:text-vpv-400">*</span>
              </label>
              <select
                id="noticia-categoria"
                formControlName="categoria"
                class="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              >
                @for (cat of categorias; track cat) {
                  <option [value]="cat">{{ cat }}</option>
                }
              </select>
            </div>

            <div class="min-w-[200px] flex-1">
              <app-form-field
                id="noticia-imagem"
                label="URL da imagem de capa (opcional)"
                placeholder="https://..."
                formControlName="imagemUrl"
              />
            </div>
          </div>

          <div class="flex flex-col gap-1.5">
            <label for="noticia-resumo" class="text-sm font-semibold text-slate-700 dark:text-zinc-200">
              Resumo curto <span class="text-vpv-600 dark:text-vpv-400">*</span>
            </label>
            <textarea
              id="noticia-resumo"
              rows="2"
              formControlName="resumo"
              placeholder="Uma breve chamada que aparece no card da página inicial..."
              class="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            ></textarea>
            @if (resumoError()) {
              <p class="text-xs font-medium text-vpv-600 dark:text-vpv-400">{{ resumoError() }}</p>
            }
          </div>

          <div class="flex flex-col gap-1.5">
            <label for="noticia-conteudo" class="text-sm font-semibold text-slate-700 dark:text-zinc-200">
              Conteúdo completo <span class="text-vpv-600 dark:text-vpv-400">*</span>
            </label>
            <textarea
              id="noticia-conteudo"
              rows="6"
              formControlName="conteudo"
              placeholder="Escreva todos os detalhes da notícia, horários, resultados ou avisos do VPV..."
              class="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            ></textarea>
            @if (conteudoError()) {
              <p class="text-xs font-medium text-vpv-600 dark:text-vpv-400">{{ conteudoError() }}</p>
            }
          </div>

          <label class="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-700 select-none dark:text-zinc-300">
            <input
              type="checkbox"
              formControlName="destaque"
              class="h-4 w-4 rounded border-slate-300 accent-vpv-600"
            />
            <span>Marcar como notícia em destaque no topo do site</span>
          </label>

          <div class="flex items-center justify-end gap-3 border-t border-slate-100 pt-5 dark:border-zinc-800">
            <app-ui-button variant="outline" size="md" (click)="fechar.emit()">
              Cancelar
            </app-ui-button>
            <app-ui-button
              type="submit"
              variant="primary"
              size="md"
              [loading]="saving()"
              loadingText="Salvando..."
            >
              {{ noticiaEdicao() ? 'Salvar alterações' : 'Publicar no site' }}
            </app-ui-button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class NoticiaFormModalComponent {
  readonly noticiaEdicao = input<Noticia | null>(null);
  readonly categoriaInicial = input<string>('Comunicados');
  readonly saving = input<boolean>(false);
  readonly errorMessage = input<string>('');

  readonly salvar = output<NoticiaRequest>();
  readonly fechar = output<void>();

  protected readonly categorias = ['Campeonatos', 'Treinos', 'Comunicados', 'Conquistas'];

  protected readonly form = new FormGroup({
    titulo: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(180)],
    }),
    categoria: new FormControl<string>('Comunicados', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    imagemUrl: new FormControl<string>('', { nonNullable: true }),
    resumo: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(350)],
    }),
    conteudo: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    destaque: new FormControl<boolean>(false, { nonNullable: true }),
  });

  constructor() {
    effect(() => {
      const atual = this.noticiaEdicao();
      if (atual) {
        this.form.patchValue({
          titulo: atual.titulo,
          categoria: atual.categoria,
          imagemUrl: atual.imagemUrl ?? '',
          resumo: atual.resumo,
          conteudo: atual.conteudo,
          destaque: atual.destaque,
        });
      } else {
        this.form.reset({
          titulo: '',
          categoria: this.categoriaInicial(),
          imagemUrl: '',
          resumo: '',
          conteudo: '',
          destaque: false,
        });
      }
    });
  }

  protected tituloError(): string {
    const c = this.form.controls.titulo;
    return (c.touched || c.dirty) && c.invalid ? 'Informe o título da notícia (máx. 180 caracteres).' : '';
  }

  protected resumoError(): string {
    const c = this.form.controls.resumo;
    return (c.touched || c.dirty) && c.invalid ? 'Informe um resumo curto (máx. 350 caracteres).' : '';
  }

  protected conteudoError(): string {
    const c = this.form.controls.conteudo;
    return (c.touched || c.dirty) && c.invalid ? 'Escreva o conteúdo completo da notícia.' : '';
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.salvar.emit({
      titulo: raw.titulo.trim(),
      categoria: raw.categoria,
      resumo: raw.resumo.trim(),
      conteudo: raw.conteudo.trim(),
      imagemUrl: raw.imagemUrl.trim() || null,
      destaque: raw.destaque,
    });
  }
}
