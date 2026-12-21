import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BrandLogoComponent } from '../brand-logo/brand-logo.component';

@Component({
  selector: 'app-site-footer',
  standalone: true,
  imports: [RouterLink, BrandLogoComponent],
  template: `
    <footer class="border-t border-slate-200 bg-white transition-colors dark:border-zinc-800 dark:bg-zinc-950">
      <div class="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div class="space-y-2">
          <app-brand-logo variant="dark" size="sm" />
          <p class="max-w-md text-xs leading-relaxed text-slate-500 dark:text-zinc-400">
            Esporte, disciplina e inclusão social através do voleibol. Turmas Iniciantes, Intermediários e Avançados (Feminino e Masculino).
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-5 text-xs font-semibold text-slate-600 dark:text-zinc-400">
          <a href="#noticias" class="transition hover:text-vpv-600 dark:hover:text-vpv-400">Notícias</a>
          <a routerLink="/cadastro" class="transition hover:text-vpv-600 dark:hover:text-vpv-400">Cadastro de Aluno</a>
          <a routerLink="/login" class="transition hover:text-vpv-600 dark:hover:text-vpv-400">Login</a>
        </div>
      </div>

      <div class="border-t border-slate-100 py-4 text-center text-xs text-slate-400 dark:border-zinc-900 dark:text-zinc-500">
        © {{ anoAtual }} Vôlei para Vencer (VPV). Todos os direitos reservados.
      </div>
    </footer>
  `,
})
export class SiteFooterComponent {
  protected readonly anoAtual = new Date().getFullYear();
}
