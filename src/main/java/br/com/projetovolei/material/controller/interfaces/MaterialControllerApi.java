package br.com.projetovolei.material.controller.interfaces;

import br.com.projetovolei.material.domain.dto.MaterialRequestDto;
import br.com.projetovolei.material.domain.dto.MaterialResponseDto;
import br.com.projetovolei.material.domain.dto.ResumoEstoqueMateriaisDto;
import br.com.projetovolei.material.domain.enums.CategoriaMaterial;
import br.com.projetovolei.material.domain.enums.EstadoConservacaoMaterial;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequestMapping("/api/materiais")
@PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
public interface MaterialControllerApi {

    @PostMapping
    ResponseEntity<MaterialResponseDto> cadastrar(@Valid @RequestBody MaterialRequestDto request);

    @GetMapping
    ResponseEntity<List<MaterialResponseDto>> listar(
            @RequestParam(required = false) CategoriaMaterial categoria,
            @RequestParam(required = false) EstadoConservacaoMaterial estado,
            @RequestParam(required = false) String busca);

    @GetMapping("/resumo")
    ResponseEntity<ResumoEstoqueMateriaisDto> obterResumo();

    @GetMapping("/{id}")
    ResponseEntity<MaterialResponseDto> buscarPorId(@PathVariable Long id);

    @PutMapping("/{id}")
    ResponseEntity<MaterialResponseDto> atualizar(@PathVariable Long id,
                                                  @Valid @RequestBody MaterialRequestDto request);

    @PatchMapping("/{id}/quantidade")
    ResponseEntity<MaterialResponseDto> ajustarQuantidade(@PathVariable Long id,
                                                          @RequestParam int quantidadeTotal,
                                                          @RequestParam int quantidadeDisponivel);

    @DeleteMapping("/{id}")
    ResponseEntity<Void> remover(@PathVariable Long id);
}
