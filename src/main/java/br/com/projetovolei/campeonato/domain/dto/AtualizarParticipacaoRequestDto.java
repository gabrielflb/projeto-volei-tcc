package br.com.projetovolei.campeonato.domain.dto;

import jakarta.validation.constraints.Size;

public record AtualizarParticipacaoRequestDto(
        @Size(max = 50, message = "A posição jogada deve ter no máximo 50 caracteres")
        String posicaoJogada,

        @Size(max = 100, message = "O resultado deve ter no máximo 100 caracteres")
        String resultado,

        @Size(max = 500, message = "A observação deve ter no máximo 500 caracteres")
        String observacao
) {
}
