package br.com.projetovolei.crypto.service;

import br.com.projetovolei.crypto.domain.dto.EncryptedPayloadDto;
import br.com.projetovolei.crypto.domain.dto.PublicKeyResponseDto;
import br.com.projetovolei.exception.RegraNegocioException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.OAEPParameterSpec;
import javax.crypto.spec.PSource;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.MGF1ParameterSpec;
import java.util.Base64;

@Service
public class RsaCryptoService {

    public static final String ENCRYPTION_HEADER = "X-Payload-Encrypted";
    public static final String ENCRYPTION_SCHEME = "RSA-OAEP-AES-GCM";

    private static final String RSA_TRANSFORMATION = "RSA/ECB/OAEPWithSHA-256AndMGF1Padding";
    private static final String AES_GCM_TRANSFORMATION = "AES/GCM/NoPadding";
    private static final int AES_KEY_SIZE_BITS = 256;
    private static final int GCM_IV_LENGTH_BYTES = 12;
    private static final int GCM_TAG_LENGTH_BITS = 128;

    private static final OAEPParameterSpec OAEP_SHA256_SPEC = new OAEPParameterSpec(
            "SHA-256",
            "MGF1",
            MGF1ParameterSpec.SHA256,
            PSource.PSpecified.DEFAULT
    );

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final RSAPublicKey publicKey;
    private final RSAPrivateKey privateKey;

    public RsaCryptoService(
            @Value("${jwt.public.key}") RSAPublicKey publicKey,
            @Value("${jwt.private.key}") RSAPrivateKey privateKey) {
        this.publicKey = publicKey;
        this.privateKey = privateKey;
    }

    public PublicKeyResponseDto getPublicKeyResponse() {
        String base64 = Base64.getEncoder().encodeToString(publicKey.getEncoded());
        String pem = "-----BEGIN PUBLIC KEY-----\n" + base64 + "\n-----END PUBLIC KEY-----";
        return new PublicKeyResponseDto(ENCRYPTION_SCHEME, "SPKI", base64, pem);
    }

    public byte[] decryptEnvelopeToBytes(EncryptedPayloadDto envelope) {
        if (envelope == null
                || envelope.encryptedKey() == null || envelope.encryptedKey().isBlank()
                || envelope.iv() == null || envelope.iv().isBlank()
                || envelope.ciphertext() == null || envelope.ciphertext().isBlank()) {
            throw new RegraNegocioException("Envelope criptografado RSA inválido ou incompleto.");
        }

        try {
            byte[] encryptedAesKey = Base64.getDecoder().decode(envelope.encryptedKey());
            byte[] iv = Base64.getDecoder().decode(envelope.iv());
            byte[] ciphertext = Base64.getDecoder().decode(envelope.ciphertext());

            Cipher rsaCipher = Cipher.getInstance(RSA_TRANSFORMATION);
            rsaCipher.init(Cipher.DECRYPT_MODE, privateKey, OAEP_SHA256_SPEC);
            byte[] rawAesKey = rsaCipher.doFinal(encryptedAesKey);

            SecretKey aesKey = new SecretKeySpec(rawAesKey, "AES");
            Cipher aesCipher = Cipher.getInstance(AES_GCM_TRANSFORMATION);
            aesCipher.init(Cipher.DECRYPT_MODE, aesKey, new GCMParameterSpec(GCM_TAG_LENGTH_BITS, iv));

            return aesCipher.doFinal(ciphertext);
        } catch (Exception ex) {
            throw new RegraNegocioException("Falha ao descriptografar payload protegido com RSA.");
        }
    }

    public String decryptEnvelope(EncryptedPayloadDto envelope) {
        return new String(decryptEnvelopeToBytes(envelope), StandardCharsets.UTF_8);
    }

    public EncryptedPayloadDto encryptEnvelope(String plaintextJson) {
        try {
            KeyGenerator keyGen = KeyGenerator.getInstance("AES");
            keyGen.init(AES_KEY_SIZE_BITS, SECURE_RANDOM);
            SecretKey aesKey = keyGen.generateKey();

            byte[] iv = new byte[GCM_IV_LENGTH_BYTES];
            SECURE_RANDOM.nextBytes(iv);

            Cipher aesCipher = Cipher.getInstance(AES_GCM_TRANSFORMATION);
            aesCipher.init(Cipher.ENCRYPT_MODE, aesKey, new GCMParameterSpec(GCM_TAG_LENGTH_BITS, iv));
            byte[] ciphertext = aesCipher.doFinal(plaintextJson.getBytes(StandardCharsets.UTF_8));

            Cipher rsaCipher = Cipher.getInstance(RSA_TRANSFORMATION);
            rsaCipher.init(Cipher.ENCRYPT_MODE, publicKey, OAEP_SHA256_SPEC);
            byte[] encryptedAesKey = rsaCipher.doFinal(aesKey.getEncoded());

            return new EncryptedPayloadDto(
                    Base64.getEncoder().encodeToString(encryptedAesKey),
                    Base64.getEncoder().encodeToString(iv),
                    Base64.getEncoder().encodeToString(ciphertext)
            );
        } catch (Exception ex) {
            throw new RegraNegocioException("Falha ao criptografar payload com RSA.");
        }
    }
}
