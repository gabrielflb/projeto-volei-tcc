package br.com.projetovolei.noticia.domain.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NoticiaResponseDto {

    private Long id;
    private String titulo;
    private String resumo;
    private String conteudo;
    private String categoria;
    private String imagemUrl;
    private Boolean destaque;
    private Boolean publicada;
    private LocalDateTime publicadaEm;
    private LocalDateTime atualizadaEm;
    private Long autorId;
    private String autorNome;
}
