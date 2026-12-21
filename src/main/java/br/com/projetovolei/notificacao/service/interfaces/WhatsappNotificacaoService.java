package br.com.projetovolei.notificacao.service.interfaces;

public interface WhatsappNotificacaoService {

    boolean enviarMensagem(String telefoneDestino, String mensagem);
}
