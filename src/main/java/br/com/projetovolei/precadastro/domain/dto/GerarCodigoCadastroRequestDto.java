package br.com.projetovolei.precadastro.domain.dto;

import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GerarCodigoCadastroRequestDto {

    @Size(max = 50, message = "A categoria sugerida deve ter no máximo 50 caracteres")
    private String categoriaSugerida;

    @Size(max = 255, message = "A observação deve ter no máximo 255 caracteres")
    private String observacao;
}
