package br.com.projetovolei.auth.service;

import br.com.projetovolei.auth.domain.dto.LoginRequestDto;
import br.com.projetovolei.auth.domain.dto.LoginResponseDto;
import br.com.projetovolei.usuario.domain.entity.Usuario;
import br.com.projetovolei.exception.RegraNegocioException;
import br.com.projetovolei.usuario.repository.interfaces.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtEncoder jwtEncoder;

    @Value("${jwt.expiration:3600}")
    private long jwtExpiration;

    @Transactional(readOnly = true)
    public LoginResponseDto autenticar(LoginRequestDto request) {
        Usuario usuario = usuarioRepository.findByEmail(request.email())
                .orElseThrow(() -> new RegraNegocioException("Credenciais inválidas!"));

        if (!usuario.isEnabled() || !usuario.senhaValida(request.password(), passwordEncoder)) {
            throw new RegraNegocioException("Credenciais inválidas!");
        }

        Instant agora = Instant.now();
        String scopes = usuario.getAuthorities()
                .stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.joining(" "));

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("projeto-volei-api")
                .subject(usuario.getId().toString())
                .claim("email", usuario.getEmail())
                .claim("scope", scopes)
                .issuedAt(agora)
                .expiresAt(agora.plusSeconds(jwtExpiration))
                .build();

        String token = jwtEncoder.encode(JwtEncoderParameters.from(claims)).getTokenValue();

        return new LoginResponseDto(token, jwtExpiration);
    }
}
