package br.com.projetovolei.config;

import br.com.projetovolei.aluno.domain.entity.Aluno;
import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.aluno.repository.interfaces.AlunoRepository;
import br.com.projetovolei.campeonato.domain.entity.Campeonato;
import br.com.projetovolei.campeonato.domain.entity.ParticipacaoCampeonato;
import br.com.projetovolei.campeonato.repository.interfaces.CampeonatoRepository;
import br.com.projetovolei.campeonato.repository.interfaces.ParticipacaoCampeonatoRepository;
import br.com.projetovolei.frequencia.domain.entity.Frequencia;
import br.com.projetovolei.frequencia.domain.enums.StatusPresenca;
import br.com.projetovolei.frequencia.repository.interfaces.FrequenciaRepository;
import br.com.projetovolei.material.domain.entity.Material;
import br.com.projetovolei.material.domain.enums.CategoriaMaterial;
import br.com.projetovolei.material.domain.enums.EstadoConservacaoMaterial;
import br.com.projetovolei.material.repository.interfaces.MaterialRepository;
import br.com.projetovolei.noticia.domain.entity.Noticia;
import br.com.projetovolei.noticia.repository.interfaces.NoticiaRepository;
import br.com.projetovolei.professor.domain.entity.Professor;
import br.com.projetovolei.professor.repository.interfaces.ProfessorRepository;
import br.com.projetovolei.usuario.domain.entity.Usuario;
import br.com.projetovolei.usuario.domain.enums.PerfilUsuario;
import br.com.projetovolei.usuario.repository.interfaces.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Component
@Order(2)
@RequiredArgsConstructor
public class DadosMockInitializer implements CommandLineRunner {

