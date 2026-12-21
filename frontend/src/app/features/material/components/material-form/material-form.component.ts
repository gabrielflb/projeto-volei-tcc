import { Component, effect, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormFieldComponent } from '../../../../shared/components/form-field/form-field.component';
import { UiAlertComponent } from '../../../../shared/components/ui-alert/ui-alert.component';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';
import {
  CATEGORIAS_MATERIAL,
  CategoriaMaterial,
  ESTADOS_CONSERVACAO,
  EstadoConservacaoMaterial,
  Material,
  MaterialRequest,
} from '../../models/material.models';

@Component({
  selector: 'app-material-form',
  standalone: true,
  imports: [ReactiveFormsModule, FormFieldComponent, UiButtonComponent, UiAlertComponent],
  template: `
    <section class="rounded-3xl border-2 border-vpv-200 bg-white p-6 shadow-sm dark:border-vpv-900/70 dark:bg-zinc-900 sm:p-8">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-zinc-800">
        <div>
          <span class="text-xs font-bold uppercase tracking-wider text-vpv-600 dark:text-vpv-400">
            Estoque Esportivo · VPV
          </span>
          <h2 class="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
            {{ materialEdicao() ? 'Editar Material' : 'Cadastrar Novo Material' }}
          </h2>
        </div>

        <app-ui-button variant="ghost" size="sm" (click)="cancelar.emit()">
          Fechar
        </app-ui-button>
      </div>

      @if (erroMensagem()) {
        <div class="mt-4">
          <app-ui-alert variant="error" [message]="erroMensagem()" />
        </div>
      }

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="mt-5 flex flex-wrap gap-4" novalidate>
        <!-- Quick Category Selector Pills -->
        <div class="w-full space-y-2">
          <span class="block text-sm font-semibold text-slate-700 dark:text-zinc-200">
            Tipo de Material <span class="text-vpv-600">*</span>
          </span>
          <div class="flex flex-wrap gap-2">
            @for (cat of categorias; track cat.valor) {
              <button
                type="button"
                (click)="selecionarCategoria(cat.valor)"
                class="cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition"
                [class]="
                  form.controls.categoria.value === cat.valor
                    ? 'bg-vpv-600 text-white shadow-sm'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:border-vpv-300 hover:bg-vpv-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300'
                "
              >
                {{ cat.label }}
              </button>
            }
          </div>
        </div>

        <div class="min-w-[260px] flex-1 basis-[calc(60%-0.5rem)]">
          <app-form-field
            id="mat-nome"
            label="Nome / Descrição do material"
            placeholder="Ex: Bola Mikasa V200W, Rede Oficial 9,5m, Uniforme M"
            [required]="true"
            [errorMessage]="nomeError()"
            formControlName="nome"
          />
        </div>

        <div class="flex min-w-[180px] flex-1 basis-[calc(40%-0.5rem)] flex-col gap-1.5">
          <label for="mat-estado" class="text-sm font-semibold text-slate-700 dark:text-zinc-200">
            Estado de conservação <span class="text-vpv-600">*</span>
          </label>
          <select
            id="mat-estado"
            formControlName="estadoConservacao"
            class="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          >
            @for (est of estados; track est.valor) {
              <option [value]="est.valor">{{ est.label }}</option>
            }
          </select>
        </div>

        <div class="flex min-w-[140px] flex-1 flex-col gap-1.5">
          <label for="mat-qtd-total" class="text-sm font-semibold text-slate-700 dark:text-zinc-200">
            Qtd. Total <span class="text-vpv-600">*</span>
          </label>
          <input
            id="mat-qtd-total"
            type="number"
            min="0"
            formControlName="quantidadeTotal"
            class="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>

        <div class="flex min-w-[140px] flex-1 flex-col gap-1.5">
          <label for="mat-qtd-disp" class="text-sm font-semibold text-slate-700 dark:text-zinc-200">
            Qtd. Disponível <span class="text-vpv-600">*</span>
          </label>
          <input
            id="mat-qtd-disp"
            type="number"
            min="0"
            formControlName="quantidadeDisponivel"
            class="block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>

        <div class="min-w-[160px] flex-1">
          <app-form-field
            id="mat-tamanho"
            label="Tamanho / Medida"
            placeholder="Ex: P, M, G, Oficial 5, 9,5m"
            formControlName="tamanho"
          />
        </div>

        <div class="min-w-[160px] flex-1">
          <app-form-field
            id="mat-marca"
            label="Marca"
            placeholder="Ex: Mikasa, Penalty, VPV"
            formControlName="marca"
          />
        </div>

        <div class="min-w-[220px] flex-1 basis-full sm:basis-[calc(50%-0.5rem)]">
          <app-form-field
            id="mat-local"
            label="Local de armazenamento"
            placeholder="Ex: Depósito Quadra 1, Armário A"
            formControlName="localArmazenamento"
          />
        </div>

        <div class="min-w-[220px] flex-1 basis-full sm:basis-[calc(50%-0.5rem)]">
          <app-form-field
            id="mat-obs"
            label="Observações"
            placeholder="Detalhes de uso, reparos ou numeração"
            formControlName="observacao"
          />
        </div>

        <div class="flex w-full items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-zinc-800">
          <app-ui-button variant="outline" size="md" (click)="cancelar.emit()">
            Cancelar
          </app-ui-button>
          <app-ui-button
            type="submit"
            variant="primary"
            size="md"
            [loading]="salvando()"
            loadingText="Salvando..."
          >
            {{ materialEdicao() ? 'Salvar alterações' : 'Cadastrar material' }}
          </app-ui-button>
        </div>
      </form>
    </section>
  `,
})
export class MaterialFormComponent {
  readonly materialEdicao = input<Material | null>(null);
  readonly salvando = input<boolean>(false);
  readonly erroMensagem = input<string>('');

