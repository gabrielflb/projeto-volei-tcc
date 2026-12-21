export type DivisaoTurma = 'INICIANTES' | 'INTERMEDIARIOS' | 'AVANCADOS';
export type GeneroTurma = 'FEMININO' | 'MASCULINO';

export interface ValidacaoCodigoResponse {
  codigo: string;
  valido: boolean;
  mensagem: string;
  expiraEm: string | null;
  categoriaSugerida: string | null;
  professorNome: string | null;
}

export interface FichaCadastroRequest {
  nome: string;
  dataNascimento: string;
  cpf?: string;
  telefone?: string;
  email?: string;
  endereco?: string;
  senha?: string;
  responsavel?: string;
  categoria?: string;
  divisaoTurma?: DivisaoTurma | '';
  generoTurma?: GeneroTurma | '';
}

export interface FichaCadastroResponse {
  id: number;
  codigoUtilizado: string;
  nome: string;
  dataNascimento?: string;
  cpf?: string | null;
  telefone?: string | null;
  email?: string | null;
  endereco?: string | null;
  categoria?: string | null;
  divisaoTurma?: DivisaoTurma | null;
  generoTurma?: GeneroTurma | null;
  status: 'PENDENTE' | 'APROVADA' | 'REJEITADA' | string;
  possuiFoto: boolean;
  enviadoEm?: string;
}

export interface CodigoCadastroResponse {
  id: number;
  codigo: string;
  expiraEm: string;
  usado: boolean;
  revogado: boolean;
  valido: boolean;
}
