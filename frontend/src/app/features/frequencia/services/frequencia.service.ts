import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, forkJoin, of, tap } from 'rxjs';
import { API_CONFIG } from '../../../core/config/api.config';
import { DivisaoTurma } from '../../precadastro/models/precadastro.models';
import {
  AulaChamadaResponse,
  FrequenciaRegistro,
  GeneroTurmaAula,
  LancarAulaChamadaRequest,
  ResumoFrequenciaAluno,
} from '../models/frequencia.models';

export interface FrequenciaAlunoDados {
  resumo: ResumoFrequenciaAluno;
  historico: FrequenciaRegistro[];
}

const AULAS_MOCK_STORAGE_KEY = 'vpv_aulas_chamada_demo_v1';

@Injectable({
  providedIn: 'root',
})
export class FrequenciaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.frequencias}`;

  readonly modoOfflineAulas = signal<boolean>(false);

  carregarMinhaFrequencia(dias: number): Observable<FrequenciaAlunoDados> {
    const params = this.criarParamsPeriodo(dias);

    return forkJoin({
      resumo: this.http.get<ResumoFrequenciaAluno>(`${this.baseUrl}/minha/resumo`, { params }),
      historico: this.http.get<FrequenciaRegistro[]>(`${this.baseUrl}/minha/historico`, { params }),
    });
  }

  carregarFrequenciaPorAluno(alunoId: number, dias: number): Observable<FrequenciaAlunoDados> {
    const params = this.criarParamsPeriodo(dias);

    return forkJoin({
      resumo: this.http.get<ResumoFrequenciaAluno>(`${this.baseUrl}/aluno/${alunoId}/resumo`, {
        params,
      }),
      historico: this.http.get<FrequenciaRegistro[]>(`${this.baseUrl}/aluno/${alunoId}`, {
        params,
      }),
    });
  }

  lancarAulaChamada(payload: LancarAulaChamadaRequest): Observable<AulaChamadaResponse> {
    return this.http.post<AulaChamadaResponse>(`${this.baseUrl}/aulas`, payload).pipe(
      tap(() => this.modoOfflineAulas.set(false)),
      catchError(() => {
        this.modoOfflineAulas.set(true);
        const simulada = this.salvarAulaDemoLocal(payload);
        return of(simulada);
      }),
    );
  }

  listarAulasChamada(
    divisaoTurma?: DivisaoTurma | null,
    generoTurma?: GeneroTurmaAula | null,
  ): Observable<AulaChamadaResponse[]> {
    let params = new HttpParams();
    if (divisaoTurma) {
      params = params.set('divisaoTurma', divisaoTurma);
    }
    if (generoTurma) {
      params = params.set('generoTurma', generoTurma);
    }

    return this.http.get<AulaChamadaResponse[]>(`${this.baseUrl}/aulas`, { params }).pipe(
      tap(() => this.modoOfflineAulas.set(false)),
      catchError(() => {
        this.modoOfflineAulas.set(true);
        const locais = this.lerAulasDemoLocais().filter((aula) => {
          const okDiv = !divisaoTurma || aula.divisaoTurma === divisaoTurma;
          const okGen = !generoTurma || aula.generoTurma === generoTurma;
          return okDiv && okGen;
        });
        return of(locais);
      }),
    );
  }

  private salvarAulaDemoLocal(payload: LancarAulaChamadaRequest): AulaChamadaResponse {
    const atuais = this.lerAulasDemoLocais();
    const presentes = payload.registros.filter(
      (r) => r.status === 'PRESENTE' || r.status === 'ATRASO',
    ).length;
    const faltas = payload.registros.length - presentes;
    const outraTurma = payload.registros.filter((r) => r.alunoOutraTurma).length;
    const convidadosPresentes = payload.convidados.filter((c) => c.presente).length;

    const novaAula: AulaChamadaResponse = {
      id: Date.now(),
      titulo: payload.titulo,
      dataAula: payload.dataAula,
      divisaoTurma: payload.divisaoTurma,
      generoTurma: payload.generoTurma,
      observacao: payload.observacao ?? null,
      professorResponsavelId: 1,
      professorResponsavelNome: 'Prof. Carlos Eduardo (Master)',
      totalPresentes: presentes,
      totalFaltas: faltas,
      totalOutraTurma: outraTurma,
      totalConvidados: convidadosPresentes,
      registros: [],
      convidados: payload.convidados.map((c, idx) => ({
        id: idx + 1,
        nome: c.nome,
        telefone: c.telefone ?? null,
        observacao: c.observacao ?? null,
        presente: c.presente,
      })),
      dataCriacao: new Date().toISOString(),
    };

    const atualizadas = [novaAula, ...atuais].slice(0, 25);
    try {
      localStorage.setItem(AULAS_MOCK_STORAGE_KEY, JSON.stringify(atualizadas));
    } catch {
      // ignora restrições de storage
    }
    return novaAula;
  }

  private lerAulasDemoLocais(): AulaChamadaResponse[] {
    try {
      const raw = localStorage.getItem(AULAS_MOCK_STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as AulaChamadaResponse[];
      }
    } catch {
      // fallback padrão
    }
    return [];
  }

  private criarParamsPeriodo(dias: number): HttpParams {
    const fim = new Date();
    const inicio = new Date();
    inicio.setDate(fim.getDate() - dias);

    return new HttpParams()
      .set('dataInicio', this.formatarIsoDate(inicio))
      .set('dataFim', this.formatarIsoDate(fim));
  }

  private formatarIsoDate(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  }
}
