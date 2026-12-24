package br.com.projetovolei.relatorio.domain.dto;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;

import java.time.LocalDate;
import java.util.List;

public record RelatorioPresencaDto(
        LocalDate dataInicio,
        LocalDate dataFim,
        DivisaoTurma divisaoTurma,
        GeneroTurma generoTurma,
        long totalRegistros,
        long totalPresentes,
        long totalAtrasos,
        long totalFaltas,
        long totalFaltasJustificadas,
        double percentualPresencaGeral,
        long totalAulasLancadas,
        long totalParticipacoesOutraTurma,
        long totalConvidadosPresentes,
        List<ResumoPresencaAlunoRelatorio> porAluno,
        List<ResumoAulaRelatorio> aulas
) {
    public record ResumoPresencaAlunoRelatorio(
            Long alunoId,
            String alunoNome,
            DivisaoTurma divisaoTurma,
            GeneroTurma generoTurma,
            long totalTreinos,
            long presentes,
            long atrasos,
            long faltas,
            long faltasJustificadas,
            double percentualPresenca
    ) {}

    public record ResumoAulaRelatorio(
            Long aulaId,
            String titulo,
            LocalDate dataAula,
            DivisaoTurma divisaoTurma,
            GeneroTurma generoTurma,
            long presentes,
            long faltas,
            long outraTurma,
            long convidadosPresentes
    ) {}
}
