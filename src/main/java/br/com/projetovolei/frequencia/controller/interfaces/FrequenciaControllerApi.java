package br.com.projetovolei.frequencia.controller.interfaces;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.frequencia.domain.dto.*;
import br.com.projetovolei.frequencia.domain.enums.StatusPresenca;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RequestMapping("/api/frequencias")
public interface FrequenciaControllerApi {

    // --- Dashboard e Histórico do próprio Aluno ---

    @GetMapping("/minha/historico")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_ALUNO')")
    ResponseEntity<List<FrequenciaResponseDto>> listarMinhaFrequencia(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFim);

    @GetMapping("/minha/resumo")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_ALUNO')")
    ResponseEntity<ResumoFrequenciaAlunoDto> obterMeuResumo(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFim);

    // --- Controle completo restrito ao Professor Master ---

    @PostMapping
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<FrequenciaResponseDto> registrar(@Valid @RequestBody FrequenciaRequestDto request);

    @PostMapping("/chamada")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<List<FrequenciaResponseDto>> registrarChamadaEmLote(@Valid @RequestBody ChamadaLoteRequestDto request);

    @PostMapping("/aulas")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<AulaChamadaResponseDto> lancarAulaChamada(@Valid @RequestBody LancarAulaChamadaRequestDto request);

    @GetMapping("/aulas")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<List<AulaChamadaResponseDto>> listarAulasChamada(
            @RequestParam(required = false) DivisaoTurma divisaoTurma,
            @RequestParam(required = false) GeneroTurma generoTurma);

    @GetMapping
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<List<FrequenciaResponseDto>> listar(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFim,
            @RequestParam(required = false) Long alunoId,
            @RequestParam(required = false) StatusPresenca status,
            @RequestParam(required = false) String categoria);

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<FrequenciaResponseDto> buscarPorId(@PathVariable Long id);

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<FrequenciaResponseDto> atualizar(@PathVariable Long id,
                                                    @Valid @RequestBody FrequenciaRequestDto request);

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<Void> remover(@PathVariable Long id);

    @GetMapping("/aluno/{alunoId}")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<List<FrequenciaResponseDto>> listarPorAluno(
            @PathVariable Long alunoId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFim);

    @GetMapping("/aluno/{alunoId}/resumo")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<ResumoFrequenciaAlunoDto> obterResumoAluno(
            @PathVariable Long alunoId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFim);

    @GetMapping("/dashboard")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<DashboardFrequenciaDto> obterDashboard(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFim,
            @RequestParam(required = false) String categoria);

    @GetMapping("/dashboard/alunos")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<List<ResumoFrequenciaAlunoDto>> obterResumoAlunosDashboard(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFim,
            @RequestParam(required = false) String categoria);
}
