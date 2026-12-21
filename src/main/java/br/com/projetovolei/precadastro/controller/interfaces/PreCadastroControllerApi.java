package br.com.projetovolei.precadastro.controller.interfaces;

import br.com.projetovolei.aluno.domain.dto.AlunoResponseDto;
import br.com.projetovolei.precadastro.domain.dto.*;
import br.com.projetovolei.precadastro.domain.enums.StatusFichaCadastro;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RequestMapping("/api/pre-cadastros")
public interface PreCadastroControllerApi {

    @PostMapping("/codigos")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<CodigoCadastroResponseDto> gerarCodigo(
            @RequestBody(required = false) @Valid GerarCodigoCadastroRequestDto request);

    @GetMapping("/codigos")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<List<CodigoCadastroResponseDto>> listarCodigos();

    @PatchMapping("/codigos/{id}/revogar")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<CodigoCadastroResponseDto> revogarCodigo(@PathVariable Long id);

    @GetMapping("/publico/validar/{codigo}")
    ResponseEntity<ValidacaoCodigoResponseDto> validarCodigo(@PathVariable String codigo);

    @PostMapping(value = "/publico/{codigo}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    ResponseEntity<FichaCadastroResponseDto> enviarFicha(
            @PathVariable String codigo,
            @RequestPart("dados") String dadosJsonOuCriptografado,
            @RequestPart(value = "foto", required = false) MultipartFile foto,
            @RequestHeader(value = "X-Payload-Encrypted", required = false) String payloadEncryptedHeader);

    @GetMapping("/fichas")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<List<FichaCadastroResponseDto>> listarFichas(
            @RequestParam(required = false) StatusFichaCadastro status);

    @GetMapping("/fichas/{id}")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<FichaCadastroResponseDto> buscarFichaPorId(@PathVariable Long id);

    @GetMapping("/fichas/{id}/foto")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<Resource> buscarFotoFicha(@PathVariable Long id);

    @PostMapping("/fichas/{id}/aprovar")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<AlunoResponseDto> aprovarFicha(@PathVariable Long id);

    @PostMapping("/fichas/{id}/rejeitar")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<FichaCadastroResponseDto> rejeitarFicha(
            @PathVariable Long id,
            @Valid @RequestBody RejeitarFichaRequestDto request);
}
