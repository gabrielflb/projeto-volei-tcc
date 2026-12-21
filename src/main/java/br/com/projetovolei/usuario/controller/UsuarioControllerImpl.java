package br.com.projetovolei.usuario.controller;

import br.com.projetovolei.usuario.controller.interfaces.UsuarioControllerApi;
import br.com.projetovolei.usuario.domain.dto.UsuarioRequestDto;
import br.com.projetovolei.usuario.domain.dto.UsuarioResponseDto;
import br.com.projetovolei.usuario.service.UsuarioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class UsuarioControllerImpl implements UsuarioControllerApi {

    private final UsuarioService usuarioService;

    @Override
    public ResponseEntity<UsuarioResponseDto> cadastrar(UsuarioRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioService.cadastrar(request));
    }

    @Override
    public ResponseEntity<List<UsuarioResponseDto>> listarTodos() {
        return ResponseEntity.ok(usuarioService.listarTodos());
    }

    @Override
    public ResponseEntity<UsuarioResponseDto> buscarPorId(Long id) {
        return ResponseEntity.ok(usuarioService.buscarPorId(id));
    }

    @Override
    public ResponseEntity<UsuarioResponseDto> atualizar(Long id, UsuarioRequestDto request) {
        return ResponseEntity.ok(usuarioService.atualizar(id, request));
    }

    @Override
    public ResponseEntity<Void> remover(Long id) {
        usuarioService.remover(id);
        return ResponseEntity.noContent().build();
    }
}
