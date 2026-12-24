package br.com.projetovolei.frequencia.domain.entity;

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
        name = "aulas_chamada",
        indexes = {
                @Index(name = "idx_aula_chamada_data", columnList = "data_aula"),
                @Index(name = "idx_aula_chamada_turma", columnList = "divisao_turma, genero_turma")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AulaChamada {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String titulo;

    @Column(name = "data_aula", nullable = false)
    private LocalDate dataAula;

    @Enumerated(EnumType.STRING)
    @Column(name = "divisao_turma", nullable = false, length = 30)
    private DivisaoTurma divisaoTurma;

    @Enumerated(EnumType.STRING)
    @Column(name = "genero_turma", nullable = false, length = 20)
    private GeneroTurma generoTurma;

    @Column(length = 500)
    private String observacao;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "professor_responsavel_id", nullable = false)
    private Professor professorResponsavel;

    @OneToMany(mappedBy = "aula", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ConvidadoAula> convidados = new ArrayList<>();

    @Column(name = "data_criacao", nullable = false, updatable = false)
    private LocalDateTime dataCriacao;

    @PrePersist
    protected void aoCriar() {
        if (this.dataCriacao == null) {
            this.dataCriacao = LocalDateTime.now();
        }
    }

    public void adicionarConvidado(ConvidadoAula convidado) {
        convidado.setAula(this);
        this.convidados.add(convidado);
    }
}
