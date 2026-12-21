package br.com.projetovolei.material.domain.dto;

import br.com.projetovolei.material.domain.enums.CategoriaMaterial;
import br.com.projetovolei.material.domain.enums.EstadoConservacaoMaterial;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MaterialRequestDto {

    @NotBlank(message = "O nome do material é obrigatório")
    @Size(max = 150, message = "O nome do material deve ter no máximo 150 caracteres")
    private String nome;

    @NotNull(message = "A categoria do material é obrigatória")
    private CategoriaMaterial categoria;

    @NotNull(message = "A quantidade total é obrigatória")
    @Min(value = 0, message = "A quantidade total não pode ser negativa")
    private Integer quantidadeTotal;

    @Min(value = 0, message = "A quantidade disponível não pode ser negativa")
    private Integer quantidadeDisponivel;

    private EstadoConservacaoMaterial estadoConservacao;

    @Size(max = 40, message = "O tamanho deve ter no máximo 40 caracteres")
    private String tamanho;

    @Size(max = 80, message = "A marca deve ter no máximo 80 caracteres")
    private String marca;

    @Size(max = 150, message = "O local de armazenamento deve ter no máximo 150 caracteres")
    private String localArmazenamento;

    @Size(max = 500, message = "A observação deve ter no máximo 500 caracteres")
    private String observacao;
}
