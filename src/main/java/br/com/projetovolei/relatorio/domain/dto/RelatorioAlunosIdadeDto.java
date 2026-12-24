package br.com.projetovolei.relatorio.domain.dto;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;

import java.time.LocalDate;
import java.util.List;

public record RelatorioAlunosIdadeDto(
        long totalAlunos,
        double mediaIdade,
        Integer menorIdade,
        Integer maiorIdade,
        List<DistribuicaoItemDto> porFaixaEtaria,
        List<ItemAlunoIdadeRelatorio> alunos
) {
    public record ItemAlunoIdadeRelatorio(
            Long id,
            String nome,
            LocalDate dataNascimento,
            Integer idade,
            String faixaEtaria,
            DivisaoTurma divisaoTurma,
            GeneroTurma generoTurma,
            String categoria,
            Boolean ativo
    ) {}
}
