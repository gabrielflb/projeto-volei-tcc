package br.com.projetovolei.precadastro.controller;

import br.com.projetovolei.aluno.domain.dto.AlunoResponseDto;
import br.com.projetovolei.crypto.domain.dto.EncryptedPayloadDto;
import br.com.projetovolei.crypto.service.RsaCryptoService;
import br.com.projetovolei.exception.RegraNegocioException;
import br.com.projetovolei.precadastro.controller.interfaces.PreCadastroControllerApi;
import br.com.projetovolei.precadastro.domain.dto.*;
import br.com.projetovolei.precadastro.domain.enums.StatusFichaCadastro;
import br.com.projetovolei.precadastro.service.PreCadastroService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequiredArgsConstructor
public class PreCadastroControllerImpl implements PreCadastroControllerApi {

    private final PreCadastroService preCadastroService;
    private final RsaCryptoService rsaCryptoService;
    private final ObjectMapper objectMapper;
    private final Validator validator;

    @Override
    public ResponseEntity<CodigoCadastroResponseDto> gerarCodigo(GerarCodigoCadastroRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(preCadastroService.gerarCodigo(request));
    }

    @Override
    public ResponseEntity<List<CodigoCadastroResponseDto>> listarCodigos() {
        return ResponseEntity.ok(preCadastroService.listarCodigos());
    }

    @Override
    public ResponseEntity<CodigoCadastroResponseDto> revogarCodigo(Long id) {
        return ResponseEntity.ok(preCadastroService.revogarCodigo(id));
    }

    @Override
    public ResponseEntity<ValidacaoCodigoResponseDto> validarCodigo(String codigo) {
        return ResponseEntity.ok(preCadastroService.validarCodigo(codigo));
    }

    @Override
    public ResponseEntity<FichaCadastroResponseDto> enviarFicha(String codigo,
                                                                String dadosJsonOuCriptografado,
                                                                MultipartFile foto,
                                                                String payloadEncryptedHeader) {
        FichaCadastroRequestDto request = desserializarEValidarFicha(dadosJsonOuCriptografado, payloadEncryptedHeader);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(preCadastroService.enviarFicha(codigo, request, foto));
    }

    private FichaCadastroRequestDto desserializarEValidarFicha(String dadosRaw, String encryptedHeader) {
        try {
            String jsonFinal = dadosRaw;
            if (RsaCryptoService.ENCRYPTION_SCHEME.equalsIgnoreCase(encryptedHeader)) {
                EncryptedPayloadDto envelope = objectMapper.readValue(dadosRaw, EncryptedPayloadDto.class);
                jsonFinal = rsaCryptoService.decryptEnvelope(envelope);
            }
            FichaCadastroRequestDto dto = objectMapper.readValue(jsonFinal, FichaCadastroRequestDto.class);
            Set<ConstraintViolation<FichaCadastroRequestDto>> violations = validator.validate(dto);
            if (!violations.isEmpty()) {
                String mensagens = violations.stream()
                        .map(ConstraintViolation::getMessage)
                        .collect(Collectors.joining("; "));
                throw new RegraNegocioException(mensagens);
            }
            return dto;
        } catch (RegraNegocioException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new RegraNegocioException("Dados da ficha inválidos ou erro ao descriptografar payload RSA.");
        }
    }

    @Override
    public ResponseEntity<List<FichaCadastroResponseDto>> listarFichas(StatusFichaCadastro status) {
        return ResponseEntity.ok(preCadastroService.listarFichas(status));
    }

    @Override
    public ResponseEntity<FichaCadastroResponseDto> buscarFichaPorId(Long id) {
        return ResponseEntity.ok(preCadastroService.buscarFichaPorId(id));
    }

    @Override
    public ResponseEntity<Resource> buscarFotoFicha(Long id) {
        return preCadastroService.buscarFotoFicha(id);
    }

    @Override
    public ResponseEntity<AlunoResponseDto> aprovarFicha(Long id) {
        return ResponseEntity.status(HttpStatus.CREATED).body(preCadastroService.aprovarFicha(id));
    }

    @Override
    public ResponseEntity<FichaCadastroResponseDto> rejeitarFicha(Long id, RejeitarFichaRequestDto request) {
        return ResponseEntity.ok(preCadastroService.rejeitarFicha(id, request));
    }
}
