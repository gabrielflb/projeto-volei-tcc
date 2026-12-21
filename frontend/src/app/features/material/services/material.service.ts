import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, of } from 'rxjs';
import { API_CONFIG } from '../../../core/config/api.config';
import {
  CategoriaMaterial,
  EstadoConservacaoMaterial,
  Material,
  MaterialRequest,
} from '../models/material.models';

const MATERIAIS_MOCK: Material[] = [
  {
    id: 1,
    nome: 'Bola de Vôlei Oficial Mikasa V200W',
    categoria: 'BOLA',
    quantidadeTotal: 18,
    quantidadeDisponivel: 16,
    estadoConservacao: 'BOM',
    tamanho: 'Oficial 5',
    marca: 'Mikasa',
    localArmazenamento: 'Depósito Quadra 1',
    observacao: '2 bolas separadas para calibragem.',
    ativo: true,
    professorResponsavelId: 3,
    professorResponsavelNome: 'Prof. Roberto Silva',
    dataCadastro: '2026-10-05T10:00:00',
  },
  {
    id: 2,
    nome: 'Rede Oficial de Vôlei 9,5m Fio 2mm',
    categoria: 'REDE',
    quantidadeTotal: 4,
    quantidadeDisponivel: 3,
    estadoConservacao: 'BOM',
    tamanho: '9,5m x 1,0m',
    marca: 'Gismar',
    localArmazenamento: 'Armário Equipamentos A',
    observacao: '1 rede com faixa superior em reparo.',
    ativo: true,
    professorResponsavelId: 2,
    professorResponsavelNome: 'Profa. Ana Paula Mendes',
    dataCadastro: '2026-10-05T10:15:00',
  },
  {
    id: 3,
    nome: 'Carrinho Dobrável Porta-Bolas',
    categoria: 'CARRINHO',
    quantidadeTotal: 3,
    quantidadeDisponivel: 3,
    estadoConservacao: 'NOVO',
    tamanho: 'Capacidade 24 bolas',
    marca: 'Penalty',
    localArmazenamento: 'Depósito Quadra 1',
    observacao: 'Rodízios revisados.',
    ativo: true,
    professorResponsavelId: 3,
    professorResponsavelNome: 'Prof. Roberto Silva',
    dataCadastro: '2026-10-12T09:00:00',
  },
  {
    id: 4,
    nome: 'Par de Antenas Oficiais em Fibra de Vidro',
    categoria: 'ANTENA',
    quantidadeTotal: 4,
    quantidadeDisponivel: 4,
    estadoConservacao: 'NOVO',
    tamanho: '1,80m',
    marca: 'Kagiva',
    localArmazenamento: 'Armário Equipamentos A',
    observacao: 'Acompanha bolsa protetora e suporte de velcro.',
    ativo: true,
    professorResponsavelId: 2,
    professorResponsavelNome: 'Profa. Ana Paula Mendes',
    dataCadastro: '2026-10-12T09:10:00',
  },
  {
    id: 5,
    nome: 'Uniforme Completo VPV (Camisa + Short)',
    categoria: 'UNIFORME',
    quantidadeTotal: 30,
    quantidadeDisponivel: 26,
    estadoConservacao: 'BOM',
    tamanho: 'P / M / G',
    marca: 'VPV Oficial',
    localArmazenamento: 'Sala da Coordenação',
    observacao: 'Kit cor abóbora e branco para jogos e campeonatos.',
    ativo: true,
    professorResponsavelId: 2,
    professorResponsavelNome: 'Profa. Ana Paula Mendes',
    dataCadastro: '2026-11-01T14:00:00',
  },
];

@Injectable({
  providedIn: 'root',
})
export class MaterialService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.materiais}`;

  listar(filtros?: {
    categoria?: CategoriaMaterial | '' | null;
    estado?: EstadoConservacaoMaterial | '' | null;
    busca?: string | null;
  }): Observable<Material[]> {
    let params = new HttpParams();
    if (filtros?.categoria) {
      params = params.set('categoria', filtros.categoria);
    }
    if (filtros?.estado) {
      params = params.set('estado', filtros.estado);
    }
    if (filtros?.busca?.trim()) {
      params = params.set('busca', filtros.busca.trim());
    }

    return this.http.get<Material[]>(this.baseUrl, { params }).pipe(
      catchError(() => of(MATERIAIS_MOCK)),
    );
  }

  cadastrar(payload: MaterialRequest): Observable<Material> {
    return this.http.post<Material>(this.baseUrl, payload);
  }

  atualizar(id: number, payload: MaterialRequest): Observable<Material> {
    return this.http.put<Material>(`${this.baseUrl}/${id}`, payload);
  }

  remover(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
