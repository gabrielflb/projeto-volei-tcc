package br.com.projetovolei.auth.controller.interfaces;

import br.com.projetovolei.auth.domain.dto.LoginRequestDto;
import br.com.projetovolei.auth.domain.dto.LoginResponseDto;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;

@RequestMapping("/api/auth")
public interface AuthControllerApi {

    @PostMapping("/login")
    ResponseEntity<LoginResponseDto> login(@Valid @RequestBody LoginRequestDto request);
}
