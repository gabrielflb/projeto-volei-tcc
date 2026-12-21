package br.com.projetovolei.precadastro.domain.dto;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.precadastro.domain.enums.StatusFichaCadastro;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FichaCadastroResponseDto {

    private Long id;
    private String codigoUtilizado;
    private String nome;
    private LocalDate dataNascimento;
    private String cpf;
    private String telefone;
    private String email;
    private String endereco;
    private String responsavel;
    private String categoria;
    private DivisaoTurma divisaoTurma;
    private GeneroTurma generoTurma;
    private Boolean possuiFoto;
    private String fotoUrl;
    private StatusFichaCadastro status;
    private String motivoRejeicao;
    private LocalDateTime enviadoEm;
    private LocalDateTime revisadoEm;
    private Long professorResponsavelId;
    private String professorResponsavelNome;
    private String revisadoPorNome;
    private Long alunoGeradoId;
}
