package br.com.projetovolei.campeonato.domain.entity;

import br.com.projetovolei.aluno.domain.entity.Aluno;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "participacoes_campeonato",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_participacao_campeonato_aluno", columnNames = {"campeonato_id", "aluno_id"})
        },
        indexes = {
                @Index(name = "idx_participacao_campeonato_id", columnList = "campeonato_id"),
                @Index(name = "idx_participacao_aluno_id", columnList = "aluno_id")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ParticipacaoCampeonato {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "campeonato_id", nullable = false)
    private Campeonato campeonato;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "aluno_id", nullable = false)
    private Aluno aluno;

    @Column(name = "posicao_jogada", length = 50)
    private String posicaoJogada;

    @Column(length = 100)
    private String resultado;

    @Column(length = 500)
    private String observacao;

    @Column(name = "data_inscricao", nullable = false, updatable = false)
    private LocalDateTime dataInscricao;

    @PrePersist
    protected void aoInscrever() {
        if (this.dataInscricao == null) {
            this.dataInscricao = LocalDateTime.now();
        }
    }
}
