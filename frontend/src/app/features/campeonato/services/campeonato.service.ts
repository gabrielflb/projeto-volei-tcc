import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of } from 'rxjs';
import { API_CONFIG } from '../../../core/config/api.config';
import { ALUNOS_MOCK } from '../../../core/mocks/vpv-mock-data';
import { DivisaoTurma } from '../../precadastro/models/precadastro.models';
import {
  Campeonato,
  CampeonatoRequest,
  GeneroCampeonato,
  LancarResultadoCampeonatoRequest,
} from '../models/campeonato.models';

const CAMPEONATOS_MOCK: Campeonato[] = [
  {
    id: 1,
    nome: 'Copa VPV Juvenil Feminina',
    descricao: 'Torneio interno e comunitário para turmas intermediárias femininas.',
    local: 'Ginásio Poliesportivo VPV - Quadra 1',
    dataInicio: '2026-11-27',
    dataFim: '2026-11-28',
    idadeMinima: 12,
    idadeMaxima: 17,
    divisaoTurma: 'INTERMEDIARIOS',
    generoTurma: 'FEMININO',
    ativo: false,
    colocacaoEquipe: 1,
    resultadoEquipe: '1º Lugar · Campeão',
    observacaoResultado: 'Campanha invicta na fase de grupos e final emocionante em 3 sets!',
    professorResponsavelId: 2,
    professorResponsavelNome: 'Profa. Ana Paula Mendes',
    totalParticipantes: 12,
  },
  {
    id: 2,
    nome: 'Torneio Regional Avançado de Vôlei',
    descricao: 'Competição regional reunindo equipes avançadas Sub-17.',
    local: 'Arena Esportiva Municipal',
    dataInicio: '2027-01-02',
    dataFim: '2027-01-03',
    idadeMinima: 14,
    idadeMaxima: 18,
    divisaoTurma: 'AVANCADOS',
    generoTurma: 'MISTO',
    ativo: true,
    colocacaoEquipe: null,
    resultadoEquipe: null,
    observacaoResultado: null,
    professorResponsavelId: 3,
    professorResponsavelNome: 'Prof. Roberto Silva',
    totalParticipantes: 18,
  },
  {
    id: 3,
    nome: 'Festival VPV Iniciantes Sub-13',
    descricao: 'Encontro amistoso de integração para os novos atletas do projeto social.',
    local: 'Quadra Comunitária VPV',
    dataInicio: '2027-01-18',
    dataFim: null,
    idadeMinima: 9,
    idadeMaxima: 13,
    divisaoTurma: 'INICIANTES',
    generoTurma: 'MISTO',
    ativo: true,
    colocacaoEquipe: null,
    resultadoEquipe: null,
    observacaoResultado: null,
    professorResponsavelId: 1,
    professorResponsavelNome: 'Prof. Carlos Eduardo (Master)',
    totalParticipantes: 24,
  },
];

