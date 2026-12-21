package br.com.projetovolei.material.domain.dto;

public record ResumoEstoqueMateriaisDto(
        long totalTipos,
        long totalItens,
        long totalDisponiveis,
        long totalEmManutencaoOuDesgastados
) {
}
