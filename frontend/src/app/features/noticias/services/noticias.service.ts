import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, of, tap } from 'rxjs';
import { API_CONFIG } from '../../../core/config/api.config';
import { Noticia, NoticiaRequest } from '../models/noticia.models';

const NOTICIAS_DEMONSTRACAO: Noticia[] = [
  {
    id: 1,
    titulo: 'VPV conquista pódio duplo na Copa Regional de Vôlei Juvenil',
    resumo:
      'As equipes Feminino Intermediário e Masculino Avançado do Vôlei para Vencer brilharam no torneio municipal deste fim de semana.',
    conteudo:
      'O projeto social Vôlei para Vencer (VPV) celebrou mais um marco histórico neste sábado. Com grande participação das famílias na arquibancada, nossas equipes demonstraram evolução técnica, trabalho coletivo e espírito esportivo em todas as partidas.\n\nOs professores parabenizam cada atleta pela dedicação nos treinos semanais e reforçam que o foco agora se volta para a preparação do próximo campeonato intermunicipal.',
    categoria: 'Conquistas',
    imagemUrl: null,
    destaque: true,
    publicada: true,
    publicadaEm: new Date().toISOString(),
    autorNome: 'Coordenação VPV',
  },
  {
    id: 2,
    titulo: 'Abertura de novas turmas: Iniciantes, Intermediários e Avançados',
    resumo:
      'Estão abertas as indicações por código para novos alunos nas turmas Feminino e Masculino. Fale com o professor responsável.',
    conteudo:
      'Para facilitar a entrada de novos jovens no projeto, o VPV agora conta com cadastro online via código fornecido pelo professor.\n\nO código tem validade de 2 dias após a emissão. Basta acessar a aba "Cadastro com Código", preencher seus dados, enviar sua foto e aguardar a confirmação da ficha pela equipe técnica.',
    categoria: 'Comunicados',
    imagemUrl: null,
    destaque: false,
    publicada: true,
    publicadaEm: new Date(Date.now() - 86400000 * 2).toISOString(),
    autorNome: 'Prof. Master VPV',
  },
  {
    id: 3,
    titulo: 'Calendário de treinos físicos e fundamentos para o mês',
    resumo:
      'Confira os horários de quadra e as metas de frequência para todas as categorias do Vôlei para Vencer.',
    conteudo:
      'Durante este mês, os treinos das turmas Iniciantes terão foco em manchete, toque e saque por baixo, enquanto Intermediários e Avançados trabalharão sistemas táticos 5x1 e bloqueio duplo.\n\nLembramos que a frequência regular é acompanhada pelos professores e conta como critério para convocação nos campeonatos oficiais.',
    categoria: 'Treinos',
    imagemUrl: null,
    destaque: false,
    publicada: true,
    publicadaEm: new Date(Date.now() - 86400000 * 5).toISOString(),
    autorNome: 'Equipe Técnica VPV',
  },
];

@Injectable({
  providedIn: 'root',
})
export class NoticiasService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.noticias}`;

  private readonly noticiasSignal = signal<Noticia[]>([]);
  private readonly loadingSignal = signal<boolean>(false);
  private readonly modoOfflineSignal = signal<boolean>(false);

  readonly noticias = this.noticiasSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();
  readonly modoOffline = this.modoOfflineSignal.asReadonly();

  carregarNoticias(): void {
    this.loadingSignal.set(true);

    this.http
      .get<Noticia[]>(this.baseUrl)
      .pipe(
        catchError(() => {
          this.modoOfflineSignal.set(true);
          return of(NOTICIAS_DEMONSTRACAO);
        }),
      )
      .subscribe((lista) => {
        if (lista.length === 0 && !this.modoOfflineSignal()) {
          this.noticiasSignal.set([]);
        } else {
          this.noticiasSignal.set(lista);
        }
        this.loadingSignal.set(false);
      });
  }

  publicar(payload: NoticiaRequest): Observable<Noticia> {
    return this.http.post<Noticia>(this.baseUrl, payload).pipe(
      tap((criada) => {
        this.modoOfflineSignal.set(false);
        this.noticiasSignal.update((atual) => [criada, ...atual]);
      }),
    );
  }

  atualizar(id: number, payload: NoticiaRequest): Observable<Noticia> {
    return this.http.put<Noticia>(`${this.baseUrl}/${id}`, payload).pipe(
      tap((atualizada) => {
        this.noticiasSignal.update((atual) =>
          atual.map((item) => (item.id === id ? atualizada : item)),
        );
      }),
    );
  }

  remover(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(
      tap(() => {
        this.noticiasSignal.update((atual) => atual.filter((item) => item.id !== id));
      }),
    );
  }
}
