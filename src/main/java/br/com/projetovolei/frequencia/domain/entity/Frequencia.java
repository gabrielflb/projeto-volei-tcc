package br.com.projetovolei.frequencia.domain.entity;

import br.com.projetovolei.aluno.domain.entity.Aluno;
import br.com.projetovolei.professor.domain.entity.Professor;
import br.com.projetovolei.frequencia.domain.enums.StatusPresenca;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "frequencias",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_frequencia_aluno_data", columnNames = {"aluno_id", "data_treino"})
        },
        indexes = {
                @Index(name = "idx_frequencia_data_treino", columnList = "data_treino"),
                @Index(name = "idx_frequencia_aluno_id", columnList = "aluno_id"),
                @Index(name = "idx_frequencia_status", columnList = "status")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Frequencia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "aluno_id", nullable = false)
    private Aluno aluno;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "professor_responsavel_id", nullable = false)
    private Professor professorResponsavel;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "aula_id")
    private AulaChamada aula;

    @Column(name = "aluno_outra_turma", nullable = false)
    @Builder.Default
    private Boolean alunoOutraTurma = false;

    @Column(name = "data_treino", nullable = false)
    private LocalDate dataTreino;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private StatusPresenca status;

    @Column(length = 500)
    private String observacao;

    @Column(name = "data_registro", nullable = false, updatable = false)
    private LocalDateTime dataRegistro;

    @PrePersist
    protected void aoRegistrar() {
        if (this.dataRegistro == null) {
            this.dataRegistro = LocalDateTime.now();
        }
    }
}
