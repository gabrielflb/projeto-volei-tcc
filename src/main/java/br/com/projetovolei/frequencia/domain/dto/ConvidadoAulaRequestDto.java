package br.com.projetovolei.frequencia.domain.dto;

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
public class ConvidadoAulaRequestDto {

    @NotBlank(message = "O nome do convidado é obrigatório")
    @Size(max = 120, message = "O nome do convidado deve ter no máximo 120 caracteres")
    private String nome;

    @Size(max = 30, message = "O telefone deve ter no máximo 30 caracteres")
    private String telefone;

    @Size(max = 300, message = "A observação deve ter no máximo 300 caracteres")
    private String observacao;

    @Builder.Default
    private Boolean presente = true;
}
