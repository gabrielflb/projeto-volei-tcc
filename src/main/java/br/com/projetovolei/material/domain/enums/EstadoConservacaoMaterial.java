package br.com.projetovolei.material.domain.enums;

public enum EstadoConservacaoMaterial {
    NOVO("Novo"),
    BOM("Bom"),
    DESGASTADO("Desgastado"),
    MANUTENCAO("Em manutenção"),
    INUTILIZADO("Inutilizado");

    private final String descricao;

    EstadoConservacaoMaterial(String descricao) {
        this.descricao = descricao;
    }

    public String getDescricao() {
        return descricao;
    }
}
