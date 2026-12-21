package br.com.projetovolei.aluno.domain.enums;

public enum DivisaoTurma {
    INICIANTES("Iniciantes"),
    INTERMEDIARIOS("Intermediários"),
    AVANCADOS("Avançados");

    private final String descricao;

    DivisaoTurma(String descricao) {
        this.descricao = descricao;
    }

    public String getDescricao() {
        return descricao;
    }
}
