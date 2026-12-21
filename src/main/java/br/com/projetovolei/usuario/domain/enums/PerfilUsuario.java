package br.com.projetovolei.usuario.domain.enums;

public enum PerfilUsuario {
    PROFESSOR("ROLE_PROFESSOR"),
    ALUNO("ROLE_ALUNO"),
    USUARIO("ROLE_USUARIO");

    private final String authority;

    PerfilUsuario(String authority) {
        this.authority = authority;
    }

    public String getAuthority() {
        return authority;
    }
}
