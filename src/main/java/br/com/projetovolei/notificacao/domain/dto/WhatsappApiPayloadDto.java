package br.com.projetovolei.notificacao.domain.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record WhatsappApiPayloadDto(
        @JsonProperty("messaging_product")
        String messagingProduct,
        String to,
        String type,
        TextBody text
) {
    public record TextBody(String body) {
    }

    public static WhatsappApiPayloadDto texto(String numeroDestino, String mensagem) {
        return new WhatsappApiPayloadDto("whatsapp", numeroDestino, "text", new TextBody(mensagem));
    }
}
