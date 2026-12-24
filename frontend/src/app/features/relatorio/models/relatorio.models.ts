import { CategoriaMaterial, EstadoConservacaoMaterial } from '../../material/models/material.models';
import { DivisaoTurma, GeneroTurma } from '../../precadastro/models/precadastro.models';

export type GeneroRelatorio = GeneroTurma | 'MISTO';
export type AbaRelatorio = 'presenca' | 'campeonatos' | 'materiais' | 'idade' | 'turmas';

export interface DistribuicaoItem {
  label: string;
  quantidade: number;
  percentual: number;
}

export interface ResumoPresencaAlunoRelatorio {
  alunoId: number;
  alunoNome: string;
  divisaoTurma: DivisaoTurma | null;
  generoTurma: GeneroRelatorio | null;
  totalTreinos: number;
  presentes: number;
  atrasos: number;
  faltas: number;
  faltasJustificadas: number;
  percentualPresenca: number;
}

export interface ResumoAulaRelatorio {
  aulaId: number;
  titulo: string;
  dataAula: string;
  divisaoTurma: DivisaoTurma;
  generoTurma: GeneroRelatorio;
  presentes: number;
  faltas: number;
  outraTurma: number;
  convidadosPresentes: number;
}

export interface RelatorioPresenca {
  dataInicio: string;
  dataFim: string;
  divisaoTurma: DivisaoTurma | null;
  generoTurma: GeneroRelatorio | null;
  totalRegistros: number;
  totalPresentes: number;
  totalAtrasos: number;
  totalFaltas: number;
  totalFaltasJustificadas: number;
  percentualPresencaGeral: number;
  totalAulasLancadas: number;
  totalParticipacoesOutraTurma: number;
  totalConvidadosPresentes: number;
  porAluno: ResumoPresencaAlunoRelatorio[];
  aulas: ResumoAulaRelatorio[];
}

export interface ItemCampeonatoRelatorio {
  id: number;
  nome: string;
  local: string | null;
  dataInicio: string;
  dataFim: string | null;
  divisaoTurma: DivisaoTurma | null;
  generoTurma: GeneroRelatorio | null;
  idadeMinima: number | null;
  idadeMaxima: number | null;
  totalParticipantes: number;
  ativo: boolean;
}

export interface RelatorioCampeonato {
  totalCampeonatos: number;
  totalAtivos: number;
  totalParticipacoes: number;
  mediaParticipantesPorCampeonato: number;
  porDivisao: DistribuicaoItem[];
  porGenero: DistribuicaoItem[];
  campeonatos: ItemCampeonatoRelatorio[];
}

export interface ItemMaterialRelatorio {
  id: number;
  nome: string;
  categoria: CategoriaMaterial;
  estadoConservacao: EstadoConservacaoMaterial;
  quantidadeTotal: number;
  quantidadeDisponivel: number;
  tamanho: string | null;
  marca: string | null;
  localArmazenamento: string | null;
}

export interface RelatorioMaterial {
  totalItensCadastrados: number;
  totalUnidades: number;
  totalDisponiveis: number;
  totalIndisponiveis: number;
  itensAtencaoManutencao: number;
  taxaDisponibilidade: number;
  porCategoria: DistribuicaoItem[];
  porEstadoConservacao: DistribuicaoItem[];
  materiais: ItemMaterialRelatorio[];
}

export interface ItemAlunoIdadeRelatorio {
  id: number;
  nome: string;
  dataNascimento: string | null;
  idade: number | null;
  faixaEtaria: string;
  divisaoTurma: DivisaoTurma | null;
  generoTurma: GeneroRelatorio | null;
  categoria: string | null;
  ativo: boolean;
}

export interface RelatorioAlunosIdade {
  totalAlunos: number;
  mediaIdade: number;
  menorIdade: number | null;
  maiorIdade: number | null;
  porFaixaEtaria: DistribuicaoItem[];
  alunos: ItemAlunoIdadeRelatorio[];
}

export interface ResumoTurmaRelatorio {
  chaveTurma: string;
  divisaoTurma: DivisaoTurma | null;
  generoTurma: GeneroRelatorio | null;
  totalAlunos: number;
  alunosAtivos: number;
  mediaIdade: number;
  percentualTotal: number;
  nomesAlunos: string[];
}

export interface RelatorioTurmas {
  totalTurmas: number;
  totalAlunos: number;
  totalAlunosAtivos: number;
  totalFeminino: number;
  totalMasculino: number;
  porDivisao: DistribuicaoItem[];
  porGenero: DistribuicaoItem[];
  turmas: ResumoTurmaRelatorio[];
}
