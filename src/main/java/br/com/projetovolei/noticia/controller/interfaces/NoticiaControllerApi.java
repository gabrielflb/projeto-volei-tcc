package br.com.projetovolei.noticia.controller.interfaces;

import br.com.projetovolei.noticia.domain.dto.NoticiaRequestDto;
import br.com.projetovolei.noticia.domain.dto.NoticiaResponseDto;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequestMapping("/api/noticias")
public interface NoticiaControllerApi {

    @GetMapping
    ResponseEntity<List<NoticiaResponseDto>> listarPublicadas(@RequestParam(required = false) String categoria);

    @GetMapping("/{id}")
    ResponseEntity<NoticiaResponseDto> buscarPorId(@PathVariable Long id);

    @PostMapping
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<NoticiaResponseDto> publicar(@Valid @RequestBody NoticiaRequestDto request);

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<NoticiaResponseDto> atualizar(@PathVariable Long id,
                                                 @Valid @RequestBody NoticiaRequestDto request);

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<Void> remover(@PathVariable Long id);
}
