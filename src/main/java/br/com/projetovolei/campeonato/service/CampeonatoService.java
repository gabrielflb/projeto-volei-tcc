package br.com.projetovolei.campeonato.service;

import br.com.projetovolei.aluno.domain.entity.Aluno;
import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.aluno.repository.interfaces.AlunoRepository;
import br.com.projetovolei.campeonato.domain.dto.*;
import br.com.projetovolei.campeonato.domain.entity.Campeonato;
import br.com.projetovolei.campeonato.domain.entity.ParticipacaoCampeonato;
import br.com.projetovolei.campeonato.mapper.CampeonatoMapper;
import br.com.projetovolei.campeonato.repository.interfaces.CampeonatoRepository;
import br.com.projetovolei.campeonato.repository.interfaces.ParticipacaoCampeonatoRepository;
import br.com.projetovolei.exception.RegraNegocioException;
import br.com.projetovolei.notificacao.domain.dto.NotificacaoCampeonatoResultadoDto;
import br.com.projetovolei.notificacao.service.CampeonatoNotificacaoService;
import br.com.projetovolei.professor.domain.entity.Professor;
import br.com.projetovolei.professor.service.ProfessorService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Period;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class CampeonatoService {

    private final CampeonatoRepository campeonatoRepository;
    private final ParticipacaoCampeonatoRepository participacaoRepository;
    private final AlunoRepository alunoRepository;
    private final ProfessorService professorService;
    private final CampeonatoMapper campeonatoMapper;
    private final CampeonatoNotificacaoService campeonatoNotificacaoService;

    @Transactional
    public CampeonatoResponseDto cadastrar(CampeonatoRequestDto request) {
        validarDatasEIdades(request);

        Professor professor = professorService.obterProfessorAutenticado();
        Campeonato novoCampeonato = campeonatoMapper.toEntity(request);
        novoCampeonato.setProfessorResponsavel(professor);

        Campeonato campeonatoSalvo = campeonatoRepository.save(novoCampeonato);
        List<Aluno> destinatarios = resolverParticipantesIniciais(campeonatoSalvo, request.getParticipantesIds());

        NotificacaoCampeonatoResultadoDto resumoNotificacao = null;
        if (!Boolean.FALSE.equals(request.getNotificarParticipantes())) {
            resumoNotificacao = campeonatoNotificacaoService.notificarParticipantes(campeonatoSalvo, destinatarios);
        }

        CampeonatoResponseDto response = campeonatoMapper.toResponseDto(campeonatoSalvo);
        response.setResumoNotificacao(resumoNotificacao);
        return response;
    }

    @Transactional(readOnly = true)
    public List<CampeonatoResponseDto> listar(Integer idade,
                                              Integer idadeMinima,
                                              Integer idadeMaxima,
                                              DivisaoTurma divisaoTurma,
                                              GeneroTurma generoTurma,
                                              Boolean ativo) {
        if (idadeMinima != null && idadeMaxima != null && idadeMinima > idadeMaxima) {
            throw new RegraNegocioException("A idade mínima do filtro não pode ser maior que a idade máxima.");
        }

        List<Campeonato> filtrados = campeonatoRepository.buscarTodosDetalhados().stream()
                .filter(c -> ativo == null || ativo.equals(c.getAtivo()))
                .filter(c -> divisaoTurma == null || c.getDivisaoTurma() == divisaoTurma)
                .filter(c -> generoTurma == null || c.getGeneroTurma() == generoTurma)
                .filter(c -> idade == null || idadeCompativel(c, idade))
                .filter(c -> idadeMinima == null || c.getIdadeMaxima() == null || c.getIdadeMaxima() >= idadeMinima)
                .filter(c -> idadeMaxima == null || c.getIdadeMinima() == null || c.getIdadeMinima() <= idadeMaxima)
                .toList();

        return campeonatoMapper.toResponseDtoList(filtrados);
    }

    @Transactional(readOnly = true)
    public CampeonatoResponseDto buscarPorId(Long id) {
        return campeonatoMapper.toResponseDto(obterCampeonatoOuFalhar(id));
    }

    @Transactional
    public CampeonatoResponseDto atualizar(Long id, CampeonatoRequestDto request) {
        validarDatasEIdades(request);

        Campeonato existente = obterCampeonatoOuFalhar(id);
        campeonatoMapper.updateEntityFromDto(request, existente);

        return campeonatoMapper.toResponseDto(campeonatoRepository.save(existente));
    }

    @Transactional
    public CampeonatoResponseDto alterarStatus(Long id, boolean ativo) {
        Campeonato existente = obterCampeonatoOuFalhar(id);
        existente.setAtivo(ativo);
        return campeonatoMapper.toResponseDto(campeonatoRepository.save(existente));
    }

    @Transactional
    public CampeonatoResponseDto lancarResultado(Long campeonatoId, LancarResultadoCampeonatoRequestDto request) {
        Campeonato campeonato = obterCampeonatoOuFalhar(campeonatoId);

        String resultadoTexto = request.getResultadoEquipe().trim();
        String observacaoTexto = (request.getObservacaoResultado() == null || request.getObservacaoResultado().isBlank())
                ? null
                : request.getObservacaoResultado().trim();

        campeonato.setColocacaoEquipe(request.getColocacaoEquipe());
        campeonato.setResultadoEquipe(resultadoTexto);
        campeonato.setObservacaoResultado(observacaoTexto);
        campeonato.setDataResultado(LocalDateTime.now());

        if (!Boolean.FALSE.equals(request.getEncerrarCampeonato())) {
            campeonato.setAtivo(Boolean.FALSE);
        }

        if (request.getParticipantesIds() != null && !request.getParticipantesIds().isEmpty()) {
            Set<Long> idsUnicos = new LinkedHashSet<>(request.getParticipantesIds());
            for (Long alunoId : idsUnicos) {
                boolean jaInscrito = participacaoRepository.existsByCampeonatoIdAndAlunoId(campeonatoId, alunoId);
                if (!jaInscrito) {
                    Aluno aluno = alunoRepository.findById(alunoId)
                            .orElseThrow(() -> new RegraNegocioException("Aluno não encontrado para o id: " + alunoId));
                    ParticipacaoCampeonato novaParticipacao = ParticipacaoCampeonato.builder()
                            .campeonato(campeonato)
                            .aluno(aluno)
                            .resultado(resultadoTexto)
                            .observacao(observacaoTexto)
                            .build();
                    campeonato.getParticipacoes().add(participacaoRepository.save(novaParticipacao));
                }
            }
        }

        List<ParticipacaoCampeonato> participacoes = participacaoRepository.buscarPorCampeonato(campeonatoId);
        for (ParticipacaoCampeonato participacao : participacoes) {
            participacao.setResultado(resultadoTexto);
            if (observacaoTexto != null && (participacao.getObservacao() == null || participacao.getObservacao().isBlank())) {
                participacao.setObservacao(observacaoTexto);
            }
        }
        if (!participacoes.isEmpty()) {
            participacaoRepository.saveAll(participacoes);
        }

        return campeonatoMapper.toResponseDto(campeonatoRepository.save(campeonato));
    }

    @Transactional
    public void remover(Long id) {
        Campeonato existente = obterCampeonatoOuFalhar(id);
        campeonatoRepository.delete(existente);
    }

    @Transactional
    public ParticipacaoCampeonatoResponseDto inscreverAluno(Long campeonatoId, InscricaoCampeonatoRequestDto request) {
        Campeonato campeonato = obterCampeonatoOuFalhar(campeonatoId);
        if (!Boolean.TRUE.equals(campeonato.getAtivo())) {
            throw new RegraNegocioException("Não é possível inscrever alunos em um campeonato inativo.");
        }

        Aluno aluno = alunoRepository.findById(request.getAlunoId())
                .orElseThrow(() -> new RegraNegocioException("Aluno não encontrado para o id: " + request.getAlunoId()));

        if (!Boolean.TRUE.equals(aluno.getAtivo())) {
            throw new RegraNegocioException("Não é possível inscrever um aluno inativo no campeonato.");
        }

        if (participacaoRepository.existsByCampeonatoIdAndAlunoId(campeonatoId, aluno.getId())) {
            throw new RegraNegocioException("Este aluno já está inscrito neste campeonato.");
        }

        validarElegibilidadeAluno(campeonato, aluno);

        ParticipacaoCampeonato participacao = ParticipacaoCampeonato.builder()
                .campeonato(campeonato)
                .aluno(aluno)
                .posicaoJogada(request.getPosicaoJogada())
                .resultado(request.getResultado())
                .observacao(request.getObservacao())
                .build();

        ParticipacaoCampeonato participacaoSalva = participacaoRepository.save(participacao);
        campeonatoNotificacaoService.notificarParticipantes(campeonato, List.of(aluno));

        return campeonatoMapper.toParticipacaoResponseDto(participacaoSalva);
    }

    @Transactional
    public ParticipacaoCampeonatoResponseDto atualizarParticipacao(Long campeonatoId,
                                                                   Long alunoId,
                                                                   AtualizarParticipacaoRequestDto request) {
        ParticipacaoCampeonato participacao = participacaoRepository
                .findByCampeonatoIdAndAlunoId(campeonatoId, alunoId)
                .orElseThrow(() -> new RegraNegocioException(
                        "Participação não encontrada para o aluno " + alunoId + " no campeonato " + campeonatoId + "."));

        participacao.setPosicaoJogada(request.posicaoJogada());
        participacao.setResultado(request.resultado());
        participacao.setObservacao(request.observacao());

        return campeonatoMapper.toParticipacaoResponseDto(participacaoRepository.save(participacao));
    }

    @Transactional
    public void removerParticipacao(Long campeonatoId, Long alunoId) {
        ParticipacaoCampeonato participacao = participacaoRepository
                .findByCampeonatoIdAndAlunoId(campeonatoId, alunoId)
                .orElseThrow(() -> new RegraNegocioException(
                        "Participação não encontrada para o aluno " + alunoId + " no campeonato " + campeonatoId + "."));

        participacaoRepository.delete(participacao);
    }

    @Transactional(readOnly = true)
    public List<ParticipacaoCampeonatoResponseDto> listarParticipantes(Long campeonatoId) {
        obterCampeonatoOuFalhar(campeonatoId);
        return campeonatoMapper.toParticipacaoResponseDtoList(
                participacaoRepository.buscarPorCampeonato(campeonatoId));
    }

    @Transactional(readOnly = true)
    public List<CampeonatoJogadoDto> listarCampeonatosJogadosPorAluno(Long alunoId) {
        if (!alunoRepository.existsById(alunoId)) {
            throw new RegraNegocioException("Aluno não encontrado para o id: " + alunoId);
        }
        return campeonatoMapper.toCampeonatoJogadoDtoList(participacaoRepository.buscarPorAluno(alunoId));
    }

    private Campeonato obterCampeonatoOuFalhar(Long id) {
        return campeonatoRepository.buscarPorIdDetalhado(id)
                .orElseThrow(() -> new RegraNegocioException("Campeonato não encontrado para o id: " + id));
    }

    private void validarDatasEIdades(CampeonatoRequestDto request) {
        if (request.getDataFim() != null && request.getDataFim().isBefore(request.getDataInicio())) {
            throw new RegraNegocioException("A data de término do campeonato não pode ser anterior à data de início.");
        }
        if (request.getIdadeMinima() != null && request.getIdadeMaxima() != null
                && request.getIdadeMinima() > request.getIdadeMaxima()) {
            throw new RegraNegocioException("A idade mínima do campeonato não pode ser maior que a idade máxima.");
        }
    }

    private List<Aluno> resolverParticipantesIniciais(Campeonato campeonato, List<Long> participantesIds) {
        if (participantesIds != null && !participantesIds.isEmpty()) {
            Set<Long> idsUnicos = new LinkedHashSet<>(participantesIds);
            List<Aluno> inscritos = new ArrayList<>();

            for (Long alunoId : idsUnicos) {
                Aluno aluno = alunoRepository.findById(alunoId)
                        .orElseThrow(() -> new RegraNegocioException("Aluno não encontrado para o id: " + alunoId));
                if (!Boolean.TRUE.equals(aluno.getAtivo())) {
                    throw new RegraNegocioException("Não é possível inscrever o aluno inativo: " + aluno.getNome());
                }
                validarElegibilidadeAluno(campeonato, aluno);

                ParticipacaoCampeonato participacao = ParticipacaoCampeonato.builder()
                        .campeonato(campeonato)
                        .aluno(aluno)
                        .build();
                campeonato.getParticipacoes().add(participacaoRepository.save(participacao));
                inscritos.add(aluno);
            }
            return inscritos;
        }

        return alunoRepository.findByAtivoTrue().stream()
                .filter(aluno -> isAlunoElegivel(campeonato, aluno))
                .toList();
    }

    private void validarElegibilidadeAluno(Campeonato campeonato, Aluno aluno) {
        if (campeonato.getDivisaoTurma() != null) {
            if (aluno.getDivisaoTurma() == null) {
                throw new RegraNegocioException(
                        "O aluno precisa estar vinculado à divisão " + campeonato.getDivisaoTurma().getDescricao()
                                + " para participar deste campeonato.");
            }
            if (aluno.getDivisaoTurma() != campeonato.getDivisaoTurma()) {
                throw new RegraNegocioException(
                        "Divisão incompatível: campeonato exige " + campeonato.getDivisaoTurma().getDescricao()
                                + ", mas o aluno está em " + aluno.getDivisaoTurma().getDescricao() + ".");
            }
        }

        if (campeonato.getGeneroTurma() != null && campeonato.getGeneroTurma() != GeneroTurma.MISTO) {
            if (aluno.getGeneroTurma() == null) {
                throw new RegraNegocioException(
                        "O aluno precisa estar vinculado à turma " + campeonato.getGeneroTurma().getDescricao()
                                + " para participar deste campeonato.");
            }
            if (aluno.getGeneroTurma() != campeonato.getGeneroTurma()) {
                throw new RegraNegocioException(
                        "Turma incompatível: campeonato exige " + campeonato.getGeneroTurma().getDescricao()
                                + ", mas o aluno está em " + aluno.getGeneroTurma().getDescricao() + ".");
            }
        }

        if (aluno.getDataNascimento() != null
                && (campeonato.getIdadeMinima() != null || campeonato.getIdadeMaxima() != null)) {
            LocalDate referencia = campeonato.getDataInicio() != null ? campeonato.getDataInicio() : LocalDate.now();
            int idadeAluno = Period.between(aluno.getDataNascimento(), referencia).getYears();

            if (!idadeCompativel(campeonato, idadeAluno)) {
                throw new RegraNegocioException(
                        "Idade do aluno (" + idadeAluno + " anos) fora da faixa permitida para o campeonato.");
            }
        }
    }

    private boolean isAlunoElegivel(Campeonato campeonato, Aluno aluno) {
        if (campeonato.getDivisaoTurma() != null && aluno.getDivisaoTurma() != campeonato.getDivisaoTurma()) {
            return false;
        }
        if (campeonato.getGeneroTurma() != null
                && campeonato.getGeneroTurma() != GeneroTurma.MISTO
                && aluno.getGeneroTurma() != campeonato.getGeneroTurma()) {
            return false;
        }
        if (campeonato.getIdadeMinima() != null || campeonato.getIdadeMaxima() != null) {
            if (aluno.getDataNascimento() == null) {
                return false;
            }
            LocalDate referencia = campeonato.getDataInicio() != null ? campeonato.getDataInicio() : LocalDate.now();
            int idadeAluno = Period.between(aluno.getDataNascimento(), referencia).getYears();
            return idadeCompativel(campeonato, idadeAluno);
        }
        return true;
    }

    private boolean idadeCompativel(Campeonato campeonato, int idade) {
        boolean acimaMinima = campeonato.getIdadeMinima() == null || idade >= campeonato.getIdadeMinima();
        boolean abaixoMaxima = campeonato.getIdadeMaxima() == null || idade <= campeonato.getIdadeMaxima();
        return acimaMinima && abaixoMaxima;
    }
}
