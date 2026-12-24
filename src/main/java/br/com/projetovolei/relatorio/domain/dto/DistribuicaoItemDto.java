package br.com.projetovolei.relatorio.domain.dto;

public record DistribuicaoItemDto(
        String label,
        long quantidade,
        double percentual
) {}
