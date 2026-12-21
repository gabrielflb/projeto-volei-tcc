package br.com.projetovolei.aluno.controller.interfaces;

import br.com.projetovolei.aluno.domain.dto.AlunoRequestDto;
import br.com.projetovolei.aluno.domain.dto.AlunoResponseDto;
import br.com.projetovolei.aluno.domain.dto.AtualizarMeuPerfilAlunoDto;
import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.campeonato.domain.dto.CampeonatoJogadoDto;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RequestMapping("/api/alunos")
public interface AlunoControllerApi {

    // --- Autoatendimento do Aluno (somente foto, endereço, e-mail e telefone) ---

    @GetMapping("/meu-perfil")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_ALUNO')")
    ResponseEntity<AlunoResponseDto> buscarMeuPerfil();

    @PutMapping("/meu-perfil")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_ALUNO')")
    ResponseEntity<AlunoResponseDto> atualizarMeuPerfil(@Valid @RequestBody AtualizarMeuPerfilAlunoDto request);

    @PutMapping(value = "/meu-perfil/foto", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAuthority('SCOPE_ROLE_ALUNO')")
    ResponseEntity<AlunoResponseDto> atualizarMinhaFoto(@RequestPart("foto") MultipartFile foto);

    @GetMapping("/meu-perfil/foto")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_ALUNO')")
    ResponseEntity<Resource> buscarMinhaFoto();

    // --- Gestão completa restrita ao Professor Master ---

    @PostMapping
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<AlunoResponseDto> cadastrar(@Valid @RequestBody AlunoRequestDto request);

    @GetMapping
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<List<AlunoResponseDto>> listarTodos(
            @RequestParam(required = false) DivisaoTurma divisaoTurma,
            @RequestParam(required = false) GeneroTurma generoTurma,
            @RequestParam(required = false) Integer idadeMinima,
            @RequestParam(required = false) Integer idadeMaxima);

    @GetMapping("/meus")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<List<AlunoResponseDto>> listarMeusAlunos();

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<AlunoResponseDto> buscarPorId(@PathVariable Long id);

    @GetMapping("/{id}/campeonatos")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<List<CampeonatoJogadoDto>> listarCampeonatosJogados(@PathVariable Long id);

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<AlunoResponseDto> atualizar(@PathVariable Long id, @Valid @RequestBody AlunoRequestDto request);

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<AlunoResponseDto> alterarStatus(@PathVariable Long id, @RequestParam boolean ativo);

    @PutMapping(value = "/{id}/foto", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<AlunoResponseDto> atualizarFoto(@PathVariable Long id, @RequestPart("foto") MultipartFile foto);

    @GetMapping("/{id}/foto")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<Resource> buscarFoto(@PathVariable Long id);

    @DeleteMapping("/{id}/foto")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<Void> removerFoto(@PathVariable Long id);

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<Void> remover(@PathVariable Long id);
}
