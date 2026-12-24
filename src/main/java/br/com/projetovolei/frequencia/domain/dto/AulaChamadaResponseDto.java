package br.com.projetovolei.frequencia.domain.dto;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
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
public class AulaChamadaResponseDto {

    private Long id;
    private String titulo;
    private LocalDate dataAula;
    private DivisaoTurma divisaoTurma;
    private GeneroTurma generoTurma;
    private String observacao;
    private Long professorResponsavelId;
    private String professorResponsavelNome;
    private long totalPresentes;
    private long totalFaltas;
    private long totalOutraTurma;
    private long totalConvidados;
    private List<FrequenciaResponseDto> registros;
    private List<ConvidadoAulaResponseDto> convidados;
    private LocalDateTime dataCriacao;
}
