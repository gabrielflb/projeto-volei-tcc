package br.com.projetovolei.frequencia.domain.dto;

import java.time.LocalDate;

public record FrequenciaDiariaDto(
        LocalDate dataTreino,
        long totalRegistros,
        long presentes,
        long atrasos,
        long faltas,
        long faltasJustificadas,
        double percentualPresenca
) {
}
