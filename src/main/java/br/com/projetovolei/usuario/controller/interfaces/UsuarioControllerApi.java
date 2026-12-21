package br.com.projetovolei.usuario.controller.interfaces;

import br.com.projetovolei.usuario.domain.dto.UsuarioRequestDto;
import br.com.projetovolei.usuario.domain.dto.UsuarioResponseDto;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequestMapping("/api/usuarios")
public interface UsuarioControllerApi {

    @PostMapping
    ResponseEntity<UsuarioResponseDto> cadastrar(@Valid @RequestBody UsuarioRequestDto request);

    @GetMapping
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<List<UsuarioResponseDto>> listarTodos();

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<UsuarioResponseDto> buscarPorId(@PathVariable Long id);

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<UsuarioResponseDto> atualizar(@PathVariable Long id, @Valid @RequestBody UsuarioRequestDto request);

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<Void> remover(@PathVariable Long id);
}
