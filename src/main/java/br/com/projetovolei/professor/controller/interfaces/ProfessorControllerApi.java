package br.com.projetovolei.professor.controller.interfaces;

import br.com.projetovolei.aluno.domain.dto.AlunoResponseDto;
import br.com.projetovolei.professor.domain.dto.ProfessorRequestDto;
import br.com.projetovolei.professor.domain.dto.ProfessorResponseDto;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequestMapping("/api/professores")
@PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
public interface ProfessorControllerApi {

    @PostMapping
    ResponseEntity<ProfessorResponseDto> cadastrar(@Valid @RequestBody ProfessorRequestDto request);

    @GetMapping
    ResponseEntity<List<ProfessorResponseDto>> listarTodos();

    @GetMapping("/me")
    ResponseEntity<ProfessorResponseDto> buscarPerfilAutenticado();

    @GetMapping("/{id}")
    ResponseEntity<ProfessorResponseDto> buscarPorId(@PathVariable Long id);

    @GetMapping("/{id}/alunos")
    ResponseEntity<List<AlunoResponseDto>> listarAlunosPorProfessor(@PathVariable Long id);

    @PutMapping("/{id}")
    ResponseEntity<ProfessorResponseDto> atualizar(@PathVariable Long id, @Valid @RequestBody ProfessorRequestDto request);

    @PatchMapping("/{id}/status")
    ResponseEntity<ProfessorResponseDto> alterarStatus(@PathVariable Long id, @RequestParam boolean ativo);

    @DeleteMapping("/{id}")
    ResponseEntity<Void> remover(@PathVariable Long id);
}
