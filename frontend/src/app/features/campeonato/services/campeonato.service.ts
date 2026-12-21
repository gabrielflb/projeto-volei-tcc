import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of } from 'rxjs';
import { API_CONFIG } from '../../../core/config/api.config';
import { DivisaoTurma } from '../../precadastro/models/precadastro.models';
import { Campeonato, CampeonatoRequest, GeneroCampeonato } from '../models/campeonato.models';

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
    ativo: true,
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
        return of(filtrados);
      }),
    );
  }

  cadastrar(payload: CampeonatoRequest): Observable<Campeonato> {
    return this.http.post<Campeonato>(this.baseUrl, payload);
  }
}
