package br.com.projetovolei.aluno.util;

import br.com.projetovolei.exception.RegraNegocioException;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Set;

public final class FotoArquivoUtil {

    private static final long TAMANHO_MAXIMO_BYTES = 5L * 1024 * 1024;
    private static final Set<String> TIPOS_PERMITIDOS = Set.of(
            MediaType.IMAGE_JPEG_VALUE,
            MediaType.IMAGE_PNG_VALUE,
            "image/webp"
    );

    private FotoArquivoUtil() {
    }

    public record FotoProcessada(byte[] dados, String contentType, String nomeArquivo) {
    }

    public static FotoProcessada lerEValidar(MultipartFile arquivo) {
        if (arquivo == null || arquivo.isEmpty()) {
            throw new RegraNegocioException("Nenhum arquivo de foto foi enviado.");
        }

        if (arquivo.getSize() > TAMANHO_MAXIMO_BYTES) {
            throw new RegraNegocioException("A foto excede o tamanho máximo permitido de 5 MB.");
        }

        String contentType = arquivo.getContentType();
        if (contentType == null || !TIPOS_PERMITIDOS.contains(contentType.toLowerCase())) {
            throw new RegraNegocioException("Formato de imagem inválido. Envie JPG, PNG ou WEBP.");
        }

        try (InputStream inputStream = arquivo.getInputStream()) {
            byte[] bytes = inputStream.readAllBytes();
            if (bytes.length == 0) {
                throw new RegraNegocioException("O arquivo de foto enviado está vazio.");
            }
            if (bytes.length > TAMANHO_MAXIMO_BYTES) {
                throw new RegraNegocioException("A foto excede o tamanho máximo permitido de 5 MB.");
            }

            String nomeSeguro = normalizarNomeArquivo(arquivo.getOriginalFilename());
            return new FotoProcessada(bytes, contentType.toLowerCase(), nomeSeguro);
        } catch (IOException ex) {
            throw new RegraNegocioException("Erro ao processar o stream da foto enviada.");
        }
    }

    public static ResponseEntity<Resource> montarRespostaStream(byte[] dados, String contentType, String nomeArquivo) {
        if (dados == null || dados.length == 0) {
            throw new RegraNegocioException("Foto não encontrada.");
        }

        MediaType mediaType = (contentType != null && !contentType.isBlank())
                ? MediaType.parseMediaType(contentType)
                : MediaType.APPLICATION_OCTET_STREAM;

        String nome = (nomeArquivo != null && !nomeArquivo.isBlank()) ? nomeArquivo : "foto-aluno";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentDisposition(ContentDisposition.inline()
                .filename(nome, StandardCharsets.UTF_8)
                .build());

        ByteArrayResource resource = new ByteArrayResource(dados);

        return ResponseEntity.ok()
                .headers(headers)
                .contentType(mediaType)
                .contentLength(dados.length)
                .body(resource);
    }

    private static String normalizarNomeArquivo(String originalFilename) {
        if (originalFilename == null || originalFilename.isBlank()) {
            return "foto-aluno";
        }
        String apenasNome = originalFilename.replace("\\", "/");
        int ultimoSlash = apenasNome.lastIndexOf('/');
        if (ultimoSlash >= 0) {
            apenasNome = apenasNome.substring(ultimoSlash + 1);
        }
        return apenasNome.length() > 255 ? apenasNome.substring(0, 255) : apenasNome;
    }
}
