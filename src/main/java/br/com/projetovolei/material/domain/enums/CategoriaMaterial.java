package br.com.projetovolei.material.domain.enums;

public enum CategoriaMaterial {
    BOLA("Bola"),
    REDE("Rede"),
    CARRINHO("Carrinho"),
    ANTENA("Antena"),
    UNIFORME("Uniforme"),
    OUTRO("Outro");

    private final String descricao;

    CategoriaMaterial(String descricao) {
        this.descricao = descricao;
    }

    public String getDescricao() {
        return descricao;
    }
}
