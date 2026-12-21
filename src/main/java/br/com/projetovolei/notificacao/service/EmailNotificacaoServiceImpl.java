package br.com.projetovolei.notificacao.service;

import br.com.projetovolei.notificacao.service.interfaces.EmailNotificacaoService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailNotificacaoServiceImpl implements EmailNotificacaoService {

    private final ObjectProvider<JavaMailSender> mailSenderProvider;

    @Value("${app.notificacao.email.enabled:false}")
    private boolean emailEnabled;

    @Value("${app.notificacao.email.from:nao-responder@projetovolei.com}")
    private String remetente;

    @Override
    public boolean enviarEmail(String destinatario, String assunto, String corpo) {
        if (destinatario == null || destinatario.isBlank()) {
            return false;
        }

        if (!emailEnabled) {
            log.info("[SIMULACAO EMAIL] Para: {} | Assunto: {} | Mensagem: {}", destinatario, assunto, corpo);
            return true;
        }

        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            throw new IllegalStateException("JavaMailSender não configurado. Verifique spring.mail.* no application.properties.");
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(remetente);
        message.setTo(destinatario.trim());
        message.setSubject(assunto);
        message.setText(corpo);

        mailSender.send(message);
        log.info("E-mail enviado com sucesso para {}", destinatario);
        return true;
    }
}
