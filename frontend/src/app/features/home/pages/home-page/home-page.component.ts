import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { SiteFooterComponent } from '../../../../shared/components/site-footer/site-footer.component';
import { SiteNavbarComponent } from '../../../../shared/components/site-navbar/site-navbar.component';
import { UiAlertComponent } from '../../../../shared/components/ui-alert/ui-alert.component';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';
import { AuthService } from '../../../auth/services/auth.service';
import { NoticiaCardComponent } from '../../../noticias/components/noticia-card/noticia-card.component';
import { NoticiaDetalheModalComponent } from '../../../noticias/components/noticia-detalhe-modal/noticia-detalhe-modal.component';
import { NoticiaFormModalComponent } from '../../../noticias/components/noticia-form-modal/noticia-form-modal.component';
import { NOTICIA_CATEGORIAS, Noticia, NoticiaRequest } from '../../../noticias/models/noticia.models';
import { NoticiasService } from '../../../noticias/services/noticias.service';
import { HomeHeroComponent } from '../../components/home-hero/home-hero.component';
import { HomeJourneySectionComponent } from '../../components/home-journey-section/home-journey-section.component';
import { HomeOnboardingModalComponent } from '../../components/home-onboarding-modal/home-onboarding-modal.component';
import { RevealOnScrollDirective } from '../../../../shared/directives/reveal-on-scroll.directive';

