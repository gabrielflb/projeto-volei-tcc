package br.com.projetovolei.noticia.controller;

import br.com.projetovolei.noticia.controller.interfaces.NoticiaControllerApi;
import br.com.projetovolei.noticia.domain.dto.NoticiaRequestDto;
import br.com.projetovolei.noticia.domain.dto.NoticiaResponseDto;
import br.com.projetovolei.noticia.service.NoticiaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class NoticiaControllerImpl implements NoticiaControllerApi {

    private final NoticiaService noticiaService;

    @Override
    public ResponseEntity<List<NoticiaResponseDto>> listarPublicadas(String categoria) {
        return ResponseEntity.ok(noticiaService.listarPublicadas(categoria));
    }

    @Override
    public ResponseEntity<NoticiaResponseDto> buscarPorId(Long id) {
        return ResponseEntity.ok(noticiaService.buscarPorId(id));
    }

    @Override
    public ResponseEntity<NoticiaResponseDto> publicar(NoticiaRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(noticiaService.publicar(request));
    }

    @Override
    public ResponseEntity<NoticiaResponseDto> atualizar(Long id, NoticiaRequestDto request) {
        return ResponseEntity.ok(noticiaService.atualizar(id, request));
    }

    @Override
    public ResponseEntity<Void> remover(Long id) {
        noticiaService.remover(id);
        return ResponseEntity.noContent().build();
    }
}
