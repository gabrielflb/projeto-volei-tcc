package br.com.projetovolei.frequencia.domain.dto;

import br.com.projetovolei.frequencia.domain.enums.StatusPresenca;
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
public class FrequenciaResponseDto {

    private Long id;
    private Long aulaId;
    private Long alunoId;
    private String alunoNome;
    private String alunoCategoria;
    private Boolean alunoOutraTurma;
    private Long professorResponsavelId;
    private String professorResponsavelNome;
    private LocalDate dataTreino;
    private StatusPresenca status;
    private String observacao;
    private LocalDateTime dataRegistro;
}
