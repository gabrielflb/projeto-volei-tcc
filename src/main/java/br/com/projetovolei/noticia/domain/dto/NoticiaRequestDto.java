package br.com.projetovolei.noticia.domain.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NoticiaRequestDto {

    @NotBlank(message = "O título da notícia é obrigatório")
    @Size(max = 180, message = "O título deve ter no máximo 180 caracteres")
    private String titulo;

    @NotBlank(message = "O resumo da notícia é obrigatório")
    @Size(max = 350, message = "O resumo deve ter no máximo 350 caracteres")
    private String resumo;

    @NotBlank(message = "O conteúdo da notícia é obrigatório")
    private String conteudo;

    @NotBlank(message = "A categoria da notícia é obrigatória")
    @Size(max = 60, message = "A categoria deve ter no máximo 60 caracteres")
    private String categoria;

    @Size(max = 500, message = "A URL da imagem deve ter no máximo 500 caracteres")
    private String imagemUrl;

    private Boolean destaque;
}