  readonly salvar = output<MaterialRequest>();
  readonly cancelar = output<void>();

  protected readonly categorias = CATEGORIAS_MATERIAL;
  protected readonly estados = ESTADOS_CONSERVACAO;

  protected readonly form = new FormGroup({
    nome: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    categoria: new FormControl<CategoriaMaterial>('BOLA', { nonNullable: true }),
    quantidadeTotal: new FormControl<number>(1, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0)],
    }),
    quantidadeDisponivel: new FormControl<number>(1, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0)],
    }),
    estadoConservacao: new FormControl<EstadoConservacaoMaterial>('BOM', { nonNullable: true }),
    tamanho: new FormControl<string>('', { nonNullable: true }),
    marca: new FormControl<string>('', { nonNullable: true }),
    localArmazenamento: new FormControl<string>('', { nonNullable: true }),
    observacao: new FormControl<string>('', { nonNullable: true }),
  });

  constructor() {
    effect(() => {
      const m = this.materialEdicao();
      if (m) {
        this.form.patchValue({
          nome: m.nome,
          categoria: m.categoria,
          quantidadeTotal: m.quantidadeTotal,
          quantidadeDisponivel: m.quantidadeDisponivel,
          estadoConservacao: m.estadoConservacao,
          tamanho: m.tamanho ?? '',
          marca: m.marca ?? '',
          localArmazenamento: m.localArmazenamento ?? '',
          observacao: m.observacao ?? '',
        });
      } else {
        this.form.reset({
          nome: '',
          categoria: 'BOLA',
          quantidadeTotal: 1,
          quantidadeDisponivel: 1,
          estadoConservacao: 'BOM',
          tamanho: '',
          marca: '',
          localArmazenamento: '',
          observacao: '',
        });
      }
    });
  }

  protected selecionarCategoria(categoria: CategoriaMaterial): void {
    this.form.controls.categoria.setValue(categoria);
  }

  protected nomeError(): string {
    const c = this.form.controls.nome;
    return (c.touched || c.dirty) && c.invalid ? 'Informe o nome do material.' : '';
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.salvar.emit({
      nome: raw.nome.trim(),
      categoria: raw.categoria,
      quantidadeTotal: Number(raw.quantidadeTotal),
      quantidadeDisponivel: Number(raw.quantidadeDisponivel),
      estadoConservacao: raw.estadoConservacao,
      tamanho: raw.tamanho.trim() || null,
      marca: raw.marca.trim() || null,
      localArmazenamento: raw.localArmazenamento.trim() || null,
      observacao: raw.observacao.trim() || null,
    });
  }
}
