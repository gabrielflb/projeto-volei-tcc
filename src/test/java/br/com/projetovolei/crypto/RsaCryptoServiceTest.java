package br.com.projetovolei.crypto;

import br.com.projetovolei.crypto.domain.dto.EncryptedPayloadDto;
import br.com.projetovolei.crypto.domain.dto.PublicKeyResponseDto;
import br.com.projetovolei.crypto.service.RsaCryptoService;
import org.junit.jupiter.api.Test;

import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;

import static org.assertj.core.api.Assertions.assertThat;

class RsaCryptoServiceTest {

    @Test
    void deveCriptografarEDescriptografarPayloadJsonGrandeComRsaOaepEAesGcm() throws Exception {
        KeyPairGenerator keyPairGenerator = KeyPairGenerator.getInstance("RSA");
        keyPairGenerator.initialize(2048);
        KeyPair keyPair = keyPairGenerator.generateKeyPair();

        RsaCryptoService service = new RsaCryptoService(
                (RSAPublicKey) keyPair.getPublic(),
                (RSAPrivateKey) keyPair.getPrivate()
        );

        PublicKeyResponseDto publicKeyResponse = service.getPublicKeyResponse();
        assertThat(publicKeyResponse.algorithm()).isEqualTo(RsaCryptoService.ENCRYPTION_SCHEME);
        assertThat(publicKeyResponse.keyFormat()).isEqualTo("SPKI");
        assertThat(publicKeyResponse.publicKeyBase64()).isNotBlank();

        String payloadOriginal = """
                {
                  "nome": "Maria Clara Silva",
                  "email": "maria.clara@vpv.org.br",
                  "endereco": "Rua das Quadras, 120 - Centro, Salvador - BA",
                  "telefone": "(71) 99999-8888",
                  "cpf": "123.456.789-00",
                  "divisaoTurma": "INTERMEDIARIOS",
                  "generoTurma": "FEMININO"
                }
                """;

        EncryptedPayloadDto envelope = service.encryptEnvelope(payloadOriginal);
        assertThat(envelope.encryptedKey()).isNotBlank();
        assertThat(envelope.iv()).isNotBlank();
        assertThat(envelope.ciphertext()).isNotBlank();
        assertThat(envelope.ciphertext()).doesNotContain("Maria Clara");

        String descriptografado = service.decryptEnvelope(envelope);
        assertThat(descriptografado).isEqualTo(payloadOriginal);
    }
}
