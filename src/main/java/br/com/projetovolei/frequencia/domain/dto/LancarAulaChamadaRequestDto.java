package br.com.projetovolei.frequencia.domain.dto;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LancarAulaChamadaRequestDto {

    @NotBlank(message = "O título da aula é obrigatório")
    @Size(max = 150, message = "O título da aula deve ter no máximo 150 caracteres")
    private String titulo;

    @NotNull(message = "A data da aula é obrigatória")
    private LocalDate dataAula;

    @NotNull(message = "A divisão da turma é obrigatória")
    private DivisaoTurma divisaoTurma;

    @NotNull(message = "O gênero da turma é obrigatório")
    private GeneroTurma generoTurma;

    @Size(max = 500, message = "A observação deve ter no máximo 500 caracteres")
    private String observacao;

    @Valid
    @Builder.Default
    private List<ItemPresencaAulaDto> registros = new ArrayList<>();

    @Valid
    @Builder.Default
    private List<ConvidadoAulaRequestDto> convidados = new ArrayList<>();
}
