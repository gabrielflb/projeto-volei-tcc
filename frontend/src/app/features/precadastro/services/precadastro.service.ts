import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, from, switchMap } from 'rxjs';
import { API_CONFIG } from '../../../core/config/api.config';
import {
  RSA_ENCRYPTION_HEADER,
  RSA_ENCRYPTION_SCHEME,
  RsaCryptoService,
} from '../../../core/services/rsa-crypto.service';
import {
  CodigoCadastroResponse,
  FichaCadastroRequest,
  FichaCadastroResponse,
  ValidacaoCodigoResponse,
} from '../models/precadastro.models';

@Injectable({
  providedIn: 'root',
})
export class PreCadastroService {
  private readonly http = inject(HttpClient);
  private readonly rsaCrypto = inject(RsaCryptoService);
  private readonly baseUrl = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.preCadastros}`;
  private readonly publicBaseUrl = `${this.baseUrl}/publico`;

  gerarCodigo(categoriaSugerida?: string): Observable<CodigoCadastroResponse> {
    return this.http.post<CodigoCadastroResponse>(`${this.baseUrl}/codigos`, {
      categoriaSugerida: categoriaSugerida || null,
    });
  }

  listarFichasPendentes(): Observable<FichaCadastroResponse[]> {
    return this.http.get<FichaCadastroResponse[]>(`${this.baseUrl}/fichas`, {
      params: { status: 'PENDENTE' },
    });
  }

  aprovarFicha(id: number): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/fichas/${id}/aprovar`, {});
  }

  rejeitarFicha(id: number, motivoRejeicao: string): Observable<FichaCadastroResponse> {
    return this.http.post<FichaCadastroResponse>(`${this.baseUrl}/fichas/${id}/rejeitar`, {
      motivoRejeicao,
    });
  }

  validarCodigo(codigo: string): Observable<ValidacaoCodigoResponse> {
    return this.http.get<ValidacaoCodigoResponse>(
      `${this.publicBaseUrl}/validar/${encodeURIComponent(codigo.trim())}`,
    );
  }

  enviarFicha(
    codigo: string,
    dados: FichaCadastroRequest,
    foto: File | null,
  ): Observable<FichaCadastroResponse> {
    const payloadLimpo = {
      ...dados,
      divisaoTurma: dados.divisaoTurma || null,
      generoTurma: dados.generoTurma || null,
      cpf: dados.cpf?.trim() || null,
      telefone: dados.telefone?.trim() || null,
      email: dados.email?.trim() || null,
      endereco: dados.endereco?.trim() || null,
      senha: dados.senha?.trim() || null,
      responsavel: dados.responsavel?.trim() || null,
      categoria: dados.categoria?.trim() || null,
    };

    return from(this.rsaCrypto.encryptJsonPayload(payloadLimpo)).pipe(
      switchMap((envelopeCriptografado) => {
        const formData = new FormData();
        formData.append(
          'dados',
          new Blob([JSON.stringify(envelopeCriptografado)], { type: 'application/json' }),
        );

        if (foto) {
          formData.append('foto', foto);
        }

        const headers = new HttpHeaders({
          [RSA_ENCRYPTION_HEADER]: RSA_ENCRYPTION_SCHEME,
        });

        return this.http.post<FichaCadastroResponse>(
          `${this.publicBaseUrl}/${encodeURIComponent(codigo.trim())}`,
          formData,
          { headers },
        );
      }),
    );
  }
}
