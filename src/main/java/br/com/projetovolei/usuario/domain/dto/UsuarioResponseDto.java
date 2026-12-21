package br.com.projetovolei.usuario.domain.dto;

import br.com.projetovolei.usuario.domain.enums.PerfilUsuario;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UsuarioResponseDto {

    private Long id;
    private String nome;
    private String email;
    private String cpf;
    private String telefone;
    private PerfilUsuario perfil;
    private Boolean ativo;
    private LocalDateTime dataCadastro;
}
