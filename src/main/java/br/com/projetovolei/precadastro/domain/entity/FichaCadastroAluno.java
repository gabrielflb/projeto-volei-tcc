package br.com.projetovolei.precadastro.domain.entity;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.precadastro.domain.enums.StatusFichaCadastro;
import br.com.projetovolei.professor.domain.entity.Professor;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "fichas_cadastro_aluno",
        indexes = {
                @Index(name = "idx_ficha_cadastro_status", columnList = "status"),
                @Index(name = "idx_ficha_cadastro_cpf", columnList = "cpf")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FichaCadastroAluno {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "codigo_cadastro_id", nullable = false, unique = true)
    private CodigoCadastro codigoCadastro;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "professor_responsavel_id", nullable = false)
    private Professor professorResponsavel;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(name = "data_nascimento", nullable = false)
    private LocalDate dataNascimento;

    @Column(length = 14)
    private String cpf;

    @Column(length = 20)
    private String telefone;

    @Column(length = 150)
    private String email;

    @Column(length = 255)
    private String endereco;

    @Column(name = "senha_hash")
    private String senhaHash;

    @Column(name = "nome_responsavel", length = 150)
    private String responsavel;

    @Column(length = 50)
    private String categoria;

    @Enumerated(EnumType.STRING)
    @Column(name = "divisao_turma", length = 30)
    private DivisaoTurma divisaoTurma;

    @Enumerated(EnumType.STRING)
    @Column(name = "genero_turma", length = 20)
    private GeneroTurma generoTurma;

    @JdbcTypeCode(SqlTypes.BINARY)
    @Column(name = "foto", columnDefinition = "BYTEA")
    private byte[] foto;

    @Column(name = "foto_content_type", length = 100)
    private String fotoContentType;

    @Column(name = "foto_nome_arquivo", length = 255)
    private String fotoNomeArquivo;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatusFichaCadastro status = StatusFichaCadastro.PENDENTE;

    @Column(name = "motivo_rejeicao", length = 500)
    private String motivoRejeicao;

    @Column(name = "enviado_em", nullable = false, updatable = false)
    private LocalDateTime enviadoEm;

    @Column(name = "revisado_em")
    private LocalDateTime revisadoEm;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "revisado_por_id")
    private Professor revisadoPor;

    @Column(name = "aluno_gerado_id")
    private Long alunoGeradoId;

    @PrePersist
    protected void aoEnviar() {
        if (this.enviadoEm == null) {
            this.enviadoEm = LocalDateTime.now();
        }
        if (this.status == null) {
            this.status = StatusFichaCadastro.PENDENTE;
        }
    }
}
