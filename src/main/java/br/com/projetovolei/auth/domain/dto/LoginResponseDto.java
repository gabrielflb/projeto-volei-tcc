package br.com.projetovolei.auth.domain.dto;

public record LoginResponseDto(String accessToken, Long expiresIn) {
}