@Injectable({
  providedIn: 'root',
})
export class CampeonatoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.campeonatos}`;

  listar(filtros?: {
    idade?: number | null;
    divisaoTurma?: DivisaoTurma | '' | null;
    generoTurma?: GeneroCampeonato | '' | null;
  }): Observable<Campeonato[]> {
    let params = new HttpParams();
    if (filtros?.idade !== null && filtros?.idade !== undefined) {
      params = params.set('idade', String(filtros.idade));
    }
    if (filtros?.divisaoTurma) {
      params = params.set('divisaoTurma', filtros.divisaoTurma);
    }
    if (filtros?.generoTurma) {
      params = params.set('generoTurma', filtros.generoTurma);
    }

    return this.http.get<Campeonato[]>(this.baseUrl, { params }).pipe(
      catchError(() => {
        const filtrados = CAMPEONATOS_MOCK.filter((c) => {
          const okDiv = !filtros?.divisaoTurma || c.divisaoTurma === filtros.divisaoTurma;
          const okGen = !filtros?.generoTurma || c.generoTurma === filtros.generoTurma;
          const okIdade =
            filtros?.idade === null ||
            filtros?.idade === undefined ||
            ((c.idadeMinima === null || filtros.idade >= c.idadeMinima) &&
              (c.idadeMaxima === null || filtros.idade <= c.idadeMaxima));
          return okDiv && okGen && okIdade;
        });
        return of(filtrados.map((c) => ({ ...c })));
      }),
    );
  }

  cadastrar(payload: CampeonatoRequest): Observable<Campeonato> {
    return this.http.post<Campeonato>(this.baseUrl, payload).pipe(
      catchError(() => {
        const novo: Campeonato = {
          id: Date.now(),
          nome: payload.nome,
          descricao: payload.descricao ?? null,
          local: payload.local ?? null,
          dataInicio: payload.dataInicio,
          dataFim: payload.dataFim ?? null,
          idadeMinima: payload.idadeMinima ?? null,
          idadeMaxima: payload.idadeMaxima ?? null,
          divisaoTurma: payload.divisaoTurma ?? null,
          generoTurma: payload.generoTurma ?? 'MISTO',
          ativo: true,
          colocacaoEquipe: null,
          resultadoEquipe: null,
          observacaoResultado: null,
          professorResponsavelId: 1,
          professorResponsavelNome: 'Prof. Carlos Eduardo (Master)',
          totalParticipantes: 0,
        };
        CAMPEONATOS_MOCK.unshift(novo);
        return of({ ...novo });
      }),
    );
  }

  lancarResultado(
    campeonatoId: number,
    payload: LancarResultadoCampeonatoRequest,
  ): Observable<Campeonato> {
    return this.http
      .post<Campeonato>(`${this.baseUrl}/${campeonatoId}/resultado`, payload)
      .pipe(
        catchError(() => {
          const alvo = CAMPEONATOS_MOCK.find((c) => c.id === campeonatoId);
          if (alvo) {
            alvo.colocacaoEquipe = payload.colocacaoEquipe;
            alvo.resultadoEquipe = payload.resultadoEquipe;
            alvo.observacaoResultado = payload.observacaoResultado ?? null;
            alvo.dataResultado = new Date().toISOString();
            if (payload.encerrarCampeonato) {
              alvo.ativo = false;
            }
            if (payload.participantesIds && payload.participantesIds.length > 0) {
              alvo.totalParticipantes = Math.max(alvo.totalParticipantes, payload.participantesIds.length);
            }
            this.vincularConquistaNosMocksDeAlunos(alvo, payload);
            return of({ ...alvo });
          }

          const fallback: Campeonato = {
            id: campeonatoId,
            nome: 'Campeonato VPV',
            descricao: null,
            local: null,
            dataInicio: new Date().toISOString().slice(0, 10),
            dataFim: null,
            idadeMinima: null,
            idadeMaxima: null,
            divisaoTurma: null,
            generoTurma: 'MISTO',
            ativo: !payload.encerrarCampeonato,
            colocacaoEquipe: payload.colocacaoEquipe,
            resultadoEquipe: payload.resultadoEquipe,
            observacaoResultado: payload.observacaoResultado ?? null,
            professorResponsavelId: 1,
            professorResponsavelNome: 'Prof. Carlos Eduardo (Master)',
            totalParticipantes: payload.participantesIds?.length ?? 0,
          };
          return of(fallback);
        }),
      );
  }

  private vincularConquistaNosMocksDeAlunos(
    campeonato: Campeonato,
    payload: LancarResultadoCampeonatoRequest,
  ): void {
    const idsSelecionados = new Set(payload.participantesIds ?? []);
    const usarSelecaoExplicita = idsSelecionados.size > 0;

    for (const aluno of ALUNOS_MOCK) {
      const jaTem = aluno.campeonatosJogados.find((cj) => cj.campeonatoId === campeonato.id);
      const elegivel =
        usarSelecaoExplicita
          ? idsSelecionados.has(aluno.id)
          : (!campeonato.divisaoTurma || aluno.divisaoTurma === campeonato.divisaoTurma) &&
            (!campeonato.generoTurma ||
              campeonato.generoTurma === 'MISTO' ||
              aluno.generoTurma === campeonato.generoTurma);

      if (jaTem) {
        jaTem.colocacaoEquipe = payload.colocacaoEquipe;
        jaTem.resultado = payload.resultadoEquipe;
        if (payload.observacaoResultado) {
          jaTem.observacao = payload.observacaoResultado;
        }
      } else if (elegivel) {
        aluno.campeonatosJogados.unshift({
          participacaoId: Date.now() + aluno.id,
          campeonatoId: campeonato.id,
          campeonatoNome: campeonato.nome,
          local: campeonato.local,
          dataInicio: campeonato.dataInicio,
          dataFim: campeonato.dataFim,
          divisaoTurma: campeonato.divisaoTurma,
          generoTurma: campeonato.generoTurma,
          colocacaoEquipe: payload.colocacaoEquipe,
          posicaoJogada: 'Equipe VPV',
          resultado: payload.resultadoEquipe,
          observacao: payload.observacaoResultado ?? null,
        });
      }
    }
  }
}
