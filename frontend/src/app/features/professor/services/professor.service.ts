import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of } from 'rxjs';
import { API_CONFIG } from '../../../core/config/api.config';
import { PROFESSORES_MOCK } from '../../../core/mocks/vpv-mock-data';
import { ProfessorResumo } from '../models/professor.models';

@Injectable({
  providedIn: 'root',
})
export class ProfessorService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.professores}`;

  listarTodos(): Observable<ProfessorResumo[]> {
    return this.http.get<ProfessorResumo[]>(this.baseUrl).pipe(
      catchError(() => of(PROFESSORES_MOCK)),
    );
  }

  buscarMeuPerfil(): Observable<ProfessorResumo> {
    return this.http.get<ProfessorResumo>(`${this.baseUrl}/me`).pipe(
      catchError(() => of(PROFESSORES_MOCK[0])),
    );
  }
}
