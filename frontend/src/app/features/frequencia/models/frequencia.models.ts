export type StatusPresenca = 'PRESENTE' | 'ATRASO' | 'FALTA' | 'FALTA_JUSTIFICADA';

export interface FrequenciaRegistro {
  id: number;
  alunoId: number;
  alunoNome: string;
  alunoCategoria: string | null;
  professorResponsavelId: number;
  professorResponsavelNome: string;
  dataTreino: string;
  status: StatusPresenca;
  observacao: string | null;
  dataRegistro: string;
}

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
