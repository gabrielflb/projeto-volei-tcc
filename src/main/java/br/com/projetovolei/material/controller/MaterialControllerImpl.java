package br.com.projetovolei.material.controller;

import br.com.projetovolei.material.controller.interfaces.MaterialControllerApi;
import br.com.projetovolei.material.domain.dto.MaterialRequestDto;
import br.com.projetovolei.material.domain.dto.MaterialResponseDto;
import br.com.projetovolei.material.domain.dto.ResumoEstoqueMateriaisDto;
import br.com.projetovolei.material.domain.enums.CategoriaMaterial;
import br.com.projetovolei.material.domain.enums.EstadoConservacaoMaterial;
import br.com.projetovolei.material.service.MaterialService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class MaterialControllerImpl implements MaterialControllerApi {

    private final MaterialService materialService;

    @Override
    public ResponseEntity<MaterialResponseDto> cadastrar(MaterialRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(materialService.cadastrar(request));
    }

    @Override
    public ResponseEntity<List<MaterialResponseDto>> listar(CategoriaMaterial categoria,
                                                            EstadoConservacaoMaterial estado,
                                                            String busca) {
        return ResponseEntity.ok(materialService.listar(categoria, estado, busca));
    }

    @Override
    public ResponseEntity<ResumoEstoqueMateriaisDto> obterResumo() {
        return ResponseEntity.ok(materialService.obterResumo());
    }

    @Override
    public ResponseEntity<MaterialResponseDto> buscarPorId(Long id) {
        return ResponseEntity.ok(materialService.buscarPorId(id));
    }

    @Override
    public ResponseEntity<MaterialResponseDto> atualizar(Long id, MaterialRequestDto request) {
        return ResponseEntity.ok(materialService.atualizar(id, request));
    }

    @Override
    public ResponseEntity<MaterialResponseDto> ajustarQuantidade(Long id,
                                                                 int quantidadeTotal,
                                                                 int quantidadeDisponivel) {
        return ResponseEntity.ok(materialService.ajustarQuantidade(id, quantidadeTotal, quantidadeDisponivel));
    }

    @Override
    public ResponseEntity<Void> remover(Long id) {
        materialService.remover(id);
        return ResponseEntity.noContent().build();
    }
}
