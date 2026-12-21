package br.com.projetovolei.notificacao.domain.dto;

import java.util.List;

public record NotificacaoCampeonatoResultadoDto(
        int totalDestinatarios,
        int emailsEnviados,
        int whatsappEnviados,
        int falhas,
        List<String> detalhes
) {
}
