import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin } from 'rxjs';
import { API_CONFIG } from '../../../core/config/api.config';
import { FrequenciaRegistro, ResumoFrequenciaAluno } from '../models/frequencia.models';

export interface FrequenciaAlunoDados {
  resumo: ResumoFrequenciaAluno;
  historico: FrequenciaRegistro[];
}

@Injectable({
  providedIn: 'root',
})
export class FrequenciaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.frequencias}`;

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
