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
  colocacaoEquipe?: number | null;
  resultadoEquipe?: string | null;
  observacaoResultado?: string | null;
  dataResultado?: string | null;
  professorResponsavelId: number;
  professorResponsavelNome: string;
  totalParticipantes: number;
  resumoNotificacao?: NotificacaoCampeonatoResultado | null;
}

export interface LancarResultadoCampeonatoRequest {
  colocacaoEquipe: number | null;
  resultadoEquipe: string;
  observacaoResultado?: string | null;
  encerrarCampeonato: boolean;
  participantesIds?: number[];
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
