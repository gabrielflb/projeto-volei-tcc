package br.com.projetovolei.campeonato.domain.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LancarResultadoCampeonatoRequestDto {

    @Min(value = 1, message = "A colocação deve ser maior ou igual a 1")
    private Integer colocacaoEquipe;

    @NotBlank(message = "Informe o resultado ou colocação da equipe (ex: 1º Lugar · Campeão)")
    @Size(max = 120, message = "O resultado deve ter no máximo 120 caracteres")
    private String resultadoEquipe;

    @Size(max = 500, message = "A observação do resultado deve ter no máximo 500 caracteres")
    private String observacaoResultado;

    @Builder.Default
    private Boolean encerrarCampeonato = Boolean.TRUE;

    private List<Long> participantesIds;
}
