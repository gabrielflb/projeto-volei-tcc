package br.com.projetovolei.professor.controller;

import br.com.projetovolei.professor.controller.interfaces.ProfessorControllerApi;
import br.com.projetovolei.aluno.domain.dto.AlunoResponseDto;
import br.com.projetovolei.professor.domain.dto.ProfessorRequestDto;
import br.com.projetovolei.professor.domain.dto.ProfessorResponseDto;
import br.com.projetovolei.aluno.service.AlunoService;
import br.com.projetovolei.professor.service.ProfessorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class ProfessorControllerImpl implements ProfessorControllerApi {

    private final ProfessorService professorService;
    private final AlunoService alunoService;

    @Override
    public ResponseEntity<ProfessorResponseDto> cadastrar(ProfessorRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(professorService.cadastrar(request));
    }

    @Override
    public ResponseEntity<List<ProfessorResponseDto>> listarTodos() {
        return ResponseEntity.ok(professorService.listarTodos());
    }

    @Override
    public ResponseEntity<ProfessorResponseDto> buscarPerfilAutenticado() {
        return ResponseEntity.ok(professorService.buscarPerfilAutenticado());
    }

    @Override
    public ResponseEntity<ProfessorResponseDto> buscarPorId(Long id) {
        return ResponseEntity.ok(professorService.buscarPorId(id));
    }

    @Override
    public ResponseEntity<List<AlunoResponseDto>> listarAlunosPorProfessor(Long id) {
        return ResponseEntity.ok(alunoService.listarPorProfessor(id));
    }

    @Override
    public ResponseEntity<ProfessorResponseDto> atualizar(Long id, ProfessorRequestDto request) {
        return ResponseEntity.ok(professorService.atualizar(id, request));
    }

    @Override
    public ResponseEntity<ProfessorResponseDto> alterarStatus(Long id, boolean ativo) {
        return ResponseEntity.ok(professorService.alterarStatus(id, ativo));
    }

    @Override
    public ResponseEntity<Void> remover(Long id) {
        professorService.remover(id);
        return ResponseEntity.noContent().build();
    }
}
