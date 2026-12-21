package br.com.projetovolei.crypto.controller.interfaces;

import br.com.projetovolei.crypto.domain.dto.PublicKeyResponseDto;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

@RequestMapping("/api/crypto")
public interface CryptoControllerApi {

    @GetMapping("/public-key")
    ResponseEntity<PublicKeyResponseDto> obterChavePublica();
}
