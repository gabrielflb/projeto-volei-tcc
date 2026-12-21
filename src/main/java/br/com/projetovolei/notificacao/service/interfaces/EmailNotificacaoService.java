package br.com.projetovolei.notificacao.service.interfaces;

public interface EmailNotificacaoService {

    boolean enviarEmail(String destinatario, String assunto, String corpo);
}
