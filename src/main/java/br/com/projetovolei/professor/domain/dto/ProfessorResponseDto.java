package br.com.projetovolei.professor.domain.dto;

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
public class ProfessorResponseDto {

    private Long id;
    private Long usuarioId;
    private String nome;
    private String email;
    private String cpf;
    private String telefone;
    private String cref;
    private String especialidade;
    private PerfilUsuario perfil;
    private Boolean ativo;
    private LocalDateTime dataCadastro;
}
