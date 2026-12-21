package br.com.projetovolei.notificacao.service;

import br.com.projetovolei.aluno.domain.entity.Aluno;
import br.com.projetovolei.campeonato.domain.entity.Campeonato;
import br.com.projetovolei.notificacao.domain.dto.NotificacaoCampeonatoResultadoDto;
import br.com.projetovolei.notificacao.service.interfaces.EmailNotificacaoService;
import br.com.projetovolei.notificacao.service.interfaces.WhatsappNotificacaoService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class CampeonatoNotificacaoService {

    private static final DateTimeFormatter FORMATO_DATA = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final EmailNotificacaoService emailNotificacaoService;
    private final WhatsappNotificacaoService whatsappNotificacaoService;

    public NotificacaoCampeonatoResultadoDto notificarParticipantes(Campeonato campeonato, List<Aluno> participantes) {
        int emailsEnviados = 0;
        int whatsappEnviados = 0;
        int falhas = 0;
        List<String> detalhes = new ArrayList<>();

        String assunto = "Convocação para o campeonato: " + campeonato.getNome();

        for (Aluno aluno : participantes) {
            String mensagem = montarMensagem(campeonato, aluno);

            if (aluno.getEmail() != null && !aluno.getEmail().isBlank()) {
                try {
                    if (emailNotificacaoService.enviarEmail(aluno.getEmail(), assunto, mensagem)) {
                        emailsEnviados++;
                    }
                } catch (Exception ex) {
                    falhas++;
                    log.error("Falha ao enviar e-mail do campeonato {} para aluno {}", campeonato.getId(), aluno.getId(), ex);
                    detalhes.add("Falha no e-mail para " + aluno.getNome() + ": " + ex.getMessage());
                }
            }

            if (aluno.getTelefone() != null && !aluno.getTelefone().isBlank()) {
                try {
                    if (whatsappNotificacaoService.enviarMensagem(aluno.getTelefone(), mensagem)) {
                        whatsappEnviados++;
                    }
                } catch (Exception ex) {
                    falhas++;
                    log.error("Falha ao enviar WhatsApp do campeonato {} para aluno {}", campeonato.getId(), aluno.getId(), ex);
                    detalhes.add("Falha no WhatsApp para " + aluno.getNome() + ": " + ex.getMessage());
                }
            }
        }

        return new NotificacaoCampeonatoResultadoDto(
                participantes.size(),
                emailsEnviados,
                whatsappEnviados,
                falhas,
                detalhes
        );
    }

    private String montarMensagem(Campeonato campeonato, Aluno aluno) {
        String dataTexto = campeonato.getDataInicio().format(FORMATO_DATA);
        if (campeonato.getDataFim() != null && !campeonato.getDataFim().equals(campeonato.getDataInicio())) {
            dataTexto += " até " + campeonato.getDataFim().format(FORMATO_DATA);
        }

        String localTexto = (campeonato.getLocal() != null && !campeonato.getLocal().isBlank())
                ? campeonato.getLocal()
                : "A definir";

        StringBuilder sb = new StringBuilder();
        sb.append("Olá, ").append(aluno.getNome()).append("!\n");
        sb.append("Você foi convocado(a) para o campeonato ").append(campeonato.getNome()).append(".\n");
        sb.append("Data: ").append(dataTexto).append("\n");
        sb.append("Local: ").append(localTexto);

        if (campeonato.getDivisaoTurma() != null) {
            sb.append("\nDivisão: ").append(campeonato.getDivisaoTurma().getDescricao());
        }
        if (campeonato.getGeneroTurma() != null) {
            sb.append("\nTurma: ").append(campeonato.getGeneroTurma().getDescricao());
        }

        return sb.toString();
    }
}
