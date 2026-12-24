import { Routes } from '@angular/router';
import { alunoGuard } from './core/guards/aluno.guard';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { professorGuard } from './core/guards/professor.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./features/home/pages/home-page/home-page.component').then(
        (m) => m.HomePageComponent,
      ),
  },
  {
    path: 'cadastro',
    loadComponent: () =>
      import('./features/precadastro/pages/cadastro-page/cadastro-page.component').then(
        (m) => m.CadastroPageComponent,
      ),
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/pages/login-page/login-page.component').then(
        (m) => m.LoginPageComponent,
      ),
  },
  {
    path: 'meu-perfil',
    canActivate: [alunoGuard],
    loadComponent: () =>
      import('./features/aluno/pages/meu-perfil-page/meu-perfil-page.component').then(
        (m) => m.MeuPerfilPageComponent,
      ),
  },
  {
    path: 'perfil-professor',
    canActivate: [professorGuard],
    loadComponent: () =>
      import('./features/professor/pages/perfil-professor-page/perfil-professor-page.component').then(
        (m) => m.PerfilProfessorPageComponent,
      ),
  },
  {
    path: 'alunos',
    canActivate: [professorGuard],
    loadComponent: () =>
      import('./features/aluno/pages/alunos-list-page/alunos-list-page.component').then(
        (m) => m.AlunosListPageComponent,
      ),
  },
  {
    path: 'alunos/:id',
    canActivate: [professorGuard],
    loadComponent: () =>
      import('./features/aluno/pages/aluno-perfil-detalhe-page/aluno-perfil-detalhe-page.component').then(
        (m) => m.AlunoPerfilDetalhePageComponent,
      ),
  },
  {
    path: 'campeonatos',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/campeonato/pages/campeonatos-page/campeonatos-page.component').then(
        (m) => m.CampeonatosPageComponent,
      ),
  },
  {
    path: 'materiais',
    canActivate: [professorGuard],
    loadComponent: () =>
      import('./features/material/pages/materiais-page/materiais-page.component').then(
        (m) => m.MateriaisPageComponent,
      ),
  },
  {
    path: 'chamada',
    canActivate: [professorGuard],
    loadComponent: () =>
      import('./features/frequencia/pages/chamada-page/chamada-page.component').then(
        (m) => m.ChamadaPageComponent,
      ),
  },
  {
    path: 'relatorios',
    canActivate: [professorGuard],
    loadComponent: () =>
      import('./features/relatorio/pages/relatorios-page/relatorios-page.component').then(
        (m) => m.RelatoriosPageComponent,
      ),
  },
  {
    path: 'dashboard',
    canActivate: [professorGuard],
    loadComponent: () =>
      import('./features/dashboard/pages/dashboard-page/dashboard-page.component').then(
        (m) => m.DashboardPageComponent,
      ),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
