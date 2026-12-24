import { DivisaoTurma, GeneroTurma } from '../../precadastro/models/precadastro.models';

export type StatusPresenca = 'PRESENTE' | 'ATRASO' | 'FALTA' | 'FALTA_JUSTIFICADA';
export type GeneroTurmaAula = GeneroTurma | 'MISTO';

export interface FrequenciaRegistro {
  id: number;
  aulaId?: number | null;
  alunoId: number;
  alunoNome: string;
  alunoCategoria: string | null;
  alunoOutraTurma?: boolean;
  professorResponsavelId: number;
  professorResponsavelNome: string;
  dataTreino: string;
  status: StatusPresenca;
  observacao: string | null;
  dataRegistro: string;
}

export interface ConvidadoAulaItem {
  id?: number;
  localId: string;
  nome: string;
  telefone: string | null;
  observacao: string | null;
  presente: boolean;
}

export interface ItemPresencaAulaRequest {
  alunoId: number;
  status: StatusPresenca;
  alunoOutraTurma: boolean;
  observacao?: string | null;
}

export interface ConvidadoAulaRequest {
  nome: string;
  telefone?: string | null;
  observacao?: string | null;
  presente: boolean;
}

export interface LancarAulaChamadaRequest {
  titulo: string;
  dataAula: string;
  divisaoTurma: DivisaoTurma;
  generoTurma: GeneroTurmaAula;
  observacao?: string | null;
  registros: ItemPresencaAulaRequest[];
  convidados: ConvidadoAulaRequest[];
}

export interface ConvidadoAulaResponse {
  id: number;
  nome: string;
  telefone: string | null;
  observacao: string | null;
  presente: boolean;
}

export interface AulaChamadaResponse {
  id: number;
  titulo: string;
  dataAula: string;
  divisaoTurma: DivisaoTurma;
  generoTurma: GeneroTurmaAula;
  observacao: string | null;
  professorResponsavelId: number | null;
  professorResponsavelNome: string | null;
  totalPresentes: number;
  totalFaltas: number;
  totalOutraTurma: number;
  totalConvidados: number;
  registros: FrequenciaRegistro[];
  convidados: ConvidadoAulaResponse[];
  dataCriacao: string;
}

export const DIVISOES_TURMA_OPCOES: { valor: DivisaoTurma; label: string }[] = [
  { valor: 'INICIANTES', label: 'Iniciantes' },
  { valor: 'INTERMEDIARIOS', label: 'Intermediários' },
  { valor: 'AVANCADOS', label: 'Avançados' },
];

export const GENEROS_TURMA_OPCOES: { valor: GeneroTurmaAula; label: string }[] = [
  { valor: 'FEMININO', label: 'Feminino' },
  { valor: 'MASCULINO', label: 'Masculino' },
  { valor: 'MISTO', label: 'Misto (Todas)' },
];

export interface ResumoFrequenciaAluno {
  alunoId: number;
  alunoNome: string;
  categoria: string;
  ativo: boolean;
  totalTreinos: number;
  presentes: number;
  atrasos: number;
  faltas: number;
  faltasJustificadas: number;
  percentualPresenca: number;
  ultimaPresenca: string | null;
}

export interface PeriodoOpcao {
  dias: number;
  label: string;
}

export const PERIODOS_FREQUENCIA: PeriodoOpcao[] = [
  { dias: 30, label: '30 dias' },
  { dias: 90, label: '90 dias' },
  { dias: 180, label: '6 meses' },
  { dias: 365, label: '1 ano' },
];
