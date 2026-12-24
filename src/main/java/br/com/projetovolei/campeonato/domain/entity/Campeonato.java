package br.com.projetovolei.campeonato.domain.entity;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.professor.domain.entity.Professor;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
        name = "campeonatos",
        indexes = {
                @Index(name = "idx_campeonato_divisao_turma", columnList = "divisao_turma"),
                @Index(name = "idx_campeonato_genero_turma", columnList = "genero_turma"),
                @Index(name = "idx_campeonato_data_inicio", columnList = "data_inicio")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Campeonato {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(length = 500)
    private String descricao;

    @Column(length = 200)
    private String local;

    @Column(name = "data_inicio", nullable = false)
    private LocalDate dataInicio;

    @Column(name = "data_fim")
    private LocalDate dataFim;

    @Column(name = "idade_minima")
    private Integer idadeMinima;

    @Column(name = "idade_maxima")
    private Integer idadeMaxima;

    @Enumerated(EnumType.STRING)
    @Column(name = "divisao_turma", length = 30)
    private DivisaoTurma divisaoTurma;

    @Enumerated(EnumType.STRING)
    @Column(name = "genero_turma", length = 20)
    private GeneroTurma generoTurma;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "professor_responsavel_id", nullable = false)
    private Professor professorResponsavel;

    @Builder.Default
    @Column(nullable = false)
    private Boolean ativo = Boolean.TRUE;

    @Column(name = "colocacao_equipe")
    private Integer colocacaoEquipe;

    @Column(name = "resultado_equipe", length = 120)
    private String resultadoEquipe;

    @Column(name = "observacao_resultado", length = 500)
    private String observacaoResultado;

    @Column(name = "data_resultado")
    private LocalDateTime dataResultado;

    @Column(name = "data_cadastro", nullable = false, updatable = false)
    private LocalDateTime dataCadastro;

    @Builder.Default
    @OneToMany(mappedBy = "campeonato", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ParticipacaoCampeonato> participacoes = new ArrayList<>();

    @PrePersist
    protected void aoCadastrar() {
        if (this.dataCadastro == null) {
            this.dataCadastro = LocalDateTime.now();
        }
        if (this.ativo == null) {
            this.ativo = Boolean.TRUE;
        }
    }
}
