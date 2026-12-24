package br.com.projetovolei.campeonato.controller;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.campeonato.controller.interfaces.CampeonatoControllerApi;
import br.com.projetovolei.campeonato.domain.dto.*;
import br.com.projetovolei.campeonato.service.CampeonatoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class CampeonatoControllerImpl implements CampeonatoControllerApi {

    private final CampeonatoService campeonatoService;

    @Override
    public ResponseEntity<CampeonatoResponseDto> cadastrar(CampeonatoRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(campeonatoService.cadastrar(request));
    }

    @Override
    public ResponseEntity<List<CampeonatoResponseDto>> listar(Integer idade,
                                                              Integer idadeMinima,
                                                              Integer idadeMaxima,
                                                              DivisaoTurma divisaoTurma,
                                                              GeneroTurma generoTurma,
                                                              Boolean ativo) {
        return ResponseEntity.ok(campeonatoService.listar(idade, idadeMinima, idadeMaxima, divisaoTurma, generoTurma, ativo));
    }

    @Override
    public ResponseEntity<CampeonatoResponseDto> buscarPorId(Long id) {
        return ResponseEntity.ok(campeonatoService.buscarPorId(id));
    }

    @Override
    public ResponseEntity<CampeonatoResponseDto> atualizar(Long id, CampeonatoRequestDto request) {
        return ResponseEntity.ok(campeonatoService.atualizar(id, request));
    }

    @Override
    public ResponseEntity<CampeonatoResponseDto> alterarStatus(Long id, boolean ativo) {
        return ResponseEntity.ok(campeonatoService.alterarStatus(id, ativo));
    }

    @Override
    public ResponseEntity<CampeonatoResponseDto> lancarResultado(Long id, LancarResultadoCampeonatoRequestDto request) {
        return ResponseEntity.ok(campeonatoService.lancarResultado(id, request));
    }

    @Override
    public ResponseEntity<Void> remover(Long id) {
        campeonatoService.remover(id);
        return ResponseEntity.noContent().build();
    }

    @Override
    public ResponseEntity<ParticipacaoCampeonatoResponseDto> inscreverAluno(Long id,
                                                                            InscricaoCampeonatoRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(campeonatoService.inscreverAluno(id, request));
    }

    @Override
    public ResponseEntity<List<ParticipacaoCampeonatoResponseDto>> listarParticipantes(Long id) {
        return ResponseEntity.ok(campeonatoService.listarParticipantes(id));
    }

    @Override
    public ResponseEntity<ParticipacaoCampeonatoResponseDto> atualizarParticipacao(
            Long id,
            Long alunoId,
            AtualizarParticipacaoRequestDto request) {
        return ResponseEntity.ok(campeonatoService.atualizarParticipacao(id, alunoId, request));
    }

    @Override
    public ResponseEntity<Void> removerParticipacao(Long id, Long alunoId) {
        campeonatoService.removerParticipacao(id, alunoId);
        return ResponseEntity.noContent().build();
    }
}
