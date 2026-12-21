import { DivisaoTurma, GeneroTurma } from '../../precadastro/models/precadastro.models';

export type GeneroCampeonato = GeneroTurma | 'MISTO';

export interface NotificacaoCampeonatoResultado {
  totalDestinatarios: number;
  emailsEnviados: number;
  whatsappEnviados: number;
  falhas: number;
  detalhes: string[];
}

export interface Campeonato {
  id: number;
  nome: string;
  descricao: string | null;
  local: string | null;
  dataInicio: string;
  dataFim: string | null;
  idadeMinima: number | null;
  idadeMaxima: number | null;
  divisaoTurma: DivisaoTurma | null;
  generoTurma: GeneroCampeonato | null;
  ativo: boolean;
  professorResponsavelId: number;
  professorResponsavelNome: string;
  totalParticipantes: number;
  resumoNotificacao?: NotificacaoCampeonatoResultado | null;
}

export interface CampeonatoRequest {
  nome: string;
  descricao?: string | null;
  local?: string | null;
  dataInicio: string;
  dataFim?: string | null;
  idadeMinima?: number | null;
  idadeMaxima?: number | null;
  divisaoTurma?: DivisaoTurma | null;
  generoTurma?: GeneroCampeonato | null;
  notificarParticipantes: boolean;
}
