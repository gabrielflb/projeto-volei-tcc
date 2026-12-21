import { Component, OnInit, inject, signal } from '@angular/core';
import { AppShellComponent } from '../../../../shared/components/app-shell/app-shell.component';
import { ProfessorResumo } from '../../models/professor.models';
import { ProfessorService } from '../../services/professor.service';

@Component({
  selector: 'app-perfil-professor-page',
  standalone: true,
  imports: [AppShellComponent],
  template: `
    <app-shell
      pageTitle="Meu Perfil"
      pageSubtitle="Dados cadastrais do Professor Master do Vôlei para Vencer (VPV)"
    >
      @if (professor()) {
        <section class="rounded-3xl bg-gradient-to-r from-vpv-600 via-vpv-700 to-zinc-950 p-7 text-white shadow-lg">
          <span class="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-vpv-100">
            Usuário Master · VPV
          </span>
          <h2 class="mt-2.5 text-2xl font-extrabold">{{ professor()!.nome }}</h2>
          <p class="mt-1 text-sm text-vpv-100/90">{{ professor()!.especialidade || 'Coordenação VPV' }}</p>
        </section>

        <section class="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:p-8">
          <h3 class="border-b border-slate-100 pb-4 text-base font-extrabold text-slate-900 dark:border-zinc-800 dark:text-white">
            Informações do Professor
          </h3>

          <dl class="mt-5 flex flex-wrap gap-4 text-sm">
            <div class="min-w-[220px] flex-1 basis-[calc(50%-0.5rem)] rounded-2xl bg-slate-50 p-4 dark:bg-zinc-950/60">
              <dt class="text-xs font-semibold text-slate-500 dark:text-zinc-400">E-mail</dt>
              <dd class="mt-1 font-bold text-slate-900 dark:text-white">{{ professor()!.email }}</dd>
            </div>

            <div class="min-w-[220px] flex-1 basis-[calc(50%-0.5rem)] rounded-2xl bg-slate-50 p-4 dark:bg-zinc-950/60">
              <dt class="text-xs font-semibold text-slate-500 dark:text-zinc-400">CREF</dt>
              <dd class="mt-1 font-bold text-vpv-600 dark:text-vpv-400">{{ professor()!.cref || 'Não informado' }}</dd>
            </div>

            <div class="min-w-[220px] flex-1 basis-[calc(50%-0.5rem)] rounded-2xl bg-slate-50 p-4 dark:bg-zinc-950/60">
              <dt class="text-xs font-semibold text-slate-500 dark:text-zinc-400">Telefone</dt>
              <dd class="mt-1 font-bold text-slate-900 dark:text-white">{{ professor()!.telefone || '—' }}</dd>
            </div>

            <div class="min-w-[220px] flex-1 basis-[calc(50%-0.5rem)] rounded-2xl bg-slate-50 p-4 dark:bg-zinc-950/60">
              <dt class="text-xs font-semibold text-slate-500 dark:text-zinc-400">CPF</dt>
              <dd class="mt-1 font-bold text-slate-900 dark:text-white">{{ professor()!.cpf || '—' }}</dd>
            </div>
          </dl>
        </section>
      }
    </app-shell>
  `,
})
export class PerfilProfessorPageComponent implements OnInit {
  private readonly professorService = inject(ProfessorService);
  protected readonly professor = signal<ProfessorResumo | null>(null);

  ngOnInit(): void {
    this.professorService.buscarMeuPerfil().subscribe((p) => this.professor.set(p));
  }
}
