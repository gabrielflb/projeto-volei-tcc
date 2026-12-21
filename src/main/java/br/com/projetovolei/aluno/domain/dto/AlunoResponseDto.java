package br.com.projetovolei.aluno.domain.dto;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.campeonato.domain.dto.CampeonatoJogadoDto;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AlunoResponseDto {

    private Long id;
    private String nome;
    private LocalDate dataNascimento;
    private Integer idade;
    private String cpf;
    private String telefone;
    private String email;
    private String endereco;
    private String responsavel;
    private String categoria;
    private DivisaoTurma divisaoTurma;
    private GeneroTurma generoTurma;
    private Boolean ativo;
    private LocalDateTime dataCadastro;
    private Long professorResponsavelId;
    private String professorResponsavelNome;
    private Boolean possuiFoto;
    private String fotoUrl;
    private List<CampeonatoJogadoDto> campeonatosJogados;
}
