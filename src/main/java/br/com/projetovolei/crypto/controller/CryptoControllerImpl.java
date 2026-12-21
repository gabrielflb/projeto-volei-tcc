package br.com.projetovolei.crypto.controller;

import br.com.projetovolei.crypto.controller.interfaces.CryptoControllerApi;
import br.com.projetovolei.crypto.domain.dto.PublicKeyResponseDto;
import br.com.projetovolei.crypto.service.RsaCryptoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class CryptoControllerImpl implements CryptoControllerApi {

    private final RsaCryptoService rsaCryptoService;

    @Override
    public ResponseEntity<PublicKeyResponseDto> obterChavePublica() {
        return ResponseEntity.ok(rsaCryptoService.getPublicKeyResponse());
    }
}
