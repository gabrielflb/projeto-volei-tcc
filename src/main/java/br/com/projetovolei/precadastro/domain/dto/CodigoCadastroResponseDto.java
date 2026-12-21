package br.com.projetovolei.precadastro.domain.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CodigoCadastroResponseDto {

    private Long id;
    private String codigo;
    private Long professorEmissorId;
    private String professorEmissorNome;
    private String categoriaSugerida;
    private String observacao;
    private LocalDateTime criadoEm;
    private LocalDateTime expiraEm;
    private Boolean usado;
    private LocalDateTime utilizadoEm;
    private Boolean revogado;
    private Boolean expirado;
    private Boolean valido;
}
