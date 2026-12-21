package br.com.projetovolei.campeonato.domain.dto;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CampeonatoRequestDto {

    @NotBlank(message = "O nome do campeonato é obrigatório")
    @Size(max = 150, message = "O nome do campeonato deve ter no máximo 150 caracteres")
    private String nome;

    @Size(max = 500, message = "A descrição deve ter no máximo 500 caracteres")
    private String descricao;

    @Size(max = 200, message = "O local deve ter no máximo 200 caracteres")
    private String local;

    @NotNull(message = "A data de início do campeonato é obrigatória")
    private LocalDate dataInicio;

    private LocalDate dataFim;

    @Min(value = 0, message = "A idade mínima não pode ser negativa")
    private Integer idadeMinima;

    @Min(value = 0, message = "A idade máxima não pode ser negativa")
    private Integer idadeMaxima;

    private DivisaoTurma divisaoTurma;

    private GeneroTurma generoTurma;

    private List<Long> participantesIds;

    @Builder.Default
    private Boolean notificarParticipantes = Boolean.TRUE;
}
