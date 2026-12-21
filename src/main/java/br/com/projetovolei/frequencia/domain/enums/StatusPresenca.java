package br.com.projetovolei.frequencia.domain.enums;

public enum StatusPresenca {
    PRESENTE,
    ATRASO,
    FALTA,
    FALTA_JUSTIFICADA;

    public boolean contaComoPresenca() {
        return this == PRESENTE || this == ATRASO;
    }
}
