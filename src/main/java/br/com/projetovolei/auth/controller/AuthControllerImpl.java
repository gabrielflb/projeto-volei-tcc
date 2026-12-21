package br.com.projetovolei.auth.controller;

import br.com.projetovolei.auth.controller.interfaces.AuthControllerApi;
import br.com.projetovolei.auth.domain.dto.LoginRequestDto;
import br.com.projetovolei.auth.domain.dto.LoginResponseDto;
import br.com.projetovolei.auth.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class AuthControllerImpl implements AuthControllerApi {

    private final AuthService authService;

    @Override
    public ResponseEntity<LoginResponseDto> login(LoginRequestDto request) {
        return ResponseEntity.ok(authService.autenticar(request));
    }
}
