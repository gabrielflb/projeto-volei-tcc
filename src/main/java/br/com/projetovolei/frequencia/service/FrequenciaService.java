package br.com.projetovolei.frequencia.service;

import br.com.projetovolei.professor.service.ProfessorService;
import br.com.projetovolei.aluno.domain.entity.Aluno;
import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.aluno.repository.interfaces.AlunoRepository;
import br.com.projetovolei.exception.RegraNegocioException;
import br.com.projetovolei.frequencia.domain.dto.*;
import br.com.projetovolei.frequencia.domain.entity.AulaChamada;
import br.com.projetovolei.frequencia.domain.entity.ConvidadoAula;
import br.com.projetovolei.frequencia.domain.entity.Frequencia;
import br.com.projetovolei.frequencia.domain.enums.StatusPresenca;
import br.com.projetovolei.frequencia.mapper.FrequenciaMapper;
import br.com.projetovolei.frequencia.repository.interfaces.AulaChamadaRepository;
import br.com.projetovolei.frequencia.repository.interfaces.FrequenciaRepository;
import br.com.projetovolei.professor.domain.entity.Professor;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FrequenciaService {

    private final FrequenciaRepository frequenciaRepository;
    private final AulaChamadaRepository aulaChamadaRepository;
    private final AlunoRepository alunoRepository;
    private final ProfessorService professorService;
    private final FrequenciaMapper frequenciaMapper;

    @Transactional
    public FrequenciaResponseDto registrar(FrequenciaRequestDto request) {
        Aluno aluno = obterAlunoOuFalhar(request.getAlunoId());
        Professor professor = professorService.obterProfessorAutenticado();

        if (frequenciaRepository.findByAlunoIdAndDataTreino(aluno.getId(), request.getDataTreino()).isPresent()) {
            throw new RegraNegocioException(
                    "Já existe registro de frequência para o aluno " + aluno.getNome() + " na data " + request.getDataTreino() + ".");
        }

        Frequencia novaFrequencia = Frequencia.builder()
                .aluno(aluno)
                .professorResponsavel(professor)
                .dataTreino(request.getDataTreino())
                .status(request.getStatus())
                .observacao(request.getObservacao())
                .build();

        return frequenciaMapper.toResponseDto(frequenciaRepository.save(novaFrequencia));
    }

    @Transactional
    public List<FrequenciaResponseDto> registrarChamadaEmLote(ChamadaLoteRequestDto request) {
        Professor professor = professorService.obterProfessorAutenticado();
        Set<Long> alunosProcessados = new HashSet<>();
        List<Frequencia> registrosParaSalvar = new ArrayList<>();

        for (ItemChamadaDto item : request.getRegistros()) {
            if (!alunosProcessados.add(item.getAlunoId())) {
                throw new RegraNegocioException("Aluno duplicado na mesma chamada em lote: id " + item.getAlunoId());
            }

            Aluno aluno = obterAlunoOuFalhar(item.getAlunoId());
            Frequencia frequencia = frequenciaRepository
                    .findByAlunoIdAndDataTreino(aluno.getId(), request.getDataTreino())
                    .orElseGet(() -> Frequencia.builder()
                            .aluno(aluno)
                            .dataTreino(request.getDataTreino())
                            .build());

            frequencia.setProfessorResponsavel(professor);
            frequencia.setStatus(item.getStatus());
            frequencia.setObservacao(item.getObservacao());
            registrosParaSalvar.add(frequencia);
        }

        return frequenciaMapper.toResponseDtoList(frequenciaRepository.saveAll(registrosParaSalvar));
    }

    @Transactional
    public AulaChamadaResponseDto lancarAulaChamada(LancarAulaChamadaRequestDto request) {
        List<ItemPresencaAulaDto> itens = request.getRegistros() != null ? request.getRegistros() : List.of();
        List<ConvidadoAulaRequestDto> convidadosReq = request.getConvidados() != null ? request.getConvidados() : List.of();

        if (itens.isEmpty() && convidadosReq.isEmpty()) {
            throw new RegraNegocioException("Inclua ao menos um aluno ou convidado para lançar a aula.");
        }

        Professor professor = professorService.obterProfessorAutenticado();

        AulaChamada aula = AulaChamada.builder()
                .titulo(request.getTitulo().trim())
                .dataAula(request.getDataAula())
                .divisaoTurma(request.getDivisaoTurma())
                .generoTurma(request.getGeneroTurma())
                .observacao(normalizarTextoOpcional(request.getObservacao()))
                .professorResponsavel(professor)
                .build();

        for (ConvidadoAulaRequestDto convidadoDto : convidadosReq) {
            if (convidadoDto.getNome() == null || convidadoDto.getNome().isBlank()) {
                continue;
            }
            aula.adicionarConvidado(ConvidadoAula.builder()
                    .nome(convidadoDto.getNome().trim())
                    .telefone(normalizarTextoOpcional(convidadoDto.getTelefone()))
                    .observacao(normalizarTextoOpcional(convidadoDto.getObservacao()))
                    .presente(convidadoDto.getPresente() == null || convidadoDto.getPresente())
                    .build());
        }

        AulaChamada aulaSalva = aulaChamadaRepository.save(aula);

        Set<Long> alunosProcessados = new HashSet<>();
        List<Frequencia> registrosParaSalvar = new ArrayList<>();

        for (ItemPresencaAulaDto item : itens) {
            if (!alunosProcessados.add(item.getAlunoId())) {
                throw new RegraNegocioException("Aluno duplicado na mesma chamada da aula: id " + item.getAlunoId());
            }

            Aluno aluno = obterAlunoOuFalhar(item.getAlunoId());
            boolean deOutraTurma = Boolean.TRUE.equals(item.getAlunoOutraTurma())
                    || ehAlunoDeOutraTurma(aluno, request.getDivisaoTurma(), request.getGeneroTurma());

            Frequencia frequencia = frequenciaRepository
                    .findByAlunoIdAndDataTreino(aluno.getId(), request.getDataAula())
                    .orElseGet(() -> Frequencia.builder()
                            .aluno(aluno)
                            .dataTreino(request.getDataAula())
                            .build());

            frequencia.setProfessorResponsavel(professor);
            frequencia.setAula(aulaSalva);
            frequencia.setAlunoOutraTurma(deOutraTurma);
            frequencia.setStatus(item.getStatus());
            frequencia.setObservacao(montarObservacaoAula(item.getObservacao(), deOutraTurma, aulaSalva.getTitulo()));
            registrosParaSalvar.add(frequencia);
        }

        List<Frequencia> registrosSalvos = registrosParaSalvar.isEmpty()
                ? List.of()
                : frequenciaRepository.saveAll(registrosParaSalvar);

        return montarAulaChamadaResponse(aulaSalva, registrosSalvos);
    }

    @Transactional(readOnly = true)
    public List<AulaChamadaResponseDto> listarAulasChamada(DivisaoTurma divisaoTurma, GeneroTurma generoTurma) {
        List<AulaChamada> aulas = aulaChamadaRepository.buscarTodasDetalhadas().stream()
                .filter(a -> divisaoTurma == null || a.getDivisaoTurma() == divisaoTurma)
                .filter(a -> generoTurma == null || a.getGeneroTurma() == generoTurma)
                .toList();

        if (aulas.isEmpty()) {
            return List.of();
        }

        List<Long> aulaIds = aulas.stream().map(AulaChamada::getId).toList();
        Map<Long, List<Frequencia>> registrosPorAula = frequenciaRepository.buscarPorAulaIds(aulaIds).stream()
                .filter(f -> f.getAula() != null && f.getAula().getId() != null)
                .collect(Collectors.groupingBy(f -> f.getAula().getId()));

        return aulas.stream()
                .map(aula -> montarAulaChamadaResponse(aula, registrosPorAula.getOrDefault(aula.getId(), List.of())))
                .toList();
    }

    private AulaChamadaResponseDto montarAulaChamadaResponse(AulaChamada aula, List<Frequencia> registros) {
        long presentes = registros.stream().filter(f -> f.getStatus().contaComoPresenca()).count();
        long faltas = registros.stream().filter(f -> !f.getStatus().contaComoPresenca()).count();
        long outraTurma = registros.stream().filter(f -> Boolean.TRUE.equals(f.getAlunoOutraTurma())).count();

        List<ConvidadoAulaResponseDto> convidadosDto = (aula.getConvidados() == null ? List.<ConvidadoAula>of() : aula.getConvidados())
                .stream()
                .map(c -> ConvidadoAulaResponseDto.builder()
                        .id(c.getId())
                        .nome(c.getNome())
                        .telefone(c.getTelefone())
                        .observacao(c.getObservacao())
                        .presente(Boolean.TRUE.equals(c.getPresente()))
                        .build())
                .toList();

        long convidadosPresentes = convidadosDto.stream().filter(c -> Boolean.TRUE.equals(c.getPresente())).count();
        String nomeProfessor = aula.getProfessorResponsavel() != null && aula.getProfessorResponsavel().getUsuario() != null
                ? aula.getProfessorResponsavel().getUsuario().getNome()
                : null;

        return AulaChamadaResponseDto.builder()
                .id(aula.getId())
                .titulo(aula.getTitulo())
                .dataAula(aula.getDataAula())
                .divisaoTurma(aula.getDivisaoTurma())
                .generoTurma(aula.getGeneroTurma())
                .observacao(aula.getObservacao())
                .professorResponsavelId(aula.getProfessorResponsavel() != null ? aula.getProfessorResponsavel().getId() : null)
                .professorResponsavelNome(nomeProfessor)
                .totalPresentes(presentes)
                .totalFaltas(faltas)
                .totalOutraTurma(outraTurma)
                .totalConvidados(convidadosPresentes)
                .registros(frequenciaMapper.toResponseDtoList(registros))
                .convidados(convidadosDto)
                .dataCriacao(aula.getDataCriacao())
                .build();
    }

    private boolean ehAlunoDeOutraTurma(Aluno aluno, DivisaoTurma divisaoAula, GeneroTurma generoAula) {
        boolean divisaoDiferente = aluno.getDivisaoTurma() != null && aluno.getDivisaoTurma() != divisaoAula;
        boolean generoDiferente = generoAula != GeneroTurma.MISTO
                && aluno.getGeneroTurma() != null
                && aluno.getGeneroTurma() != generoAula;
        return divisaoDiferente || generoDiferente;
    }

    private String montarObservacaoAula(String obsItem, boolean deOutraTurma, String tituloAula) {
        if (obsItem != null && !obsItem.isBlank()) {
            return obsItem.trim();
        }
        return deOutraTurma ? "Participação como aluno de outra turma em: " + tituloAula : null;
    }

    private String normalizarTextoOpcional(String valor) {
        return (valor == null || valor.isBlank()) ? null : valor.trim();
    }

    @Transactional(readOnly = true)
    public List<FrequenciaResponseDto> listar(LocalDate dataInicio,
                                              LocalDate dataFim,
                                              Long alunoId,
                                              StatusPresenca status,
                                              String categoria) {
        LocalDate inicio = resolverDataInicio(dataInicio, 30);
        LocalDate fim = resolverDataFim(dataFim);
        validarPeriodo(inicio, fim);

        List<Frequencia> registros = frequenciaRepository.buscarNoPeriodo(inicio, fim).stream()
                .filter(f -> alunoId == null || f.getAluno().getId().equals(alunoId))
                .filter(f -> status == null || f.getStatus() == status)
                .filter(f -> filtrarPorCategoria(f, categoria))
                .toList();

        return frequenciaMapper.toResponseDtoList(registros);
    }

    @Transactional(readOnly = true)
    public FrequenciaResponseDto buscarPorId(Long id) {
        Frequencia frequencia = frequenciaRepository.buscarPorIdDetalhado(id)
                .orElseThrow(() -> new RegraNegocioException("Registro de frequência não encontrado para o id: " + id));
        return frequenciaMapper.toResponseDto(frequencia);
    }

    @Transactional
    public FrequenciaResponseDto atualizar(Long id, FrequenciaRequestDto request) {
        Frequencia existente = frequenciaRepository.buscarPorIdDetalhado(id)
                .orElseThrow(() -> new RegraNegocioException("Registro de frequência não encontrado para o id: " + id));

        Aluno aluno = obterAlunoOuFalhar(request.getAlunoId());
        Professor professor = professorService.obterProfessorAutenticado();

        boolean mudouChaveUnica = !existente.getAluno().getId().equals(aluno.getId())
                || !existente.getDataTreino().equals(request.getDataTreino());

        if (mudouChaveUnica
                && frequenciaRepository.findByAlunoIdAndDataTreino(aluno.getId(), request.getDataTreino()).isPresent()) {
            throw new RegraNegocioException(
                    "Já existe registro de frequência para o aluno " + aluno.getNome() + " na data " + request.getDataTreino() + ".");
        }

        existente.setAluno(aluno);
        existente.setProfessorResponsavel(professor);
        existente.setDataTreino(request.getDataTreino());
        existente.setStatus(request.getStatus());
        existente.setObservacao(request.getObservacao());

        return frequenciaMapper.toResponseDto(frequenciaRepository.save(existente));
    }

    @Transactional
    public void remover(Long id) {
        Frequencia existente = frequenciaRepository.findById(id)
                .orElseThrow(() -> new RegraNegocioException("Registro de frequência não encontrado para o id: " + id));
        frequenciaRepository.delete(existente);
    }

    @Transactional(readOnly = true)
    public List<FrequenciaResponseDto> listarPorAluno(Long alunoId, LocalDate dataInicio, LocalDate dataFim) {
        obterAlunoOuFalhar(alunoId);
        LocalDate inicio = resolverDataInicio(dataInicio, 90);
        LocalDate fim = resolverDataFim(dataFim);
        validarPeriodo(inicio, fim);

        return frequenciaMapper.toResponseDtoList(
                frequenciaRepository.buscarPorAlunoNoPeriodo(alunoId, inicio, fim));
    }

    @Transactional(readOnly = true)
    public ResumoFrequenciaAlunoDto obterResumoAluno(Long alunoId, LocalDate dataInicio, LocalDate dataFim) {
        Aluno aluno = obterAlunoOuFalhar(alunoId);
        LocalDate inicio = resolverDataInicio(dataInicio, 30);
        LocalDate fim = resolverDataFim(dataFim);
        validarPeriodo(inicio, fim);

        List<Frequencia> registros = frequenciaRepository.buscarPorAlunoNoPeriodo(alunoId, inicio, fim);
        return montarResumoAluno(aluno, registros);
    }

    @Transactional(readOnly = true)
    public DashboardFrequenciaDto obterDashboard(LocalDate dataInicio, LocalDate dataFim, String categoria) {
        LocalDate inicio = resolverDataInicio(dataInicio, 30);
        LocalDate fim = resolverDataFim(dataFim);
        validarPeriodo(inicio, fim);

        List<Frequencia> registros = frequenciaRepository.buscarNoPeriodo(inicio, fim).stream()
                .filter(f -> filtrarPorCategoria(f, categoria))
                .toList();

        long alunosAtivos = alunoRepository.countByAtivoTrue();
        long totalDiasComTreino = registros.stream()
                .map(Frequencia::getDataTreino)
                .distinct()
                .count();

        long totalRegistros = registros.size();
        long totalPresencas = contarPorStatus(registros, StatusPresenca.PRESENTE);
        long totalAtrasos = contarPorStatus(registros, StatusPresenca.ATRASO);
        long totalFaltas = contarPorStatus(registros, StatusPresenca.FALTA);
        long totalFaltasJustificadas = contarPorStatus(registros, StatusPresenca.FALTA_JUSTIFICADA);
        double percentualGeral = calcularPercentual(totalPresencas + totalAtrasos, totalRegistros);

        Map<LocalDate, List<Frequencia>> porData = registros.stream()
                .collect(Collectors.groupingBy(
                        Frequencia::getDataTreino,
                        TreeMap::new,
                        Collectors.toList()));

        List<FrequenciaDiariaDto> evolucaoDiaria = porData.entrySet().stream()
                .map(entry -> {
                    List<Frequencia> listaDia = entry.getValue();
                    long presentes = contarPorStatus(listaDia, StatusPresenca.PRESENTE);
                    long atrasos = contarPorStatus(listaDia, StatusPresenca.ATRASO);
                    long faltas = contarPorStatus(listaDia, StatusPresenca.FALTA);
                    long justificadas = contarPorStatus(listaDia, StatusPresenca.FALTA_JUSTIFICADA);
                    return new FrequenciaDiariaDto(
                            entry.getKey(),
                            listaDia.size(),
                            presentes,
                            atrasos,
                            faltas,
                            justificadas,
                            calcularPercentual(presentes + atrasos, listaDia.size())
                    );
                })
                .toList();

        Map<String, List<Frequencia>> porCategoria = registros.stream()
                .collect(Collectors.groupingBy(
                        f -> normalizarCategoria(f.getAluno().getCategoria()),
                        TreeMap::new,
                        Collectors.toList()));

        List<FrequenciaPorCategoriaDto> resumoPorCategoria = porCategoria.entrySet().stream()
                .map(entry -> {
                    List<Frequencia> listaCategoria = entry.getValue();
                    long presentes = contarPorStatus(listaCategoria, StatusPresenca.PRESENTE);
                    long atrasos = contarPorStatus(listaCategoria, StatusPresenca.ATRASO);
                    long faltas = contarPorStatus(listaCategoria, StatusPresenca.FALTA);
                    long justificadas = contarPorStatus(listaCategoria, StatusPresenca.FALTA_JUSTIFICADA);
                    return new FrequenciaPorCategoriaDto(
                            entry.getKey(),
                            listaCategoria.size(),
                            presentes,
                            atrasos,
                            faltas,
                            justificadas,
                            calcularPercentual(presentes + atrasos, listaCategoria.size())
                    );
                })
                .toList();

        String categoriaNormalizada = (categoria == null || categoria.isBlank()) ? null : categoria.trim();

        return new DashboardFrequenciaDto(
                inicio,
                fim,
                categoriaNormalizada,
                alunosAtivos,
                totalDiasComTreino,
                totalRegistros,
                totalPresencas,
                totalAtrasos,
                totalFaltas,
                totalFaltasJustificadas,
                percentualGeral,
                evolucaoDiaria,
                resumoPorCategoria
        );
    }

    @Transactional(readOnly = true)
    public List<ResumoFrequenciaAlunoDto> obterResumoAlunosDashboard(LocalDate dataInicio,
                                                                     LocalDate dataFim,
                                                                     String categoria) {
        LocalDate inicio = resolverDataInicio(dataInicio, 30);
        LocalDate fim = resolverDataFim(dataFim);
        validarPeriodo(inicio, fim);

        Map<Long, List<Frequencia>> porAluno = frequenciaRepository.buscarNoPeriodo(inicio, fim).stream()
                .filter(f -> filtrarPorCategoria(f, categoria))
                .collect(Collectors.groupingBy(
                        f -> f.getAluno().getId(),
                        LinkedHashMap::new,
                        Collectors.toList()));

        return porAluno.values().stream()
                .map(lista -> montarResumoAluno(lista.get(0).getAluno(), lista))
                .sorted(Comparator.comparingDouble(ResumoFrequenciaAlunoDto::percentualPresenca)
                        .thenComparing(ResumoFrequenciaAlunoDto::alunoNome, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    private ResumoFrequenciaAlunoDto montarResumoAluno(Aluno aluno, List<Frequencia> registros) {
        long presentes = contarPorStatus(registros, StatusPresenca.PRESENTE);
        long atrasos = contarPorStatus(registros, StatusPresenca.ATRASO);
        long faltas = contarPorStatus(registros, StatusPresenca.FALTA);
        long justificadas = contarPorStatus(registros, StatusPresenca.FALTA_JUSTIFICADA);

        LocalDate ultimaPresenca = registros.stream()
                .filter(f -> f.getStatus().contaComoPresenca())
                .map(Frequencia::getDataTreino)
                .max(LocalDate::compareTo)
                .orElse(null);

        return new ResumoFrequenciaAlunoDto(
                aluno.getId(),
                aluno.getNome(),
                normalizarCategoria(aluno.getCategoria()),
                aluno.getAtivo(),
                registros.size(),
                presentes,
                atrasos,
                faltas,
                justificadas,
                calcularPercentual(presentes + atrasos, registros.size()),
                ultimaPresenca
        );
    }

    @Transactional(readOnly = true)
    public List<FrequenciaResponseDto> listarMinhaFrequencia(LocalDate dataInicio, LocalDate dataFim) {
        Aluno aluno = obterAlunoAutenticado();
        LocalDate inicio = resolverDataInicio(dataInicio, 90);
        LocalDate fim = resolverDataFim(dataFim);
        validarPeriodo(inicio, fim);

        return frequenciaMapper.toResponseDtoList(
                frequenciaRepository.buscarPorAlunoNoPeriodo(aluno.getId(), inicio, fim));
    }

    @Transactional(readOnly = true)
    public ResumoFrequenciaAlunoDto obterMeuResumo(LocalDate dataInicio, LocalDate dataFim) {
        Aluno aluno = obterAlunoAutenticado();
        LocalDate inicio = resolverDataInicio(dataInicio, 90);
        LocalDate fim = resolverDataFim(dataFim);
        validarPeriodo(inicio, fim);

        List<Frequencia> registros = frequenciaRepository.buscarPorAlunoNoPeriodo(aluno.getId(), inicio, fim);
        return montarResumoAluno(aluno, registros);
    }

    private Aluno obterAlunoAutenticado() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || authentication.getName() == null) {
            throw new RegraNegocioException("Aluno autenticado não identificado.");
        }

        Long usuarioId;
        try {
            usuarioId = Long.valueOf(authentication.getName());
        } catch (NumberFormatException ex) {
            throw new RegraNegocioException("Identificador do usuário no token é inválido.");
        }

        return alunoRepository.buscarPorUsuarioIdDetalhado(usuarioId)
                .orElseThrow(() -> new RegraNegocioException("Perfil de aluno não encontrado para o usuário autenticado."));
    }

    private Aluno obterAlunoOuFalhar(Long alunoId) {
        return alunoRepository.findById(alunoId)
                .orElseThrow(() -> new RegraNegocioException("Aluno não encontrado para o id: " + alunoId));
    }

    private LocalDate resolverDataInicio(LocalDate dataInicio, int diasPadrao) {
        return dataInicio != null ? dataInicio : LocalDate.now().minusDays(diasPadrao);
    }

    private LocalDate resolverDataFim(LocalDate dataFim) {
        return dataFim != null ? dataFim : LocalDate.now();
    }

    private void validarPeriodo(LocalDate inicio, LocalDate fim) {
        if (inicio.isAfter(fim)) {
            throw new RegraNegocioException("A data inicial não pode ser posterior à data final.");
        }
    }

    private boolean filtrarPorCategoria(Frequencia frequencia, String categoria) {
        if (categoria == null || categoria.isBlank()) {
            return true;
        }
        String categoriaAluno = frequencia.getAluno().getCategoria();
        return categoriaAluno != null && categoriaAluno.equalsIgnoreCase(categoria.trim());
    }

    private String normalizarCategoria(String categoria) {
        return (categoria == null || categoria.isBlank()) ? "Sem categoria" : categoria.trim();
    }

    private long contarPorStatus(List<Frequencia> registros, StatusPresenca status) {
        return registros.stream().filter(f -> f.getStatus() == status).count();
    }

    private double calcularPercentual(long presencasEfetivas, long total) {
        if (total == 0) {
            return 0.0;
        }
        return Math.round((presencasEfetivas * 10000.0) / total) / 100.0;
    }
}