    private final ProfessorRepository professorRepository;
    private final UsuarioRepository usuarioRepository;
    private final AlunoRepository alunoRepository;
    private final FrequenciaRepository frequenciaRepository;
    private final CampeonatoRepository campeonatoRepository;
    private final ParticipacaoCampeonatoRepository participacaoRepository;
    private final NoticiaRepository noticiaRepository;
    private final MaterialRepository materialRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.mock.seed.enabled:true}")
    private boolean seedEnabled;

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedEnabled) {
            return;
        }

        Professor profAna = criarProfessorSeNaoExistir(
                "Profa. Ana Paula Mendes",
                "ana.paula@projetovolei.com",
                "123456",
                "111.222.333-44",
                "(71) 99111-2201",
                "CREF 024680-G/BA",
                "Turmas Femininas e Iniciação"
        );

        Professor profRoberto = criarProfessorSeNaoExistir(
                "Prof. Roberto Silva",
                "roberto.silva@projetovolei.com",
                "123456",
                "222.333.444-55",
                "(71) 99222-3302",
                "CREF 035791-G/BA",
                "Turmas Masculinas e Avançado"
        );

        if (alunoRepository.count() == 0) {
            List<Aluno> alunosCriados = criarAlunosMock(profAna, profRoberto);
            criarFrequenciasMock(alunosCriados, profAna, profRoberto);
            criarCampeonatosMock(alunosCriados, profAna, profRoberto);
            log.info("Dados mockados de {} alunos, frequências e campeonatos criados com sucesso.", alunosCriados.size());
        }

        if (noticiaRepository.count() == 0) {
            criarNoticiasMock(profAna, profRoberto);
            log.info("Notícias iniciais do VPV criadas com sucesso.");
        }

        if (materialRepository.count() == 0) {
            criarMateriaisMock(profAna, profRoberto);
            log.info("Materiais esportivos mockados do VPV criados com sucesso.");
        }
    }

    private Professor criarProfessorSeNaoExistir(String nome,
                                                 String email,
                                                 String senha,
                                                 String cpf,
                                                 String telefone,
                                                 String cref,
                                                 String especialidade) {
        return professorRepository.findByUsuarioEmail(email).orElseGet(() -> {
            if (usuarioRepository.existsByEmail(email)) {
                return professorRepository.findAll().stream().findFirst().orElseThrow();
            }

            Usuario usuario = Usuario.builder()
                    .nome(nome)
                    .email(email)
                    .senha(passwordEncoder.encode(senha))
                    .cpf(cpf)
                    .telefone(telefone)
                    .perfil(PerfilUsuario.PROFESSOR)
                    .ativo(Boolean.TRUE)
                    .build();

            Professor professor = Professor.builder()
                    .usuario(usuario)
                    .cref(cref)
                    .especialidade(especialidade)
                    .build();

            return professorRepository.save(professor);
        });
    }

    private List<Aluno> criarAlunosMock(Professor profAna, Professor profRoberto) {
        List<Aluno> alunos = List.of(
                montarAluno(
                        "Mariana Costa", LocalDate.of(2011, 5, 14), "301.402.503-01",
                        "(71) 98811-1001", "mariana.costa@vpv.org.br",
                        "Rua das Flores, 45 - Pituba, Salvador - BA", "Cláudia Costa",
                        "Sub-15", DivisaoTurma.INTERMEDIARIOS, GeneroTurma.FEMININO, profAna
                ),
                montarAluno(
                        "Lucas Ferreira", LocalDate.of(2009, 9, 22), "302.403.504-02",
                        "(71) 98822-2002", "lucas.ferreira@vpv.org.br",
                        "Av. Sete de Setembro, 310 - Barra, Salvador - BA", "Marcos Ferreira",
                        "Sub-17", DivisaoTurma.AVANCADOS, GeneroTurma.MASCULINO, profRoberto
                ),
                montarAluno(
                        "Beatriz Almeida", LocalDate.of(2013, 3, 8), "303.404.505-03",
                        "(71) 98833-3003", "beatriz.almeida@vpv.org.br",
                        "Rua do Sol, 128 - Brotas, Salvador - BA", "Fernanda Almeida",
                        "Sub-13", DivisaoTurma.INICIANTES, GeneroTurma.FEMININO, profAna
                ),
                montarAluno(
                        "Gabriel Santos", LocalDate.of(2011, 11, 19), "304.405.506-04",
                        "(71) 98844-4004", "gabriel.santos@vpv.org.br",
                        "Rua da Quadra, 88 - Itapuã, Salvador - BA", "Paulo Santos",
                        "Sub-15", DivisaoTurma.INTERMEDIARIOS, GeneroTurma.MASCULINO, profRoberto
                ),
                montarAluno(
                        "Sofia Oliveira", LocalDate.of(2009, 7, 3), "305.406.507-05",
                        "(71) 98855-5005", "sofia.oliveira@vpv.org.br",
                        "Alameda das Palmeiras, 212 - Imbuí, Salvador - BA", "Renata Oliveira",
                        "Sub-17", DivisaoTurma.AVANCADOS, GeneroTurma.FEMININO, profAna
                ),
                montarAluno(
                        "Pedro Henrique Lima", LocalDate.of(2013, 1, 27), "306.407.508-06",
                        "(71) 98866-6006", "pedro.lima@vpv.org.br",
                        "Rua Nova Esperança, 19 - Cajazeiras, Salvador - BA", "Luciana Lima",
                        "Sub-13", DivisaoTurma.INICIANTES, GeneroTurma.MASCULINO, profRoberto
                )
        );

        return alunoRepository.saveAll(alunos);
    }

    private Aluno montarAluno(String nome,
                              LocalDate dataNascimento,
                              String cpf,
                              String telefone,
                              String email,
                              String endereco,
                              String responsavel,
                              String categoria,
                              DivisaoTurma divisaoTurma,
                              GeneroTurma generoTurma,
                              Professor professorResponsavel) {
        Usuario usuarioAluno = Usuario.builder()
                .nome(nome)
                .email(email)
                .senha(passwordEncoder.encode("123456"))
                .cpf(cpf)
                .telefone(telefone)
                .perfil(PerfilUsuario.ALUNO)
                .ativo(Boolean.TRUE)
                .build();

        return Aluno.builder()
                .nome(nome)
                .dataNascimento(dataNascimento)
                .cpf(cpf)
                .telefone(telefone)
                .email(email)
                .endereco(endereco)
                .responsavel(responsavel)
                .categoria(categoria)
                .divisaoTurma(divisaoTurma)
                .generoTurma(generoTurma)
                .professorResponsavel(professorResponsavel)
                .usuario(usuarioAluno)
                .ativo(Boolean.TRUE)
                .build();
    }

    private void criarFrequenciasMock(List<Aluno> alunos, Professor profAna, Professor profRoberto) {
        LocalDate hoje = LocalDate.now();
        int[] diasAtras = {75, 68, 61, 54, 47, 40, 33, 26, 19, 12, 7, 2};
        StatusPresenca[][] padroes = {
                {StatusPresenca.PRESENTE, StatusPresenca.PRESENTE, StatusPresenca.ATRASO, StatusPresenca.PRESENTE,
                        StatusPresenca.PRESENTE, StatusPresenca.FALTA_JUSTIFICADA, StatusPresenca.PRESENTE,
                        StatusPresenca.PRESENTE, StatusPresenca.PRESENTE, StatusPresenca.ATRASO,
                        StatusPresenca.PRESENTE, StatusPresenca.PRESENTE},
                {StatusPresenca.PRESENTE, StatusPresenca.PRESENTE, StatusPresenca.PRESENTE, StatusPresenca.FALTA,
                        StatusPresenca.PRESENTE, StatusPresenca.PRESENTE, StatusPresenca.ATRASO,
                        StatusPresenca.PRESENTE, StatusPresenca.PRESENTE, StatusPresenca.PRESENTE,
                        StatusPresenca.FALTA_JUSTIFICADA, StatusPresenca.PRESENTE},
                {StatusPresenca.PRESENTE, StatusPresenca.FALTA, StatusPresenca.PRESENTE, StatusPresenca.ATRASO,
                        StatusPresenca.FALTA, StatusPresenca.PRESENTE, StatusPresenca.FALTA_JUSTIFICADA,
                        StatusPresenca.PRESENTE, StatusPresenca.PRESENTE, StatusPresenca.FALTA,
                        StatusPresenca.PRESENTE, StatusPresenca.PRESENTE}
        };

        List<Frequencia> registros = new ArrayList<>();
        for (int i = 0; i < alunos.size(); i++) {
            Aluno aluno = alunos.get(i);
            Professor prof = aluno.getGeneroTurma() == GeneroTurma.FEMININO ? profAna : profRoberto;
            StatusPresenca[] padrao = padroes[i % padroes.length];

            for (int j = 0; j < diasAtras.length; j++) {
                StatusPresenca status = padrao[j];
                String obs = switch (status) {
                    case ATRASO -> "Chegou 10 min após o aquecimento.";
                    case FALTA_JUSTIFICADA -> "Prova escolar comunicada pelo responsável.";
                    case FALTA -> "Ausência sem justificativa.";
                    case PRESENTE -> j == diasAtras.length - 1 ? "Ótimo desempenho no treino tático." : null;
                };

                registros.add(Frequencia.builder()
                        .aluno(aluno)
                        .professorResponsavel(prof)
                        .dataTreino(hoje.minusDays(diasAtras[j]))
                        .status(status)
                        .observacao(obs)
                        .build());
            }
        }

        frequenciaRepository.saveAll(registros);
    }

    private void criarCampeonatosMock(List<Aluno> alunos, Professor profAna, Professor profRoberto) {
        Campeonato copaFeminina = campeonatoRepository.save(Campeonato.builder()
                .nome("Copa VPV Juvenil Feminina")
                .descricao("Torneio interno e comunitário para turmas intermediárias femininas.")
                .local("Ginásio Poliesportivo VPV - Quadra 1")
                .dataInicio(LocalDate.now().minusDays(20))
                .dataFim(LocalDate.now().minusDays(19))
                .idadeMinima(12)
                .idadeMaxima(17)
                .divisaoTurma(DivisaoTurma.INTERMEDIARIOS)
                .generoTurma(GeneroTurma.FEMININO)
                .professorResponsavel(profAna)
                .ativo(Boolean.TRUE)
                .build());

        Campeonato torneioAvancado = campeonatoRepository.save(Campeonato.builder()
                .nome("Torneio Regional Avançado de Vôlei")
                .descricao("Competição regional reunindo equipes avançadas Sub-17.")
                .local("Arena Esportiva Municipal")
                .dataInicio(LocalDate.now().plusDays(15))
                .dataFim(LocalDate.now().plusDays(16))
                .idadeMinima(14)
                .idadeMaxima(18)
                .divisaoTurma(DivisaoTurma.AVANCADOS)
                .generoTurma(GeneroTurma.MISTO)
                .professorResponsavel(profRoberto)
                .ativo(Boolean.TRUE)
                .build());

        List<ParticipacaoCampeonato> participacoes = new ArrayList<>();
        for (Aluno aluno : alunos) {
            if (aluno.getDivisaoTurma() == DivisaoTurma.INTERMEDIARIOS && aluno.getGeneroTurma() == GeneroTurma.FEMININO) {
                participacoes.add(ParticipacaoCampeonato.builder()
                        .campeonato(copaFeminina)
                        .aluno(aluno)
                        .posicaoJogada("Levantadora")
                        .resultado("1º Lugar")
                        .observacao("Destaque em saques e organização ofensiva.")
                        .build());
            }
            if (aluno.getDivisaoTurma() == DivisaoTurma.AVANCADOS) {
                participacoes.add(ParticipacaoCampeonato.builder()
                        .campeonato(torneioAvancado)
                        .aluno(aluno)
                        .posicaoJogada(aluno.getGeneroTurma() == GeneroTurma.MASCULINO ? "Ponteiro" : "Líbero")
                        .resultado("Convocado")
                        .observacao("Equipe titular confirmada.")
                        .build());
            }
        }
        participacaoRepository.saveAll(participacoes);
    }

    private void criarNoticiasMock(Professor profAna, Professor profRoberto) {
        List<Noticia> noticias = List.of(
                Noticia.builder()
                        .titulo("VPV conquista 1º lugar na Copa Juvenil Feminina")
                        .resumo("Equipe intermediária do Vôlei para Vencer brilha em quadra com campanha invicta e apoio das famílias.")
                        .conteudo("As atletas do Vôlei para Vencer (VPV) encerraram a Copa Juvenil Feminina com chave de ouro, conquistando o título sem perder nenhum set.\n\nA Profa. Ana Paula destacou a disciplina, o trabalho em equipe e a evolução coletiva construída nos treinos semanais.")
                        .categoria("Conquistas")
                        .destaque(Boolean.TRUE)
                        .publicada(Boolean.TRUE)
                        .autor(profAna)
                        .build(),
                Noticia.builder()
                        .titulo("Convocação aberta para o Torneio Regional Avançado")
                        .resumo("Atletas das turmas Avançadas Feminino e Masculino já receberam a convocação por e-mail e WhatsApp.")
                        .conteudo("O Torneio Regional Avançado acontecerá na Arena Esportiva Municipal. Os treinos preparatórios acontecem todas as terças e quintas às 18h.\n\nMantenha sua frequência acima de 75% acompanhando o gráfico no seu Perfil do Aluno!")
                        .categoria("Campeonatos")
                        .destaque(Boolean.FALSE)
                        .publicada(Boolean.TRUE)
                        .autor(profRoberto)
                        .build(),
                Noticia.builder()
                        .titulo("Novos códigos de pré-cadastro disponíveis com os professores")
                        .resumo("Quer indicar um amigo para as turmas Iniciantes, Intermediários ou Avançados? Peça um código válido por 2 dias.")
                        .conteudo("Os professores master do VPV podem emitir códigos individuais de pré-cadastro com validade de 2 dias. O aluno preenche a ficha online com foto e aguarda a confirmação no Painel Master.")
                        .categoria("Comunicados")
                        .destaque(Boolean.FALSE)
                        .publicada(Boolean.TRUE)
                        .autor(profAna)
                        .build()
        );
        noticiaRepository.saveAll(noticias);
    }

    private void criarMateriaisMock(Professor profAna, Professor profRoberto) {
        List<Material> materiais = List.of(
                Material.builder()
                        .nome("Bola de Vôlei Oficial Mikasa V200W")
                        .categoria(CategoriaMaterial.BOLA)
                        .quantidadeTotal(18)
                        .quantidadeDisponivel(16)
                        .estadoConservacao(EstadoConservacaoMaterial.BOM)
                        .tamanho("Oficial 5")
                        .marca("Mikasa")
                        .localArmazenamento("Depósito Quadra 1")
                        .observacao("2 bolas separadas para calibragem.")
                        .professorResponsavel(profRoberto)
                        .build(),
                Material.builder()
                        .nome("Rede Oficial de Vôlei 9,5m Fio 2mm")
                        .categoria(CategoriaMaterial.REDE)
                        .quantidadeTotal(4)
                        .quantidadeDisponivel(3)
                        .estadoConservacao(EstadoConservacaoMaterial.BOM)
                        .tamanho("9,5m x 1,0m")
                        .marca("Gismar")
                        .localArmazenamento("Armário Equipamentos A")
                        .observacao("1 rede com costura da faixa superior em reparo.")
                        .professorResponsavel(profAna)
                        .build(),
                Material.builder()
                        .nome("Carrinho Dobrável Porta-Bolas")
                        .categoria(CategoriaMaterial.CARRINHO)
                        .quantidadeTotal(3)
                        .quantidadeDisponivel(3)
                        .estadoConservacao(EstadoConservacaoMaterial.NOVO)
                        .tamanho("Capacidade 24 bolas")
                        .marca("Penalty")
                        .localArmazenamento("Depósito Quadra 1")
                        .observacao("Rodízios revisados.")
                        .professorResponsavel(profRoberto)
                        .build(),
                Material.builder()
                        .nome("Par de Antenas Oficiais em Fibra de Vidro")
                        .categoria(CategoriaMaterial.ANTENA)
                        .quantidadeTotal(4)
                        .quantidadeDisponivel(4)
                        .estadoConservacao(EstadoConservacaoMaterial.NOVO)
                        .tamanho("1,80m")
                        .marca("Kagiva")
                        .localArmazenamento("Armário Equipamentos A")
                        .observacao("Acompanha bolsa protetora e suporte de velcro.")
                        .professorResponsavel(profAna)
                        .build(),
                Material.builder()
                        .nome("Uniforme Completo VPV (Camisa + Short)")
                        .categoria(CategoriaMaterial.UNIFORME)
                        .quantidadeTotal(30)
                        .quantidadeDisponivel(26)
                        .estadoConservacao(EstadoConservacaoMaterial.BOM)
                        .tamanho("P / M / G")
                        .marca("VPV Oficial")
                        .localArmazenamento("Sala da Coordenação")
                        .observacao("Kit cor abóbora e branco para jogos e campeonatos.")
                        .professorResponsavel(profAna)
                        .build()
        );
        materialRepository.saveAll(materiais);
    }
}
