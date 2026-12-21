package br.com.projetovolei.noticia.domain.entity;

import br.com.projetovolei.professor.domain.entity.Professor;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "noticias",
        indexes = {
                @Index(name = "idx_noticia_publicada_em", columnList = "publicada_em"),
                @Index(name = "idx_noticia_categoria", columnList = "categoria")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Noticia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 180)
    private String titulo;

    @Column(nullable = false, length = 350)
    private String resumo;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String conteudo;

    @Column(nullable = false, length = 60)
    private String categoria;

    @Column(name = "imagem_url", length = 500)
    private String imagemUrl;

    @Builder.Default
    @Column(nullable = false)
    private Boolean destaque = Boolean.FALSE;

    @Builder.Default
    @Column(nullable = false)
    private Boolean publicada = Boolean.TRUE;

    @Column(name = "publicada_em", nullable = false, updatable = false)
    private LocalDateTime publicadaEm;

    @Column(name = "atualizada_em")
    private LocalDateTime atualizadaEm;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "autor_professor_id", nullable = false)
    private Professor autor;

    @PrePersist
    protected void aoPublicar() {
        if (this.publicadaEm == null) {
            this.publicadaEm = LocalDateTime.now();
        }
        if (this.destaque == null) {
            this.destaque = Boolean.FALSE;
        }
        if (this.publicada == null) {
            this.publicada = Boolean.TRUE;
        }
    }

    @PreUpdate
    protected void aoAtualizar() {
        this.atualizadaEm = LocalDateTime.now();
    }
}
