package br.com.projetovolei.crypto.domain.dto;

public record PublicKeyResponseDto(
        String algorithm,
        String keyFormat,
        String publicKeyBase64,
        String publicKeyPem
) {
}
