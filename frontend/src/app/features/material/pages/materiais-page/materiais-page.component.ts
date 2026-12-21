import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { AppShellComponent } from '../../../../shared/components/app-shell/app-shell.component';
import { UiAlertComponent } from '../../../../shared/components/ui-alert/ui-alert.component';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';
import { MaterialFormComponent } from '../../components/material-form/material-form.component';
import {
  CATEGORIAS_MATERIAL,
  CategoriaMaterial,
  ESTADOS_CONSERVACAO,
  EstadoConservacaoMaterial,
  Material,
  MaterialRequest,
} from '../../models/material.models';
import { MaterialService } from '../../services/material.service';

@Component({
  selector: 'app-materiais-page',
  standalone: true,
  imports: [AppShellComponent, UiButtonComponent, UiAlertComponent, MaterialFormComponent],
  template: `
    <app-shell
      pageTitle="Cadastro de Materiais"
      pageSubtitle="Controle de bolas, redes, carrinhos, antenas, uniformes e equipamentos do VPV"
    >
      <div shell-actions>
        <app-ui-button variant="primary" size="sm" (click)="abrirNovo()">
          + Novo Material
        </app-ui-button>
      </div>

      @if (sucesso()) {
        <app-ui-alert
          variant="success"
          [message]="sucesso()"
          [dismissible]="true"
          (dismissed)="sucesso.set('')"
        />
      }

      <!-- KPIs Flexbox Row -->
      <section class="flex flex-wrap items-stretch gap-4">
        <article class="flex min-w-[170px] flex-1 basis-[calc(50%-0.5rem)] flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:basis-[calc(25%-0.75rem)]">
          <span class="text-xs font-semibold text-slate-500 dark:text-zinc-400">Tipos Cadastrados</span>
          <p class="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">{{ materiais().length }}</p>
        </article>

        <article class="flex min-w-[170px] flex-1 basis-[calc(50%-0.5rem)] flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:basis-[calc(25%-0.75rem)]">
          <span class="text-xs font-semibold text-slate-500 dark:text-zinc-400">Total de Itens</span>
          <p class="mt-2 text-3xl font-extrabold text-vpv-600 dark:text-vpv-400">{{ totalItens() }}</p>
        </article>

        <article class="flex min-w-[170px] flex-1 basis-[calc(50%-0.5rem)] flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:basis-[calc(25%-0.75rem)]">
          <span class="text-xs font-semibold text-slate-500 dark:text-zinc-400">Disponíveis para Uso</span>
          <p class="mt-2 text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">{{ totalDisponiveis() }}</p>
        </article>

        <article class="flex min-w-[170px] flex-1 basis-[calc(50%-0.5rem)] flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:basis-[calc(25%-0.75rem)]">
          <span class="text-xs font-semibold text-slate-500 dark:text-zinc-400">Atenção / Manutenção</span>
          <p class="mt-2 text-3xl font-extrabold text-amber-600 dark:text-amber-400">{{ totalAtencao() }}</p>
        </article>
      </section>

      <!-- Create / Edit Form -->
      @if (formularioAberto()) {
        <app-material-form
          [materialEdicao]="materialEmEdicao()"
          [salvando]="salvando()"
          [erroMensagem]="erroForm()"
          (salvar)="salvarMaterial($event)"
          (cancelar)="fecharFormulario()"
        />
      }

      <!-- Filters Bar -->
      <section class="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <!-- Category Pills -->
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            (click)="categoriaFiltro.set('')"
            class="cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition"
            [class]="
              categoriaFiltro() === ''
                ? 'bg-vpv-600 text-white shadow-xs'
                : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-vpv-300 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300'
            "
          >
            Todos
          </button>
          @for (cat of categorias; track cat.valor) {
            <button
              type="button"
              (click)="categoriaFiltro.set(cat.valor)"
              class="cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition"
              [class]="
                categoriaFiltro() === cat.valor
                  ? 'bg-vpv-600 text-white shadow-xs'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:border-vpv-300 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300'
              "
            >
              {{ cat.label }}
            </button>
          }
        </div>

        <!-- Search & Conservation Filter -->
        <div class="flex flex-wrap items-center gap-3">
          <input
            type="search"
            [value]="busca()"
            (input)="onBusca($event)"
            placeholder="Buscar por nome, marca ou local..."
            class="min-w-[220px] flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />

          <select
            [value]="estadoFiltro()"
            (change)="onEstadoChange($event)"
            class="min-w-[180px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          >
            <option value="">Todos os estados</option>
            @for (est of estados; track est.valor) {
              <option [value]="est.valor">{{ est.label }}</option>
            }
          </select>
        </div>
      </section>

      <!-- Materials Flex Cards -->
      @if (materiaisFiltrados().length === 0) {
        <div class="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <p class="text-base font-bold text-slate-800 dark:text-zinc-200">
            Nenhum material encontrado para os filtros aplicados.
          </p>
        </div>
      } @else {
        <section class="flex flex-wrap items-stretch gap-5">
          @for (mat of materiaisFiltrados(); track mat.id) {
            <article class="flex min-w-[280px] flex-1 basis-full flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-vpv-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-vpv-600 md:basis-[calc(50%-0.625rem)] md:max-w-[calc(50%-0.625rem)] xl:basis-[calc(33.333%-0.833rem)] xl:max-w-[calc(33.333%-0.833rem)]">
              <div>
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="rounded-full bg-vpv-100 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-vpv-700 dark:bg-vpv-950 dark:text-vpv-300">
                    {{ labelCategoria(mat.categoria) }}
                  </span>
                  <span
                    class="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                    [class]="badgeEstadoClass(mat.estadoConservacao)"
                  >
                    {{ labelEstado(mat.estadoConservacao) }}
                  </span>
                </div>

                <h3 class="mt-3 text-base font-extrabold text-slate-900 dark:text-white">
                  {{ mat.nome }}
                </h3>

                <!-- Availability Bar -->
                <div class="mt-4 space-y-1.5">
                  <div class="flex items-center justify-between text-xs">
                    <span class="font-semibold text-slate-600 dark:text-zinc-400">Disponibilidade</span>
                    <span class="font-extrabold text-slate-900 dark:text-white">
                      {{ mat.quantidadeDisponivel }} / {{ mat.quantidadeTotal }}
                    </span>
                  </div>
                  <div class="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
                    <div
                      class="h-full rounded-full bg-vpv-600 transition-all duration-300"
                      [style.width.%]="percentualDisponivel(mat)"
                    ></div>
                  </div>
                </div>

                <dl class="mt-4 space-y-1 text-xs text-slate-600 dark:text-zinc-400">
                  @if (mat.marca) {
                    <p><strong class="text-slate-800 dark:text-zinc-200">Marca:</strong> {{ mat.marca }}</p>
                  }
                  @if (mat.tamanho) {
                    <p><strong class="text-slate-800 dark:text-zinc-200">Tamanho:</strong> {{ mat.tamanho }}</p>
                  }
                  @if (mat.localArmazenamento) {
                    <p><strong class="text-slate-800 dark:text-zinc-200">Local:</strong> {{ mat.localArmazenamento }}</p>
                  }
                  @if (mat.observacao) {
                    <p class="pt-1 italic text-slate-500 dark:text-zinc-500">{{ mat.observacao }}</p>
                  }
                </dl>
              </div>

              <div class="mt-5 flex items-center justify-end gap-2 border-t border-slate-100 pt-3.5 dark:border-zinc-800">
                <button
                  type="button"
                  (click)="editarMaterial(mat)"
                  class="cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  Editar
                </button>
                <button
                  type="button"
                  (click)="excluirMaterial(mat)"
                  class="cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
                >
                  Excluir
                </button>
              </div>
            </article>
          }
        </section>
      }
    </app-shell>
  `,
})
export class MateriaisPageComponent implements OnInit {
  private readonly materialService = inject(MaterialService);

