export type CategoriaMaterial =
  | 'BOLA'
  | 'REDE'
  | 'CARRINHO'
  | 'ANTENA'
  | 'UNIFORME'
  | 'OUTRO';

export type EstadoConservacaoMaterial =
  | 'NOVO'
  | 'BOM'
  | 'DESGASTADO'
  | 'MANUTENCAO'
  | 'INUTILIZADO';

export interface Material {
  id: number;
  nome: string;
  categoria: CategoriaMaterial;
  quantidadeTotal: number;
  quantidadeDisponivel: number;
  estadoConservacao: EstadoConservacaoMaterial;
  tamanho: string | null;
  marca: string | null;
  localArmazenamento: string | null;
  observacao: string | null;
  ativo: boolean;
  professorResponsavelId: number;
  professorResponsavelNome: string;
  dataCadastro: string;
  dataAtualizacao?: string | null;
}

export interface MaterialRequest {
  nome: string;
  categoria: CategoriaMaterial;
  quantidadeTotal: number;
  quantidadeDisponivel: number;
  estadoConservacao: EstadoConservacaoMaterial;
  tamanho?: string | null;
  marca?: string | null;
  localArmazenamento?: string | null;
  observacao?: string | null;
}

export const CATEGORIAS_MATERIAL: ReadonlyArray<{ valor: CategoriaMaterial; label: string }> = [
  { valor: 'BOLA', label: 'Bola' },
  { valor: 'REDE', label: 'Rede' },
  { valor: 'CARRINHO', label: 'Carrinho' },
  { valor: 'ANTENA', label: 'Antena' },
  { valor: 'UNIFORME', label: 'Uniforme' },
  { valor: 'OUTRO', label: 'Outro' },
];

export const ESTADOS_CONSERVACAO: ReadonlyArray<{ valor: EstadoConservacaoMaterial; label: string }> = [
  { valor: 'NOVO', label: 'Novo' },
  { valor: 'BOM', label: 'Bom' },
  { valor: 'DESGASTADO', label: 'Desgastado' },
  { valor: 'MANUTENCAO', label: 'Em manutenção' },
  { valor: 'INUTILIZADO', label: 'Inutilizado' },
];
