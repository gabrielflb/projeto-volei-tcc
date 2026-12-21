package br.com.projetovolei.frequencia.domain.dto;

import br.com.projetovolei.frequencia.domain.enums.StatusPresenca;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FrequenciaRequestDto {

    @NotNull(message = "O id do aluno é obrigatório")
    private Long alunoId;

    @NotNull(message = "A data do treino é obrigatória")
    private LocalDate dataTreino;

    @NotNull(message = "O status de presença é obrigatório")
    private StatusPresenca status;

    @Size(max = 500, message = "A observação deve ter no máximo 500 caracteres")
    private String observacao;
}
