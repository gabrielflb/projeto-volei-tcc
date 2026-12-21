package br.com.projetovolei.frequencia.domain.dto;

import java.time.LocalDate;

public record ResumoFrequenciaAlunoDto(
        Long alunoId,
        String alunoNome,
        String categoria,
        Boolean ativo,
        long totalTreinos,
        long presentes,
        long atrasos,
        long faltas,
        long faltasJustificadas,
        double percentualPresenca,
        LocalDate ultimaPresenca
) {
}
