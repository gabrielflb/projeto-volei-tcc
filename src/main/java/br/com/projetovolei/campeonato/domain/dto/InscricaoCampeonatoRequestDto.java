package br.com.projetovolei.campeonato.domain.dto;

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
public class InscricaoCampeonatoRequestDto {

    @NotNull(message = "O id do aluno é obrigatório")
    private Long alunoId;

    @Size(max = 50, message = "A posição jogada deve ter no máximo 50 caracteres")
    private String posicaoJogada;

    @Size(max = 100, message = "O resultado deve ter no máximo 100 caracteres")
    private String resultado;

    @Size(max = 500, message = "A observação deve ter no máximo 500 caracteres")
    private String observacao;
}
