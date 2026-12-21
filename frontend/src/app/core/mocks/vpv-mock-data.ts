import { AlunoPerfil } from '../../features/aluno/models/aluno.models';
import { FrequenciaRegistro, ResumoFrequenciaAluno } from '../../features/frequencia/models/frequencia.models';
import { ProfessorResumo } from '../../features/professor/models/professor.models';

export const PROFESSORES_MOCK: ProfessorResumo[] = [
  {
    id: 1,
    usuarioId: 1,
    nome: 'Prof. Carlos Eduardo (Master)',
    email: 'professor@projetovolei.com',
    cpf: '000.111.222-33',
    telefone: '(71) 99000-1100',
    cref: 'CREF 012345-G/BA',
    especialidade: 'Coordenação Geral de Vôlei',
    ativo: true,
  },
  {
    id: 2,
    usuarioId: 2,
    nome: 'Profa. Ana Paula Mendes',
    email: 'ana.paula@projetovolei.com',
    cpf: '111.222.333-44',
    telefone: '(71) 99111-2201',
    cref: 'CREF 024680-G/BA',
    especialidade: 'Turmas Femininas e Iniciação',
    ativo: true,
  },
  {
    id: 3,
    usuarioId: 3,
    nome: 'Prof. Roberto Silva',
    email: 'roberto.silva@projetovolei.com',
    cpf: '222.333.444-55',
    telefone: '(71) 99222-3302',
    cref: 'CREF 035791-G/BA',
    especialidade: 'Turmas Masculinas e Avançado',
    ativo: true,
  },
];

export const ALUNOS_MOCK: AlunoPerfil[] = [
  {
    id: 1,
    nome: 'Mariana Costa',
    dataNascimento: '2011-05-14',
    idade: 15,
    cpf: '301.402.503-01',
    telefone: '(71) 98811-1001',
    email: 'mariana.costa@vpv.org.br',
    endereco: 'Rua das Flores, 45 - Pituba, Salvador - BA',
    responsavel: 'Cláudia Costa',
    categoria: 'Sub-15',
    divisaoTurma: 'INTERMEDIARIOS',
    generoTurma: 'FEMININO',
    ativo: true,
    dataCadastro: '2026-09-10T14:00:00',
    professorResponsavelId: 2,
    professorResponsavelNome: 'Profa. Ana Paula Mendes',
    possuiFoto: false,
    fotoUrl: null,
    campeonatosJogados: [
      {
        participacaoId: 1,
        campeonatoId: 1,
        campeonatoNome: 'Copa VPV Juvenil Feminina',
        local: 'Ginásio Poliesportivo VPV - Quadra 1',
        dataInicio: '2026-11-27',
        dataFim: '2026-11-28',
        divisaoTurma: 'INTERMEDIARIOS',
        generoTurma: 'FEMININO',
        posicaoJogada: 'Levantadora',
        resultado: '1º Lugar',
        observacao: 'Destaque em saques e organização ofensiva.',
      },
    ],
  },
  {
    id: 2,
    nome: 'Lucas Ferreira',
    dataNascimento: '2009-09-22',
    idade: 17,
    cpf: '302.403.504-02',
    telefone: '(71) 98822-2002',
    email: 'lucas.ferreira@vpv.org.br',
    endereco: 'Av. Sete de Setembro, 310 - Barra, Salvador - BA',
    responsavel: 'Marcos Ferreira',
    categoria: 'Sub-17',
    divisaoTurma: 'AVANCADOS',
    generoTurma: 'MASCULINO',
    ativo: true,
    dataCadastro: '2026-08-15T10:30:00',
    professorResponsavelId: 3,
    professorResponsavelNome: 'Prof. Roberto Silva',
    possuiFoto: false,
    fotoUrl: null,
    campeonatosJogados: [
      {
        participacaoId: 2,
        campeonatoId: 2,
        campeonatoNome: 'Torneio Regional Avançado de Vôlei',
        local: 'Arena Esportiva Municipal',
        dataInicio: '2027-01-02',
        dataFim: '2027-01-03',
        divisaoTurma: 'AVANCADOS',
        generoTurma: 'MISTO',
        posicaoJogada: 'Ponteiro',
        resultado: 'Convocado',
        observacao: 'Equipe titular confirmada.',
      },
    ],
  },
  {
    id: 3,
    nome: 'Beatriz Almeida',
    dataNascimento: '2013-03-08',
    idade: 13,
    cpf: '303.404.505-03',
    telefone: '(71) 98833-3003',
    email: 'beatriz.almeida@vpv.org.br',
    endereco: 'Rua do Sol, 128 - Brotas, Salvador - BA',
    responsavel: 'Fernanda Almeida',
    categoria: 'Sub-13',
    divisaoTurma: 'INICIANTES',
    generoTurma: 'FEMININO',
    ativo: true,
    dataCadastro: '2026-10-01T09:15:00',
    professorResponsavelId: 2,
    professorResponsavelNome: 'Profa. Ana Paula Mendes',
    possuiFoto: false,
    fotoUrl: null,
    campeonatosJogados: [],
  },
  {
    id: 4,
    nome: 'Gabriel Santos',
    dataNascimento: '2011-11-19',
    idade: 15,
    cpf: '304.405.506-04',
    telefone: '(71) 98844-4004',
    email: 'gabriel.santos@vpv.org.br',
    endereco: 'Rua da Quadra, 88 - Itapuã, Salvador - BA',
    responsavel: 'Paulo Santos',
    categoria: 'Sub-15',
    divisaoTurma: 'INTERMEDIARIOS',
    generoTurma: 'MASCULINO',
    ativo: true,
    dataCadastro: '2026-09-20T16:00:00',
    professorResponsavelId: 3,
    professorResponsavelNome: 'Prof. Roberto Silva',
    possuiFoto: false,
    fotoUrl: null,
    campeonatosJogados: [],
  },
];