  protected readonly categorias = CATEGORIAS_MATERIAL;
  protected readonly estados = ESTADOS_CONSERVACAO;

  protected readonly materiais = signal<Material[]>([]);
  protected readonly categoriaFiltro = signal<CategoriaMaterial | ''>('');
  protected readonly estadoFiltro = signal<EstadoConservacaoMaterial | ''>('');
  protected readonly busca = signal<string>('');

  protected readonly formularioAberto = signal<boolean>(false);
  protected readonly materialEmEdicao = signal<Material | null>(null);
  protected readonly salvando = signal<boolean>(false);
  protected readonly erroForm = signal<string>('');
  protected readonly sucesso = signal<string>('');

  protected readonly materiaisFiltrados = computed(() => {
    const cat = this.categoriaFiltro();
    const est = this.estadoFiltro();
    const termo = this.busca().trim().toLowerCase();

    return this.materiais().filter((m) => {
      const okCat = !cat || m.categoria === cat;
      const okEst = !est || m.estadoConservacao === est;
      const okBusca =
        !termo ||
        m.nome.toLowerCase().includes(termo) ||
        (m.marca ?? '').toLowerCase().includes(termo) ||
        (m.localArmazenamento ?? '').toLowerCase().includes(termo);
      return okCat && okEst && okBusca;
    });
  });

