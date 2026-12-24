import { DivisaoTurma, GeneroTurma } from '../../precadastro/models/precadastro.models';

export interface CampeonatoJogado {
  participacaoId: number;
  campeonatoId: number;
  campeonatoNome: string;
  local: string | null;
  dataInicio: string;
  dataFim: string | null;
  divisaoTurma: DivisaoTurma | null;
  generoTurma: GeneroTurma | 'MISTO' | null;
  colocacaoEquipe?: number | null;
  posicaoJogada: string | null;
  resultado: string | null;
  observacao: string | null;
}

export interface AlunoPerfil {
  id: number;
  nome: string;
  dataNascimento: string;
  idade: number | null;
  cpf: string | null;
  telefone: string | null;
  email: string | null;
  endereco: string | null;
  responsavel: string | null;
  categoria: string | null;
  divisaoTurma: DivisaoTurma | null;
  generoTurma: GeneroTurma | null;
  ativo: boolean;
  dataCadastro: string;
  professorResponsavelId: number | null;
  professorResponsavelNome: string | null;
  possuiFoto: boolean;
  fotoUrl: string | null;
  campeonatosJogados: CampeonatoJogado[];
}

export interface AtualizarMeuPerfilRequest {
  endereco: string | null;
  email: string | null;
  telefone: string | null;
}
