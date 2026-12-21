package br.com.projetovolei.aluno.domain.entity;

import br.com.projetovolei.professor.domain.entity.Professor;
import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.campeonato.domain.entity.ParticipacaoCampeonato;
import br.com.projetovolei.usuario.domain.entity.Usuario;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "alunos")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Aluno {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(name = "data_nascimento", nullable = false)
    private LocalDate dataNascimento;

    @Column(unique = true, length = 14)
    private String cpf;

    @Column(length = 20)
    private String telefone;

    @Column(length = 150)
    private String email;

    @Column(length = 255)
    private String endereco;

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

    @Builder.Default
    @Column(nullable = false)
    private Boolean ativo = Boolean.TRUE;

    @Column(name = "data_cadastro", nullable = false, updatable = false)
    private LocalDateTime dataCadastro;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "professor_responsavel_id")
    private Professor professorResponsavel;

    @OneToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @JoinColumn(name = "usuario_id", unique = true)
    private Usuario usuario;

    @JdbcTypeCode(SqlTypes.BINARY)
    @Column(name = "foto", columnDefinition = "BYTEA")
    private byte[] foto;

    @Column(name = "foto_content_type", length = 100)
    private String fotoContentType;

    @Column(name = "foto_nome_arquivo", length = 255)
    private String fotoNomeArquivo;

    @Builder.Default
    @OneToMany(mappedBy = "aluno", fetch = FetchType.LAZY)
    private List<ParticipacaoCampeonato> participacoesCampeonatos = new ArrayList<>();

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
