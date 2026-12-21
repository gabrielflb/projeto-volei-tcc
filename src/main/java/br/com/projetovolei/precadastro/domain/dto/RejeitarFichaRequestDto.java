package br.com.projetovolei.precadastro.domain.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RejeitarFichaRequestDto {

    @NotBlank(message = "Informe o motivo da rejeição da ficha")
    @Size(max = 500, message = "O motivo da rejeição deve ter no máximo 500 caracteres")
    private String motivoRejeicao;
}
