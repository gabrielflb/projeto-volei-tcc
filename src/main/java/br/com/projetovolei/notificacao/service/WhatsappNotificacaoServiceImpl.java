package br.com.projetovolei.notificacao.service;

import br.com.projetovolei.notificacao.domain.dto.WhatsappApiPayloadDto;
import br.com.projetovolei.notificacao.service.interfaces.WhatsappNotificacaoService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Slf4j
@Service
public class WhatsappNotificacaoServiceImpl implements WhatsappNotificacaoService {

    private final RestClient restClient;

    @Value("${app.notificacao.whatsapp.enabled:false}")
    private boolean whatsappEnabled;

    @Value("${app.notificacao.whatsapp.api-url:}")
    private String apiUrl;

    @Value("${app.notificacao.whatsapp.token:}")
    private String apiToken;

    @Value("${app.notificacao.whatsapp.default-country-code:55}")
    private String defaultCountryCode;

    public WhatsappNotificacaoServiceImpl(RestClient.Builder restClientBuilder) {
        this.restClient = restClientBuilder.build();
    }

    @Override
    public boolean enviarMensagem(String telefoneDestino, String mensagem) {
        String numeroNormalizado = normalizarTelefone(telefoneDestino);
        if (numeroNormalizado == null) {
            return false;
        }

        if (!whatsappEnabled) {
            log.info("[SIMULACAO WHATSAPP] Para: {} | Mensagem: {}", numeroNormalizado, mensagem);
            return true;
        }

        if (apiUrl == null || apiUrl.isBlank() || apiToken == null || apiToken.isBlank()) {
            throw new IllegalStateException("API do WhatsApp habilitada sem URL ou token configurados.");
        }

        WhatsappApiPayloadDto payload = WhatsappApiPayloadDto.texto(numeroNormalizado, mensagem);

        restClient.post()
                .uri(apiUrl)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + apiToken)
                .contentType(MediaType.APPLICATION_JSON)
                .body(payload)
                .retrieve()
                .toBodilessEntity();

        log.info("Mensagem WhatsApp enviada com sucesso para {}", numeroNormalizado);
        return true;
    }

    private String normalizarTelefone(String telefone) {
        if (telefone == null || telefone.isBlank()) {
            return null;
        }
        String apenasDigitos = telefone.replaceAll("\\D", "");
        if (apenasDigitos.length() < 10) {
            return null;
        }
        if (apenasDigitos.length() <= 11 && defaultCountryCode != null && !defaultCountryCode.isBlank()) {
            return defaultCountryCode + apenasDigitos;
        }
        return apenasDigitos;
    }
}