export function gerarFrequenciaMockPorAluno(aluno: AlunoPerfil): {
  resumo: ResumoFrequenciaAluno;
  historico: FrequenciaRegistro[];
} {
  const hoje = new Date();
  const diasAtras = [72, 65, 58, 50, 42, 35, 28, 21, 14, 9, 5, 2];
  const statusPadrao: Array<'PRESENTE' | 'ATRASO' | 'FALTA_JUSTIFICADA' | 'FALTA'> = [
    'PRESENTE',
    'PRESENTE',
    'ATRASO',
    'PRESENTE',
    'FALTA_JUSTIFICADA',
    'PRESENTE',
    'PRESENTE',
    'FALTA',
    'PRESENTE',
    'ATRASO',
    'PRESENTE',
    'PRESENTE',
  ];

  const historico: FrequenciaRegistro[] = diasAtras
    .map((dias, idx) => {
      const d = new Date(hoje);
      d.setDate(hoje.getDate() - dias);
      const iso = d.toISOString().slice(0, 10);
      const status = statusPadrao[(idx + aluno.id) % statusPadrao.length];
      return {
        id: aluno.id * 100 + idx,
        alunoId: aluno.id,
        alunoNome: aluno.nome,
        alunoCategoria: aluno.categoria,
        professorResponsavelId: aluno.professorResponsavelId ?? 1,
        professorResponsavelNome: aluno.professorResponsavelNome ?? 'Prof. Master VPV',
        dataTreino: iso,
        status,
        observacao:
          status === 'ATRASO'
            ? 'Chegou 10 min após o aquecimento.'
            : status === 'FALTA_JUSTIFICADA'
              ? 'Justificada pelo responsável.'
              : null,
        dataRegistro: d.toISOString(),
      };
    })
    .reverse();

  const presentes = historico.filter((h) => h.status === 'PRESENTE').length;
  const atrasos = historico.filter((h) => h.status === 'ATRASO').length;
  const faltas = historico.filter((h) => h.status === 'FALTA').length;
  const faltasJustificadas = historico.filter((h) => h.status === 'FALTA_JUSTIFICADA').length;
  const percentualPresenca =
    historico.length > 0 ? Math.round(((presentes + atrasos) * 1000) / historico.length) / 10 : 0;
  const ultima = historico.find((h) => h.status === 'PRESENTE' || h.status === 'ATRASO')?.dataTreino ?? null;

  return {
    resumo: {
      alunoId: aluno.id,
      alunoNome: aluno.nome,
      categoria: aluno.categoria ?? 'Sem categoria',
      ativo: aluno.ativo,
      totalTreinos: historico.length,
      presentes,
      atrasos,
      faltas,
      faltasJustificadas,
      percentualPresenca,
      ultimaPresenca: ultima,
    },
    historico,
  };
}
