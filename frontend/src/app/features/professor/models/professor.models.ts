export interface ProfessorResumo {
  id: number;
  usuarioId: number;
  nome: string;
  email: string;
  cpf: string | null;
  telefone: string | null;
  cref: string | null;
  especialidade: string | null;
  ativo: boolean;
}
