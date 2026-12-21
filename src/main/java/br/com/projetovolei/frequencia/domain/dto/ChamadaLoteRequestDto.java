package br.com.projetovolei.frequencia.domain.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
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
public class ChamadaLoteRequestDto {

    @NotNull(message = "A data do treino é obrigatória")
    private LocalDate dataTreino;

    @NotEmpty(message = "A chamada deve conter ao menos um aluno")
    @Valid
    private List<ItemChamadaDto> registros;
}
