package br.com.projetovolei.precadastro.domain.dto;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FichaCadastroRequestDto {

    @NotBlank(message = "O nome do aluno é obrigatório")
    @Size(max = 150, message = "O nome deve ter no máximo 150 caracteres")
    private String nome;

    @NotNull(message = "A data de nascimento é obrigatória")
    @Past(message = "A data de nascimento deve estar no passado")
    private LocalDate dataNascimento;

    @Size(max = 14, message = "O CPF deve ter no máximo 14 caracteres")
    private String cpf;

    @Size(max = 20, message = "O telefone deve ter no máximo 20 caracteres")
    private String telefone;

    @Email(message = "Informe um e-mail válido")
    @Size(max = 150, message = "O e-mail deve ter no máximo 150 caracteres")
    private String email;

    @Size(max = 255, message = "O endereço deve ter no máximo 255 caracteres")
    private String endereco;

    @Size(min = 6, message = "A senha de acesso deve ter pelo menos 6 caracteres")
    private String senha;

    @Size(max = 150, message = "O nome do responsável deve ter no máximo 150 caracteres")
    private String responsavel;

    @Size(max = 50, message = "A categoria deve ter no máximo 50 caracteres")
    private String categoria;

    private DivisaoTurma divisaoTurma;

    private GeneroTurma generoTurma;
}
