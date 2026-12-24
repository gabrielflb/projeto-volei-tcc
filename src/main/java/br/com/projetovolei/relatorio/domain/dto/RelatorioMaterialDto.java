package br.com.projetovolei.relatorio.domain.dto;

import br.com.projetovolei.material.domain.enums.CategoriaMaterial;
import br.com.projetovolei.material.domain.enums.EstadoConservacaoMaterial;

import java.util.List;

public record RelatorioMaterialDto(
        long totalItensCadastrados,
        long totalUnidades,
        long totalDisponiveis,
        long totalIndisponiveis,
        long itensAtencaoManutencao,
        double taxaDisponibilidade,
        List<DistribuicaoItemDto> porCategoria,
        List<DistribuicaoItemDto> porEstadoConservacao,
        List<ItemMaterialRelatorio> materiais
) {
    public record ItemMaterialRelatorio(
            Long id,
            String nome,
            CategoriaMaterial categoria,
            EstadoConservacaoMaterial estadoConservacao,
            int quantidadeTotal,
            int quantidadeDisponivel,
            String tamanho,
            String marca,
            String localArmazenamento
    ) {}
}
