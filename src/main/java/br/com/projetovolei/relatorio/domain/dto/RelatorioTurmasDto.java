package br.com.projetovolei.relatorio.domain.dto;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;

import java.util.List;

public record RelatorioTurmasDto(
        long totalTurmas,
        long totalAlunos,
        long totalAlunosAtivos,
        long totalFeminino,
        long totalMasculino,
        List<DistribuicaoItemDto> porDivisao,
        List<DistribuicaoItemDto> porGenero,
        List<ResumoTurmaRelatorio> turmas
) {
    public record ResumoTurmaRelatorio(
            String chaveTurma,
            DivisaoTurma divisaoTurma,
            GeneroTurma generoTurma,
            long totalAlunos,
            long alunosAtivos,
            double mediaIdade,
            double percentualTotal,
            List<String> nomesAlunos
    ) {}
}
