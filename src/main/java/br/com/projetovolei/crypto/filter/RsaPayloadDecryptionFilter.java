package br.com.projetovolei.crypto.filter;

import br.com.projetovolei.crypto.domain.dto.EncryptedPayloadDto;
import br.com.projetovolei.crypto.service.RsaCryptoService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ReadListener;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletInputStream;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.Set;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
@RequiredArgsConstructor
public class RsaPayloadDecryptionFilter extends OncePerRequestFilter {

    private static final Set<String> SENSITIVE_JSON_PREFIXES = Set.of(
            "/api/auth/login",
            "/api/alunos",
            "/api/professores",
            "/api/usuarios"
    );

    private final RsaCryptoService rsaCryptoService;
    private final ObjectMapper objectMapper;

    @Value("${app.crypto.rsa.require-encrypted-payload:false}")
    private boolean requireEncryptedPayload;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String contentType = request.getContentType();
        boolean isJsonRequest = contentType != null && contentType.toLowerCase().contains(MediaType.APPLICATION_JSON_VALUE);
        String encryptionHeader = request.getHeader(RsaCryptoService.ENCRYPTION_HEADER);

        if (isJsonRequest && RsaCryptoService.ENCRYPTION_SCHEME.equalsIgnoreCase(encryptionHeader)) {
            try {
                EncryptedPayloadDto envelope = objectMapper.readValue(request.getInputStream(), EncryptedPayloadDto.class);
                byte[] decryptedBytes = rsaCryptoService.decryptEnvelopeToBytes(envelope);
                HttpServletRequest wrappedRequest = new DecryptedJsonRequestWrapper(request, decryptedBytes);
                filterChain.doFilter(wrappedRequest, response);
                return;
            } catch (Exception ex) {
                response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                response.setCharacterEncoding(StandardCharsets.UTF_8.name());
                response.getWriter().write("{\"message\":\"Falha ao descriptografar payload RSA.\"}");
                return;
            }
        }

        if (requireEncryptedPayload && isSensitiveJsonMutation(request, isJsonRequest)) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setCharacterEncoding(StandardCharsets.UTF_8.name());
            response.getWriter().write("{\"message\":\"Payload criptografado com RSA (X-Payload-Encrypted) é obrigatório.\"}");
            return;
        }

        filterChain.doFilter(request, response);
    }

    private boolean isSensitiveJsonMutation(HttpServletRequest request, boolean isJsonRequest) {
        if (!isJsonRequest) {
            return false;
        }
        String method = request.getMethod();
        boolean isMutation = HttpMethod.POST.matches(method) || HttpMethod.PUT.matches(method);
        if (!isMutation) {
            return false;
        }
        String uri = request.getRequestURI();
        return SENSITIVE_JSON_PREFIXES.stream().anyMatch(uri::startsWith);
    }

    private static final class DecryptedJsonRequestWrapper extends HttpServletRequestWrapper {

        private final byte[] decryptedBody;

        private DecryptedJsonRequestWrapper(HttpServletRequest request, byte[] decryptedBody) {
            super(request);
            this.decryptedBody = decryptedBody;
        }

        @Override
        public ServletInputStream getInputStream() {
            ByteArrayInputStream bais = new ByteArrayInputStream(this.decryptedBody);
            return new ServletInputStream() {
                @Override
                public boolean isFinished() {
                    return bais.available() == 0;
                }

                @Override
                public boolean isReady() {
                    return true;
                }

                @Override
                public void setReadListener(ReadListener readListener) {
                    // Synchronous wrapper
                }

                @Override
                public int read() {
                    return bais.read();
                }
            };
        }

        @Override
        public BufferedReader getReader() {
            return new BufferedReader(new InputStreamReader(getInputStream(), StandardCharsets.UTF_8));
        }

        @Override
        public int getContentLength() {
            return this.decryptedBody.length;
        }

        @Override
        public long getContentLengthLong() {
            return this.decryptedBody.length;
        }
    }
}
