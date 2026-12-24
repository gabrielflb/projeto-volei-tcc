package br.com.projetovolei.frequencia.controller;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.frequencia.controller.interfaces.FrequenciaControllerApi;
import br.com.projetovolei.frequencia.domain.dto.*;
import br.com.projetovolei.frequencia.domain.enums.StatusPresenca;
import br.com.projetovolei.frequencia.service.FrequenciaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequiredArgsConstructor
public class FrequenciaControllerImpl implements FrequenciaControllerApi {

    private final FrequenciaService frequenciaService;

    @Override
    public ResponseEntity<List<FrequenciaResponseDto>> listarMinhaFrequencia(LocalDate dataInicio,
                                                                             LocalDate dataFim) {
        return ResponseEntity.ok(frequenciaService.listarMinhaFrequencia(dataInicio, dataFim));
    }

    @Override
    public ResponseEntity<ResumoFrequenciaAlunoDto> obterMeuResumo(LocalDate dataInicio,
                                                                   LocalDate dataFim) {
        return ResponseEntity.ok(frequenciaService.obterMeuResumo(dataInicio, dataFim));
    }

    @Override
    public ResponseEntity<FrequenciaResponseDto> registrar(FrequenciaRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(frequenciaService.registrar(request));
    }

    @Override
    public ResponseEntity<List<FrequenciaResponseDto>> registrarChamadaEmLote(ChamadaLoteRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(frequenciaService.registrarChamadaEmLote(request));
    }

    @Override
    public ResponseEntity<AulaChamadaResponseDto> lancarAulaChamada(LancarAulaChamadaRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(frequenciaService.lancarAulaChamada(request));
    }

    @Override
    public ResponseEntity<List<AulaChamadaResponseDto>> listarAulasChamada(DivisaoTurma divisaoTurma,
                                                                           GeneroTurma generoTurma) {
        return ResponseEntity.ok(frequenciaService.listarAulasChamada(divisaoTurma, generoTurma));
    }

    @Override
    public ResponseEntity<List<FrequenciaResponseDto>> listar(LocalDate dataInicio,
                                                              LocalDate dataFim,
                                                              Long alunoId,
                                                              StatusPresenca status,
                                                              String categoria) {
        return ResponseEntity.ok(frequenciaService.listar(dataInicio, dataFim, alunoId, status, categoria));
    }

    @Override
    public ResponseEntity<FrequenciaResponseDto> buscarPorId(Long id) {
        return ResponseEntity.ok(frequenciaService.buscarPorId(id));
    }

    @Override
    public ResponseEntity<FrequenciaResponseDto> atualizar(Long id, FrequenciaRequestDto request) {
        return ResponseEntity.ok(frequenciaService.atualizar(id, request));
    }

    @Override
    public ResponseEntity<Void> remover(Long id) {
        frequenciaService.remover(id);
        return ResponseEntity.noContent().build();
    }

    @Override
    public ResponseEntity<List<FrequenciaResponseDto>> listarPorAluno(Long alunoId,
                                                                      LocalDate dataInicio,
                                                                      LocalDate dataFim) {
        return ResponseEntity.ok(frequenciaService.listarPorAluno(alunoId, dataInicio, dataFim));
    }

    @Override
    public ResponseEntity<ResumoFrequenciaAlunoDto> obterResumoAluno(Long alunoId,
                                                                     LocalDate dataInicio,
                                                                     LocalDate dataFim) {
        return ResponseEntity.ok(frequenciaService.obterResumoAluno(alunoId, dataInicio, dataFim));
    }

    @Override
    public ResponseEntity<DashboardFrequenciaDto> obterDashboard(LocalDate dataInicio,
                                                                 LocalDate dataFim,
                                                                 String categoria) {
        return ResponseEntity.ok(frequenciaService.obterDashboard(dataInicio, dataFim, categoria));
    }

    @Override
    public ResponseEntity<List<ResumoFrequenciaAlunoDto>> obterResumoAlunosDashboard(LocalDate dataInicio,
                                                                                     LocalDate dataFim,
                                                                                     String categoria) {
        return ResponseEntity.ok(frequenciaService.obterResumoAlunosDashboard(dataInicio, dataFim, categoria));
    }
}
