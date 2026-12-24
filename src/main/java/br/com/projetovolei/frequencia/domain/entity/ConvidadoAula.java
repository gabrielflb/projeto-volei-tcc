package br.com.projetovolei.frequencia.domain.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "aula_convidados")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConvidadoAula {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "aula_id", nullable = false)
    private AulaChamada aula;

    @Column(nullable = false, length = 120)
    private String nome;

    @Column(length = 30)
    private String telefone;

    @Column(length = 300)
    private String observacao;

    @Column(nullable = false)
    @Builder.Default
    private Boolean presente = true;
}
