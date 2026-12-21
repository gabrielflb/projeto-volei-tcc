package br.com.projetovolei.frequencia.domain.dto;

public record FrequenciaPorCategoriaDto(
        String categoria,
        long totalRegistros,
        long presentes,
        long atrasos,
        long faltas,
        long faltasJustificadas,
        double percentualPresenca
) {
}
