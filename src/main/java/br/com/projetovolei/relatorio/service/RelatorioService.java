package br.com.projetovolei.relatorio.service;

import br.com.projetovolei.aluno.domain.entity.Aluno;
import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.aluno.repository.interfaces.AlunoRepository;
import br.com.projetovolei.campeonato.domain.entity.Campeonato;
import br.com.projetovolei.campeonato.repository.interfaces.CampeonatoRepository;
import br.com.projetovolei.exception.RegraNegocioException;
import br.com.projetovolei.frequencia.domain.entity.AulaChamada;
import br.com.projetovolei.frequencia.domain.entity.ConvidadoAula;
import br.com.projetovolei.frequencia.domain.entity.Frequencia;
import br.com.projetovolei.frequencia.domain.enums.StatusPresenca;
import br.com.projetovolei.frequencia.repository.interfaces.AulaChamadaRepository;
import br.com.projetovolei.frequencia.repository.interfaces.FrequenciaRepository;
import br.com.projetovolei.material.domain.entity.Material;
import br.com.projetovolei.material.domain.enums.CategoriaMaterial;
import br.com.projetovolei.material.domain.enums.EstadoConservacaoMaterial;
import br.com.projetovolei.material.repository.interfaces.MaterialRepository;
import br.com.projetovolei.relatorio.domain.dto.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.Period;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RelatorioService {

    private final FrequenciaRepository frequenciaRepository;
    private final AulaChamadaRepository aulaChamadaRepository;
    private final CampeonatoRepository campeonatoRepository;
    private final MaterialRepository materialRepository;
    private final AlunoRepository alunoRepository;

    @Transactional(readOnly = true)
    public RelatorioPresencaDto gerarRelatorioPresenca(LocalDate dataInicio,
                                                       LocalDate dataFim,
                                                       DivisaoTurma divisaoTurma,
                                                       GeneroTurma generoTurma) {
        LocalDate inicio = dataInicio != null ? dataInicio : LocalDate.now().minusDays(30);
        LocalDate fim = dataFim != null ? dataFim : LocalDate.now();
        if (inicio.isAfter(fim)) {
            throw new RegraNegocioException("A data inicial não pode ser posterior à data final.");
        }

        List<Frequencia> registros = frequenciaRepository.buscarNoPeriodo(inicio, fim).stream()
                .filter(f -> divisaoTurma == null || f.getAluno().getDivisaoTurma() == divisaoTurma)
                .filter(f -> generoTurma == null || generoTurma == GeneroTurma.MISTO || f.getAluno().getGeneroTurma() == generoTurma)
                .toList();

        long presentes = contarStatus(registros, StatusPresenca.PRESENTE);
        long atrasos = contarStatus(registros, StatusPresenca.ATRASO);
        long faltas = contarStatus(registros, StatusPresenca.FALTA);
        long justificadas = contarStatus(registros, StatusPresenca.FALTA_JUSTIFICADA);
        long outraTurmaTotal = registros.stream().filter(f -> Boolean.TRUE.equals(f.getAlunoOutraTurma())).count();
        double percentualGeral = calcularPercentual(presentes + atrasos, registros.size());

        Map<Long, List<Frequencia>> porAlunoMap = registros.stream()
                .collect(Collectors.groupingBy(f -> f.getAluno().getId(), LinkedHashMap::new, Collectors.toList()));

        List<RelatorioPresencaDto.ResumoPresencaAlunoRelatorio> porAluno = porAlunoMap.values().stream()
                .map(lista -> {
                    Aluno aluno = lista.get(0).getAluno();
                    long p = contarStatus(lista, StatusPresenca.PRESENTE);
                    long a = contarStatus(lista, StatusPresenca.ATRASO);
                    long fl = contarStatus(lista, StatusPresenca.FALTA);
                    long j = contarStatus(lista, StatusPresenca.FALTA_JUSTIFICADA);
                    return new RelatorioPresencaDto.ResumoPresencaAlunoRelatorio(
                            aluno.getId(),
                            aluno.getNome(),
                            aluno.getDivisaoTurma(),
                            aluno.getGeneroTurma(),
                            lista.size(),
                            p,
                            a,
                            fl,
                            j,
                            calcularPercentual(p + a, lista.size())
                    );
                })
                .sorted(Comparator.comparingDouble(RelatorioPresencaDto.ResumoPresencaAlunoRelatorio::percentualPresenca).reversed()
                        .thenComparing(RelatorioPresencaDto.ResumoPresencaAlunoRelatorio::alunoNome, String.CASE_INSENSITIVE_ORDER))
                .toList();

        List<AulaChamada> aulasPeriodo = aulaChamadaRepository.buscarTodasDetalhadas().stream()
                .filter(a -> !a.getDataAula().isBefore(inicio) && !a.getDataAula().isAfter(fim))
                .filter(a -> divisaoTurma == null || a.getDivisaoTurma() == divisaoTurma)
                .filter(a -> generoTurma == null || generoTurma == GeneroTurma.MISTO || a.getGeneroTurma() == generoTurma)
                .toList();

        Map<Long, List<Frequencia>> freqPorAula = registros.stream()
                .filter(f -> f.getAula() != null && f.getAula().getId() != null)
                .collect(Collectors.groupingBy(f -> f.getAula().getId()));

        List<RelatorioPresencaDto.ResumoAulaRelatorio> aulasResumo = aulasPeriodo.stream()
                .map(aula -> {
                    List<Frequencia> freqsAula = freqPorAula.getOrDefault(aula.getId(), List.of());
                    long pAula = freqsAula.stream().filter(f -> f.getStatus().contaComoPresenca()).count();
                    long fAula = freqsAula.stream().filter(f -> !f.getStatus().contaComoPresenca()).count();
                    long otAula = freqsAula.stream().filter(f -> Boolean.TRUE.equals(f.getAlunoOutraTurma())).count();
                    long convAula = aula.getConvidados() == null ? 0
                            : aula.getConvidados().stream().filter(c -> Boolean.TRUE.equals(c.getPresente())).count();
                    return new RelatorioPresencaDto.ResumoAulaRelatorio(
                            aula.getId(),
                            aula.getTitulo(),
                            aula.getDataAula(),
                            aula.getDivisaoTurma(),
                            aula.getGeneroTurma(),
                            pAula,
                            fAula,
                            otAula,
                            convAula
                    );
                })
                .toList();

        long totalConvidados = aulasPeriodo.stream()
                .mapToLong(a -> a.getConvidados() == null ? 0
                        : a.getConvidados().stream().filter(c -> Boolean.TRUE.equals(c.getPresente())).count())
                .sum();

        return new RelatorioPresencaDto(
                inicio,
                fim,
                divisaoTurma,
                generoTurma,
                registros.size(),
                presentes,
                atrasos,
                faltas,
                justificadas,
                percentualGeral,
                aulasPeriodo.size(),
                outraTurmaTotal,
                totalConvidados,
                porAluno,
                aulasResumo
        );
    }

    @Transactional(readOnly = true)
    public RelatorioCampeonatoDto gerarRelatorioCampeonatos(DivisaoTurma divisaoTurma, GeneroTurma generoTurma) {
        List<Campeonato> campeonatos = campeonatoRepository.buscarTodosDetalhados().stream()
                .filter(c -> divisaoTurma == null || c.getDivisaoTurma() == divisaoTurma)
                .filter(c -> generoTurma == null || c.getGeneroTurma() == generoTurma)
                .toList();

        long totalAtivos = campeonatos.stream().filter(c -> Boolean.TRUE.equals(c.getAtivo())).count();
        long totalParticipacoes = campeonatos.stream()
                .mapToLong(c -> c.getParticipacoes() == null ? 0 : c.getParticipacoes().size())
                .sum();
        double mediaParticipantes = campeonatos.isEmpty()
                ? 0.0
                : Math.round((totalParticipacoes * 100.0) / campeonatos.size()) / 100.0;

        Map<String, Long> mapaDivisao = new LinkedHashMap<>();
        for (DivisaoTurma d : DivisaoTurma.values()) {
            long count = campeonatos.stream().filter(c -> c.getDivisaoTurma() == d).count();
            if (count > 0) {
                mapaDivisao.put(d.getDescricao(), count);
            }
        }
        long semDivisao = campeonatos.stream().filter(c -> c.getDivisaoTurma() == null).count();
        if (semDivisao > 0) {
            mapaDivisao.put("Livre", semDivisao);
        }

        Map<String, Long> mapaGenero = new LinkedHashMap<>();
        for (GeneroTurma g : GeneroTurma.values()) {
            long count = campeonatos.stream().filter(c -> c.getGeneroTurma() == g).count();
            if (count > 0) {
                mapaGenero.put(g.getDescricao(), count);
            }
        }

        List<RelatorioCampeonatoDto.ItemCampeonatoRelatorio> itens = campeonatos.stream()
                .map(c -> new RelatorioCampeonatoDto.ItemCampeonatoRelatorio(
                        c.getId(),
                        c.getNome(),
                        c.getLocal(),
                        c.getDataInicio(),
                        c.getDataFim(),
                        c.getDivisaoTurma(),
                        c.getGeneroTurma(),
                        c.getIdadeMinima(),
                        c.getIdadeMaxima(),
                        c.getParticipacoes() == null ? 0 : c.getParticipacoes().size(),
                        c.getAtivo()
                ))
                .toList();

        return new RelatorioCampeonatoDto(
                campeonatos.size(),
                totalAtivos,
                totalParticipacoes,
                mediaParticipantes,
                montarDistribuicao(mapaDivisao, campeonatos.size()),
                montarDistribuicao(mapaGenero, campeonatos.size()),
                itens
        );
    }

    @Transactional(readOnly = true)
    public RelatorioMaterialDto gerarRelatorioMateriais(CategoriaMaterial categoria,
                                                        EstadoConservacaoMaterial estadoConservacao) {
        List<Material> materiais = materialRepository.buscarTodosDetalhados().stream()
                .filter(m -> categoria == null || m.getCategoria() == categoria)
                .filter(m -> estadoConservacao == null || m.getEstadoConservacao() == estadoConservacao)
                .toList();

        long totalUnidades = materiais.stream().mapToLong(m -> m.getQuantidadeTotal() == null ? 0 : m.getQuantidadeTotal()).sum();
        long totalDisponiveis = materiais.stream().mapToLong(m -> m.getQuantidadeDisponivel() == null ? 0 : m.getQuantidadeDisponivel()).sum();
        long totalIndisponiveis = Math.max(0, totalUnidades - totalDisponiveis);
        long itensAtencao = materiais.stream()
                .filter(m -> m.getEstadoConservacao() == EstadoConservacaoMaterial.DESGASTADO
                        || m.getEstadoConservacao() == EstadoConservacaoMaterial.MANUTENCAO
                        || m.getEstadoConservacao() == EstadoConservacaoMaterial.INUTILIZADO)
                .count();

        Map<String, Long> mapaCategoria = new LinkedHashMap<>();
        for (CategoriaMaterial cat : CategoriaMaterial.values()) {
            long qtd = materiais.stream()
                    .filter(m -> m.getCategoria() == cat)
                    .mapToLong(m -> m.getQuantidadeTotal() == null ? 0 : m.getQuantidadeTotal())
                    .sum();
            if (qtd > 0) {
                mapaCategoria.put(cat.getDescricao(), qtd);
            }
        }

        Map<String, Long> mapaEstado = new LinkedHashMap<>();
        for (EstadoConservacaoMaterial est : EstadoConservacaoMaterial.values()) {
            long qtd = materiais.stream().filter(m -> m.getEstadoConservacao() == est).count();
            if (qtd > 0) {
                mapaEstado.put(est.getDescricao(), qtd);
            }
        }

        List<RelatorioMaterialDto.ItemMaterialRelatorio> itens = materiais.stream()
                .map(m -> new RelatorioMaterialDto.ItemMaterialRelatorio(
                        m.getId(),
                        m.getNome(),
                        m.getCategoria(),
                        m.getEstadoConservacao(),
                        m.getQuantidadeTotal() == null ? 0 : m.getQuantidadeTotal(),
                        m.getQuantidadeDisponivel() == null ? 0 : m.getQuantidadeDisponivel(),
                        m.getTamanho(),
                        m.getMarca(),
                        m.getLocalArmazenamento()
                ))
                .toList();

        return new RelatorioMaterialDto(
                materiais.size(),
                totalUnidades,
                totalDisponiveis,
                totalIndisponiveis,
                itensAtencao,
                calcularPercentual(totalDisponiveis, totalUnidades),
                montarDistribuicao(mapaCategoria, totalUnidades),
                montarDistribuicao(mapaEstado, materiais.size()),
                itens
        );
    }

    @Transactional(readOnly = true)
    public RelatorioAlunosIdadeDto gerarRelatorioAlunosPorIdade(DivisaoTurma divisaoTurma, GeneroTurma generoTurma) {
        List<Aluno> alunos = alunoRepository.buscarTodosDetalhados().stream()
                .filter(a -> divisaoTurma == null || a.getDivisaoTurma() == divisaoTurma)
                .filter(a -> generoTurma == null || generoTurma == GeneroTurma.MISTO || a.getGeneroTurma() == generoTurma)
                .toList();

        List<RelatorioAlunosIdadeDto.ItemAlunoIdadeRelatorio> itens = alunos.stream()
                .map(a -> {
                    Integer idade = calcularIdade(a.getDataNascimento());
                    return new RelatorioAlunosIdadeDto.ItemAlunoIdadeRelatorio(
                            a.getId(),
                            a.getNome(),
                            a.getDataNascimento(),
                            idade,
                            classificarFaixaEtaria(idade),
                            a.getDivisaoTurma(),
                            a.getGeneroTurma(),
                            a.getCategoria(),
                            a.getAtivo()
                    );
                })
                .sorted(Comparator.comparing(
                                RelatorioAlunosIdadeDto.ItemAlunoIdadeRelatorio::idade,
                                Comparator.nullsLast(Comparator.naturalOrder()))
                        .thenComparing(RelatorioAlunosIdadeDto.ItemAlunoIdadeRelatorio::nome, String.CASE_INSENSITIVE_ORDER))
                .toList();

        IntSummaryStatistics stats = itens.stream()
                .map(RelatorioAlunosIdadeDto.ItemAlunoIdadeRelatorio::idade)
                .filter(Objects::nonNull)
                .mapToInt(Integer::intValue)
                .summaryStatistics();

        double mediaIdade = stats.getCount() == 0 ? 0.0 : Math.round(stats.getAverage() * 10.0) / 10.0;
        Integer menorIdade = stats.getCount() == 0 ? null : stats.getMin();
        Integer maiorIdade = stats.getCount() == 0 ? null : stats.getMax();

        List<String> ordemFaixas = List.of(
                "Até 12 anos",
                "13 a 15 anos",
                "16 a 17 anos",
                "18 anos ou mais",
                "Não informada"
        );

        Map<String, Long> mapaFaixas = new LinkedHashMap<>();
        for (String faixa : ordemFaixas) {
            long qtd = itens.stream().filter(i -> faixa.equals(i.faixaEtaria())).count();
            if (qtd > 0 || !"Não informada".equals(faixa)) {
                mapaFaixas.put(faixa, qtd);
            }
        }

        return new RelatorioAlunosIdadeDto(
                itens.size(),
                mediaIdade,
                menorIdade,
                maiorIdade,
                montarDistribuicao(mapaFaixas, itens.size()),
                itens
        );
    }

    @Transactional(readOnly = true)
    public RelatorioTurmasDto gerarRelatorioTurmas() {
        List<Aluno> alunos = alunoRepository.buscarTodosDetalhados();

        long totalAtivos = alunos.stream().filter(a -> Boolean.TRUE.equals(a.getAtivo())).count();
        long totalFeminino = alunos.stream().filter(a -> a.getGeneroTurma() == GeneroTurma.FEMININO).count();
        long totalMasculino = alunos.stream().filter(a -> a.getGeneroTurma() == GeneroTurma.MASCULINO).count();

        Map<String, List<Aluno>> agrupado = new LinkedHashMap<>();
        for (DivisaoTurma divisao : DivisaoTurma.values()) {
            for (GeneroTurma genero : List.of(GeneroTurma.FEMININO, GeneroTurma.MASCULINO, GeneroTurma.MISTO)) {
                List<Aluno> lista = alunos.stream()
                        .filter(a -> a.getDivisaoTurma() == divisao && a.getGeneroTurma() == genero)
                        .toList();
                if (!lista.isEmpty()) {
                    agrupado.put(divisao.getDescricao() + " · " + genero.getDescricao(), lista);
                }
            }
        }

        List<Aluno> semTurma = alunos.stream()
                .filter(a -> a.getDivisaoTurma() == null || a.getGeneroTurma() == null)
                .toList();
        if (!semTurma.isEmpty()) {
            agrupado.put("Sem turma definida", semTurma);
        }

        List<RelatorioTurmasDto.ResumoTurmaRelatorio> turmas = agrupado.entrySet().stream()
                .map(entry -> {
                    List<Aluno> lista = entry.getValue();
                    Aluno ref = lista.get(0);
                    long ativosTurma = lista.stream().filter(a -> Boolean.TRUE.equals(a.getAtivo())).count();
                    double mediaIdadeTurma = lista.stream()
                            .map(a -> calcularIdade(a.getDataNascimento()))
                            .filter(Objects::nonNull)
                            .mapToInt(Integer::intValue)
                            .average()
                            .orElse(0.0);
                    double mediaArredondada = Math.round(mediaIdadeTurma * 10.0) / 10.0;
                    List<String> nomes = lista.stream().map(Aluno::getNome).sorted(String.CASE_INSENSITIVE_ORDER).toList();

                    return new RelatorioTurmasDto.ResumoTurmaRelatorio(
                            entry.getKey(),
                            ref.getDivisaoTurma(),
                            ref.getGeneroTurma(),
                            lista.size(),
                            ativosTurma,
                            mediaArredondada,
                            calcularPercentual(lista.size(), alunos.size()),
                            nomes
                    );
                })
                .toList();

        Map<String, Long> mapaDivisao = new LinkedHashMap<>();
        for (DivisaoTurma div : DivisaoTurma.values()) {
            mapaDivisao.put(div.getDescricao(), alunos.stream().filter(a -> a.getDivisaoTurma() == div).count());
        }

        Map<String, Long> mapaGenero = new LinkedHashMap<>();
        mapaGenero.put("Feminino", totalFeminino);
        mapaGenero.put("Masculino", totalMasculino);
        long misto = alunos.stream().filter(a -> a.getGeneroTurma() == GeneroTurma.MISTO).count();
        if (misto > 0) {
            mapaGenero.put("Misto", misto);
        }

        return new RelatorioTurmasDto(
                turmas.size(),
                alunos.size(),
                totalAtivos,
                totalFeminino,
                totalMasculino,
                montarDistribuicao(mapaDivisao, alunos.size()),
                montarDistribuicao(mapaGenero, alunos.size()),
                turmas
        );
    }

    private Integer calcularIdade(LocalDate dataNascimento) {
        if (dataNascimento == null) {
            return null;
        }
        return Period.between(dataNascimento, LocalDate.now()).getYears();
    }

    private String classificarFaixaEtaria(Integer idade) {
        if (idade == null) return "Não informada";
        if (idade <= 12) return "Até 12 anos";
        if (idade <= 15) return "13 a 15 anos";
        if (idade <= 17) return "16 a 17 anos";
        return "18 anos ou mais";
    }

    private long contarStatus(List<Frequencia> registros, StatusPresenca status) {
        return registros.stream().filter(f -> f.getStatus() == status).count();
    }

    private List<DistribuicaoItemDto> montarDistribuicao(Map<String, Long> mapa, long total) {
        return mapa.entrySet().stream()
                .map(e -> new DistribuicaoItemDto(e.getKey(), e.getValue(), calcularPercentual(e.getValue(), total)))
                .toList();
    }

    private double calcularPercentual(long parte, long total) {
        if (total <= 0) {
            return 0.0;
        }
        return Math.round((parte * 10000.0) / total) / 100.0;
    }
}
