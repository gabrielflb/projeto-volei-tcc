package br.com.projetovolei.aluno.domain.enums;

public enum GeneroTurma {
    FEMININO("Feminino"),
    MASCULINO("Masculino"),
    MISTO("Misto");

    private final String descricao;

    GeneroTurma(String descricao) {
        this.descricao = descricao;
    }

    public String getDescricao() {
        return descricao;
    }
}
