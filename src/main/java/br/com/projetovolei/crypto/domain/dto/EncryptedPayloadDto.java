package br.com.projetovolei.crypto.domain.dto;

public record EncryptedPayloadDto(
        String encryptedKey,
        String iv,
        String ciphertext
) {
}
