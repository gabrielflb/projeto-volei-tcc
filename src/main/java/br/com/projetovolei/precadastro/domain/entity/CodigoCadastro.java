package br.com.projetovolei.precadastro.domain.entity;

import br.com.projetovolei.professor.domain.entity.Professor;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "codigos_cadastro",
        indexes = {
                @Index(name = "idx_codigo_cadastro_codigo", columnList = "codigo", unique = true),
                @Index(name = "idx_codigo_cadastro_expira_em", columnList = "expira_em")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CodigoCadastro {

    public static final int DIAS_EXPIRACAO_PADRAO = 2;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 20)
    private String codigo;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "professor_emissor_id", nullable = false)
    private Professor professorEmissor;

    @Column(name = "categoria_sugerida", length = 50)
    private String categoriaSugerida;

    @Column(length = 255)
    private String observacao;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private LocalDateTime criadoEm;

    @Column(name = "expira_em", nullable = false)
    private LocalDateTime expiraEm;

    @Builder.Default
    @Column(nullable = false)
    private Boolean usado = Boolean.FALSE;

    @Column(name = "utilizado_em")
    private LocalDateTime utilizadoEm;

    @Builder.Default
    @Column(nullable = false)
    private Boolean revogado = Boolean.FALSE;

    @PrePersist
    protected void aoCriar() {
        if (this.criadoEm == null) {
            this.criadoEm = LocalDateTime.now();
        }
        if (this.expiraEm == null) {
            this.expiraEm = this.criadoEm.plusDays(DIAS_EXPIRACAO_PADRAO);
        }
        if (this.usado == null) {
            this.usado = Boolean.FALSE;
        }
        if (this.revogado == null) {
            this.revogado = Boolean.FALSE;
        }
    }

    public boolean isExpirado() {
        return this.expiraEm != null && LocalDateTime.now().isAfter(this.expiraEm);
    }

    public boolean isValido() {
        return !Boolean.TRUE.equals(this.usado)
                && !Boolean.TRUE.equals(this.revogado)
                && !isExpirado();
    }
}
