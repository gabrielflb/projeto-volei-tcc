package br.com.projetovolei.precadastro.domain.dto;

import java.time.LocalDateTime;

public record ValidacaoCodigoResponseDto(
        String codigo,
        boolean valido,
        String mensagem,
        LocalDateTime expiraEm,
        String categoriaSugerida,
        String professorNome
) {
}
