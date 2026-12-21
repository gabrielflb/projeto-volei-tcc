package br.com.projetovolei.material.domain.entity;

import br.com.projetovolei.material.domain.enums.CategoriaMaterial;
import br.com.projetovolei.material.domain.enums.EstadoConservacaoMaterial;
import br.com.projetovolei.professor.domain.entity.Professor;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "materiais",
        indexes = {
                @Index(name = "idx_material_categoria", columnList = "categoria"),
                @Index(name = "idx_material_estado", columnList = "estado_conservacao")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Material {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private CategoriaMaterial categoria;

    @Column(name = "quantidade_total", nullable = false)
    private Integer quantidadeTotal;

    @Column(name = "quantidade_disponivel", nullable = false)
    private Integer quantidadeDisponivel;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(name = "estado_conservacao", nullable = false, length = 30)
    private EstadoConservacaoMaterial estadoConservacao = EstadoConservacaoMaterial.BOM;

    @Column(length = 40)
    private String tamanho;

    @Column(length = 80)
    private String marca;

    @Column(name = "local_armazenamento", length = 150)
    private String localArmazenamento;

    @Column(length = 500)
    private String observacao;

    @Builder.Default
    @Column(nullable = false)
    private Boolean ativo = Boolean.TRUE;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "professor_responsavel_id", nullable = false)
    private Professor professorResponsavel;

    @Column(name = "data_cadastro", nullable = false, updatable = false)
    private LocalDateTime dataCadastro;

    @Column(name = "data_atualizacao")
    private LocalDateTime dataAtualizacao;

    @PrePersist
    protected void aoCadastrar() {
        if (this.dataCadastro == null) {
            this.dataCadastro = LocalDateTime.now();
        }
        if (this.ativo == null) {
            this.ativo = Boolean.TRUE;
        }
        if (this.estadoConservacao == null) {
            this.estadoConservacao = EstadoConservacaoMaterial.BOM;
        }
        if (this.quantidadeDisponivel == null) {
            this.quantidadeDisponivel = this.quantidadeTotal != null ? this.quantidadeTotal : 0;
        }
    }

    @PreUpdate
    protected void aoAtualizar() {
        this.dataAtualizacao = LocalDateTime.now();
    }
}
