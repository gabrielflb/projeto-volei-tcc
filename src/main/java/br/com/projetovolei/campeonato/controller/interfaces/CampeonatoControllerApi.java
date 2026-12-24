package br.com.projetovolei.campeonato.controller.interfaces;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.campeonato.domain.dto.*;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequestMapping("/api/campeonatos")
public interface CampeonatoControllerApi {

    @PostMapping
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<CampeonatoResponseDto> cadastrar(@Valid @RequestBody CampeonatoRequestDto request);

    @GetMapping
    @PreAuthorize("hasAnyAuthority('SCOPE_ROLE_PROFESSOR', 'SCOPE_ROLE_ALUNO')")
    ResponseEntity<List<CampeonatoResponseDto>> listar(
            @RequestParam(required = false) Integer idade,
            @RequestParam(required = false) Integer idadeMinima,
            @RequestParam(required = false) Integer idadeMaxima,
            @RequestParam(required = false) DivisaoTurma divisaoTurma,
            @RequestParam(required = false) GeneroTurma generoTurma,
            @RequestParam(required = false) Boolean ativo);

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('SCOPE_ROLE_PROFESSOR', 'SCOPE_ROLE_ALUNO')")
    ResponseEntity<CampeonatoResponseDto> buscarPorId(@PathVariable Long id);

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<CampeonatoResponseDto> atualizar(@PathVariable Long id,
                                                    @Valid @RequestBody CampeonatoRequestDto request);

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<CampeonatoResponseDto> alterarStatus(@PathVariable Long id, @RequestParam boolean ativo);

    @PostMapping("/{id}/resultado")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<CampeonatoResponseDto> lancarResultado(
            @PathVariable Long id,
            @Valid @RequestBody LancarResultadoCampeonatoRequestDto request);

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<Void> remover(@PathVariable Long id);

    @PostMapping("/{id}/alunos")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<ParticipacaoCampeonatoResponseDto> inscreverAluno(
            @PathVariable Long id,
            @Valid @RequestBody InscricaoCampeonatoRequestDto request);

    @GetMapping("/{id}/alunos")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<List<ParticipacaoCampeonatoResponseDto>> listarParticipantes(@PathVariable Long id);

    @PutMapping("/{id}/alunos/{alunoId}")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<ParticipacaoCampeonatoResponseDto> atualizarParticipacao(
            @PathVariable Long id,
            @PathVariable Long alunoId,
            @Valid @RequestBody AtualizarParticipacaoRequestDto request);

    @DeleteMapping("/{id}/alunos/{alunoId}")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<Void> removerParticipacao(@PathVariable Long id, @PathVariable Long alunoId);
}
