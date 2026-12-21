export interface Noticia {
  id: number;
  titulo: string;
  resumo: string;
  conteudo: string;
  categoria: string;
  imagemUrl?: string | null;
  destaque: boolean;
  publicada: boolean;
  publicadaEm: string;
  atualizadaEm?: string | null;
  autorId?: number;
  autorNome: string;
}

export interface NoticiaRequest {
  titulo: string;
  resumo: string;
  conteudo: string;
  categoria: string;
  imagemUrl?: string | null;
  destaque: boolean;
}

export const NOTICIA_CATEGORIAS = [
  'Todas',
  'Campeonatos',
  'Treinos',
  'Comunicados',
  'Conquistas',
] as const;