const ONBOARDING_STORAGE_KEY = 'vpv_home_onboarding_seen_v1';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [
    RouterLink,
    SiteNavbarComponent,
    SiteFooterComponent,
    HomeHeroComponent,
    HomeJourneySectionComponent,
    HomeOnboardingModalComponent,
    RevealOnScrollDirective,
    NoticiaCardComponent,
    NoticiaDetalheModalComponent,
    NoticiaFormModalComponent,
    UiAlertComponent,
    UiButtonComponent,
  ],
  template: `
    <div class="flex min-h-screen flex-col bg-slate-50 transition-colors dark:bg-zinc-950">
      <app-site-navbar (novaNoticia)="abrirModalCriar()" />

      <main class="flex-1">
        <app-home-hero (abrirOnboarding)="abrirOnboarding()" />

        <app-home-journey-section (abrirTour)="abrirOnboarding()" />

        <!-- News Portal Section -->
        <section id="noticias" class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div vpvReveal class="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div class="space-y-2">
              <span class="text-xs font-extrabold tracking-widest uppercase text-vpv-600 dark:text-vpv-400">
                Mural Oficial · VPV
              </span>
              <h2 class="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Notícias do Projeto
              </h2>
              <p class="max-w-2xl text-sm text-slate-600 dark:text-zinc-400">
                Publicações diretas dos professores do Vôlei para Vencer sobre treinos, campeonatos, convocações e conquistas.
              </p>
            </div>

            @if (isProfessor()) {
              <app-ui-button variant="primary" size="md" (click)="abrirModalCriar()">
                + Publicar nova notícia
              </app-ui-button>
            }
          </div>

          <!-- Filters & Search -->
          <div class="mt-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div class="flex flex-wrap items-center gap-2">
              @for (cat of categorias; track cat) {
                <button
                  type="button"
                  (click)="categoriaAtiva.set(cat)"
                  class="cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold transition"
                  [class]="
                    categoriaAtiva() === cat
                      ? 'bg-vpv-600 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-vpv-300 hover:text-vpv-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-vpv-700 dark:hover:text-vpv-400'
                  "
                >
                  {{ cat }}
                </button>
              }
            </div>

            <div class="relative w-full lg:w-72">
              <span class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 dark:text-zinc-500">
                <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fill-rule="evenodd"
                    d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
                    clip-rule="evenodd"
                  />
                </svg>
              </span>
              <input
                type="search"
                [value]="termoBusca()"
                (input)="atualizarBusca($event)"
                placeholder="Buscar notícias..."
                class="block w-full rounded-xl border border-slate-300 bg-white py-2 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-vpv-600 focus:outline-none focus:ring-2 focus:ring-vpv-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
              />
            </div>
          </div>

          @if (noticiasService.modoOffline()) {
            <div class="mt-6">
              <app-ui-alert
                variant="info"
                message="Exibindo notícias de demonstração do VPV. Inicie o backend Spring Boot via HTTPS em https://localhost:8443 para sincronizar publicações em tempo real."
              />
            </div>
          }

          @if (feedbackSucesso()) {
            <div class="mt-6">
              <app-ui-alert
                variant="success"
                [message]="feedbackSucesso()"
                [dismissible]="true"
                (dismissed)="feedbackSucesso.set('')"
              />
            </div>
          }

          <!-- News Flex Container -->
          @if (noticiasService.loading()) {
            <div class="mt-8 flex flex-wrap gap-6">
              @for (item of [1, 2, 3]; track item) {
                <div class="h-96 min-w-[280px] flex-1 basis-full animate-pulse rounded-3xl border border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 md:basis-[calc(50%-0.75rem)] lg:basis-[calc(33.333%-1rem)]"></div>
              }
            </div>
          } @else if (noticiasFiltradas().length === 0) {
            <div class="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-zinc-800 dark:bg-zinc-900">
              <p class="text-base font-bold text-slate-800 dark:text-zinc-200">
                Nenhuma notícia encontrada para esse filtro.
              </p>
              <p class="mt-1 text-sm text-slate-500 dark:text-zinc-400">
                Tente selecionar outra categoria ou limpar o campo de busca.
              </p>
            </div>
          } @else {
            <div class="mt-8 flex flex-wrap items-stretch gap-6">
              @for (noticia of noticiasFiltradas(); track noticia.id; let idx = $index) {
                <div
                  vpvReveal
                  [vpvRevealDelay]="(idx % 3) * 90"
                  class="flex min-w-[280px] flex-1 basis-full transition-transform duration-300 hover:-translate-y-1 md:basis-[calc(50%-0.75rem)] md:max-w-[calc(50%-0.75rem)] lg:basis-[calc(33.333%-1rem)] lg:max-w-[calc(33.333%-1rem)]"
                >
                  <app-noticia-card
                    class="flex w-full"
                    [noticia]="noticia"
                    [podeGerenciar]="isProfessor()"
                    (lerMais)="noticiaSelecionada.set($event)"
                    (editar)="abrirModalEditar($event)"
                    (excluir)="excluirNoticia($event)"
                  />
                </div>
              }
            </div>
          }
        </section>

        <!-- About VPV & Student Invite Code Section -->
        <section id="sobre" class="border-t border-slate-200 bg-white py-16 transition-colors dark:border-zinc-800 dark:bg-zinc-900/50">
          <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div
              vpvReveal
              class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-vpv-700 via-vpv-800 to-zinc-950 p-8 text-white shadow-xl sm:p-12"
            >
              <div class="vpv-animate-float-slow pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-vpv-400/25 blur-3xl"></div>
              <div class="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
                <div class="min-w-0 flex-1 space-y-4">
                  <span class="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-wider uppercase text-vpv-100">
                    Como entrar para o VPV
                  </span>
                  <h2 class="text-2xl font-extrabold tracking-tight sm:text-3xl">
                    Recebeu um código do professor? Faça seu pré-cadastro agora.
                  </h2>
                  <p class="text-sm leading-relaxed text-vpv-100/90 sm:text-base">
                    O professor gera um código exclusivo com validade de 2 dias. Preencha sua ficha online com seus dados, turma e foto para que o professor confirme sua matrícula.
                  </p>
                </div>

                <div class="flex shrink-0 flex-wrap gap-3">
                  <a
                    routerLink="/cadastro"
                    class="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-vpv-700 shadow-lg transition hover:bg-vpv-50"
                  >
                    <span>Ir para tela de cadastro</span>
                    <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path
                        fill-rule="evenodd"
                        d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
                        clip-rule="evenodd"
                      />
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <app-site-footer />

      <!-- Interactive Onboarding Modal -->
      @if (onboardingAberto()) {
        <app-home-onboarding-modal (fechar)="fecharOnboarding()" />
      }

      <!-- Read News Modal -->
      @if (noticiaSelecionada()) {
        <app-noticia-detalhe-modal
          [noticia]="noticiaSelecionada()!"
          (fechar)="noticiaSelecionada.set(null)"
        />
      }

      <!-- Create/Edit News Modal (Professor) -->
      @if (modalFormAberto()) {
        <app-noticia-form-modal
          [noticiaEdicao]="noticiaEmEdicao()"
          [saving]="salvandoNoticia()"
          [errorMessage]="erroFormNoticia()"
          (salvar)="salvarNoticia($event)"
          (fechar)="fecharModalForm()"
        />
      }
    </div>
  `,
})
export class HomePageComponent implements OnInit {
  protected readonly noticiasService = inject(NoticiasService);
  private readonly authService = inject(AuthService);

