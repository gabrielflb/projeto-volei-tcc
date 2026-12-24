package br.com.projetovolei.frequencia.domain.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConvidadoAulaResponseDto {

    private Long id;
    private String nome;
    private String telefone;
    private String observacao;
    private Boolean presente;
}