  protected readonly totalItens = computed(() =>
    this.materiais().reduce((acc, m) => acc + m.quantidadeTotal, 0),
  );
  protected readonly totalDisponiveis = computed(() =>
    this.materiais().reduce((acc, m) => acc + m.quantidadeDisponivel, 0),
  );
  protected readonly totalAtencao = computed(
    () =>
      this.materiais().filter(
        (m) =>
          m.estadoConservacao === 'MANUTENCAO' ||
          m.estadoConservacao === 'DESGASTADO' ||
          m.estadoConservacao === 'INUTILIZADO',
      ).length,
  );

  ngOnInit(): void {
    this.materialService.listar().subscribe((lista) => this.materiais.set(lista));
  }

  protected abrirNovo(): void {
    this.materialEmEdicao.set(null);
    this.erroForm.set('');
    this.formularioAberto.set(true);
  }

  protected editarMaterial(material: Material): void {
    this.materialEmEdicao.set(material);
    this.erroForm.set('');
    this.formularioAberto.set(true);
  }

  protected fecharFormulario(): void {
    this.formularioAberto.set(false);
    this.materialEmEdicao.set(null);
    this.erroForm.set('');
  }

  protected salvarMaterial(payload: MaterialRequest): void {
    this.erroForm.set('');
    this.sucesso.set('');
    this.salvando.set(true);

    const edicao = this.materialEmEdicao();
    const req$ = edicao
      ? this.materialService.atualizar(edicao.id, payload)
      : this.materialService.cadastrar(payload);

    req$.pipe(finalize(() => this.salvando.set(false))).subscribe({
      next: (salvo) => {
        if (edicao) {
          this.materiais.update((lista) =>
            lista.map((item) => (item.id === salvo.id ? salvo : item)),
          );
          this.sucesso.set(`Material "${salvo.nome}" atualizado com sucesso!`);
        } else {
          this.materiais.update((lista) => [salvo, ...lista]);
          this.sucesso.set(`Material "${salvo.nome}" cadastrado no estoque VPV!`);
        }
        this.fecharFormulario();
      },
      error: (err: HttpErrorResponse) => {
        this.erroForm.set(err.error?.message || 'Não foi possível salvar o material.');
      },
    });
  }

  protected excluirMaterial(material: Material): void {
    if (!confirm(`Deseja realmente remover "${material.nome}" do estoque?`)) {
      return;
    }

    this.materialService.remover(material.id).subscribe({
      next: () => {
        this.materiais.update((lista) => lista.filter((item) => item.id !== material.id));
        this.sucesso.set(`Material "${material.nome}" removido.`);
      },
    });
  }

  protected onBusca(event: Event): void {
    this.busca.set((event.target as HTMLInputElement).value);
  }

  protected onEstadoChange(event: Event): void {
    this.estadoFiltro.set(
      (event.target as HTMLSelectElement).value as EstadoConservacaoMaterial | '',
    );
  }

  protected percentualDisponivel(mat: Material): number {
    if (!mat.quantidadeTotal || mat.quantidadeTotal <= 0) {
      return 0;
    }
    return Math.min(100, Math.round((mat.quantidadeDisponivel * 100) / mat.quantidadeTotal));
  }

  protected labelCategoria(cat: CategoriaMaterial): string {
    return this.categorias.find((c) => c.valor === cat)?.label ?? cat;
  }

  protected labelEstado(est: EstadoConservacaoMaterial): string {
    return this.estados.find((e) => e.valor === est)?.label ?? est;
  }

  protected badgeEstadoClass(est: EstadoConservacaoMaterial): string {
    const mapa: Record<EstadoConservacaoMaterial, string> = {
      NOVO: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
      BOM: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300',
      DESGASTADO: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
      MANUTENCAO: 'bg-vpv-100 text-vpv-800 dark:bg-vpv-950 dark:text-vpv-300',
      INUTILIZADO: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300',
    };
    return mapa[est];
  }
}
