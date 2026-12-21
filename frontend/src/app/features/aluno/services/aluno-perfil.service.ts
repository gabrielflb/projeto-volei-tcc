import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of } from 'rxjs';
import { API_CONFIG } from '../../../core/config/api.config';
import { ALUNOS_MOCK } from '../../../core/mocks/vpv-mock-data';
import { AlunoPerfil, AtualizarMeuPerfilRequest } from '../models/aluno.models';

@Injectable({
  providedIn: 'root',
})
export class AlunoPerfilService {
  private readonly http = inject(HttpClient);
  private readonly alunosUrl = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.alunos}`;
  private readonly baseUrl = `${this.alunosUrl}/meu-perfil`;

  buscarMeuPerfil(): Observable<AlunoPerfil> {
    return this.http.get<AlunoPerfil>(this.baseUrl);
  }

  listarTodos(): Observable<AlunoPerfil[]> {
    return this.http.get<AlunoPerfil[]>(this.alunosUrl).pipe(
      catchError(() => of(ALUNOS_MOCK)),
    );
  }

  buscarPorId(id: number): Observable<AlunoPerfil> {
    return this.http.get<AlunoPerfil>(`${this.alunosUrl}/${id}`).pipe(
      catchError(() => {
        const mock = ALUNOS_MOCK.find((a) => a.id === id) ?? ALUNOS_MOCK[0];
        return of(mock);
      }),
    );
  }

  buscarFotoPorId(id: number): Observable<Blob> {
    return this.http.get(`${this.alunosUrl}/${id}/foto`, { responseType: 'blob' });
  }

  atualizarMeuPerfil(payload: AtualizarMeuPerfilRequest): Observable<AlunoPerfil> {
    return this.http.put<AlunoPerfil>(this.baseUrl, payload);
  }

  atualizarMinhaFoto(foto: File): Observable<AlunoPerfil> {
    const formData = new FormData();
    formData.append('foto', foto);
    return this.http.put<AlunoPerfil>(`${this.baseUrl}/foto`, formData);
  }

  buscarMinhaFoto(): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/foto`, { responseType: 'blob' });
  }
}