  protected readonly categorias = NOTICIA_CATEGORIAS;
  protected readonly categoriaAtiva = signal<string>('Todas');
  protected readonly termoBusca = signal<string>('');
  protected readonly isProfessor = this.authService.isProfessor;

  protected readonly noticiaSelecionada = signal<Noticia | null>(null);
  protected readonly modalFormAberto = signal<boolean>(false);
  protected readonly noticiaEmEdicao = signal<Noticia | null>(null);
  protected readonly salvandoNoticia = signal<boolean>(false);
  protected readonly erroFormNoticia = signal<string>('');
  protected readonly feedbackSucesso = signal<string>('');
  protected readonly onboardingAberto = signal<boolean>(false);

  protected readonly noticiasFiltradas = computed(() => {
    const categoria = this.categoriaAtiva();
    const busca = this.termoBusca().trim().toLowerCase();

    return this.noticiasService.noticias().filter((noticia) => {
      const okCategoria =
        categoria === 'Todas' || noticia.categoria.toLowerCase() === categoria.toLowerCase();
      const okBusca =
        busca.length === 0 ||
        noticia.titulo.toLowerCase().includes(busca) ||
        noticia.resumo.toLowerCase().includes(busca);
      return okCategoria && okBusca;
    });
  });

  ngOnInit(): void {
    this.noticiasService.carregarNoticias();
    this.verificarPrimeiraVisita();
  }

  protected abrirOnboarding(): void {
    this.onboardingAberto.set(true);
  }

  protected fecharOnboarding(): void {
    this.onboardingAberto.set(false);
    try {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    } catch {
      // Ignora erro caso localStorage não esteja disponível
    }
  }

  private verificarPrimeiraVisita(): void {
    try {
      const jaVisto = localStorage.getItem(ONBOARDING_STORAGE_KEY);
      if (!jaVisto) {
        this.onboardingAberto.set(true);
      }
    } catch {
      // Sem acesso ao storage: não bloqueia a tela inicial
    }
  }

  protected atualizarBusca(event: Event): void {
    this.termoBusca.set((event.target as HTMLInputElement).value);
  }

  protected abrirModalCriar(): void {
    this.noticiaEmEdicao.set(null);
    this.erroFormNoticia.set('');
    this.modalFormAberto.set(true);
  }

  protected abrirModalEditar(noticia: Noticia): void {
    this.noticiaEmEdicao.set(noticia);
    this.erroFormNoticia.set('');
    this.modalFormAberto.set(true);
  }

  protected fecharModalForm(): void {
    this.modalFormAberto.set(false);
    this.noticiaEmEdicao.set(null);
    this.erroFormNoticia.set('');
  }

  protected salvarNoticia(payload: NoticiaRequest): void {
    this.salvandoNoticia.set(true);
    this.erroFormNoticia.set('');

    const edicao = this.noticiaEmEdicao();
    const request$ = edicao
      ? this.noticiasService.atualizar(edicao.id, payload)
      : this.noticiasService.publicar(payload);

    request$.pipe(finalize(() => this.salvandoNoticia.set(false))).subscribe({
      next: () => {
        this.fecharModalForm();
        this.feedbackSucesso.set(
          edicao ? 'Notícia atualizada com sucesso!' : 'Notícia publicada no site do VPV!',
        );
      },
      error: (err: HttpErrorResponse) => {
        this.erroFormNoticia.set(
          err.error?.message || 'Não foi possível salvar a notícia. Verifique se o backend está ativo.',
        );
      },
    });
  }

  protected excluirNoticia(noticia: Noticia): void {
    if (!confirm(`Deseja realmente excluir a notícia "${noticia.titulo}"?`)) {
      return;
    }

    this.noticiasService.remover(noticia.id).subscribe({
      next: () => {
        this.feedbackSucesso.set('Notícia removida com sucesso.');
      },
      error: () => {
        this.feedbackSucesso.set('');
      },
    });
  }
}
