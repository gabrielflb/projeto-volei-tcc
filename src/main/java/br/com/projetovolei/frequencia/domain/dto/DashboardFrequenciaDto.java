package br.com.projetovolei.frequencia.domain.dto;

import java.time.LocalDate;
import java.util.List;

public record DashboardFrequenciaDto(
        LocalDate dataInicio,
        LocalDate dataFim,
        String categoriaFiltro,
        long alunosAtivos,
        long totalDiasComTreino,
        long totalRegistros,
        long totalPresencas,
        long totalAtrasos,
        long totalFaltas,
        long totalFaltasJustificadas,
        double percentualPresencaGeral,
        List<FrequenciaDiariaDto> evolucaoDiaria,
        List<FrequenciaPorCategoriaDto> resumoPorCategoria
) {
}
