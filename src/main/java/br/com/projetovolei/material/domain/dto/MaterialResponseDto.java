package br.com.projetovolei.material.domain.dto;

import br.com.projetovolei.material.domain.enums.CategoriaMaterial;
import br.com.projetovolei.material.domain.enums.EstadoConservacaoMaterial;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MaterialResponseDto {

    private Long id;
    private String nome;
    private CategoriaMaterial categoria;
    private Integer quantidadeTotal;
    private Integer quantidadeDisponivel;
    private EstadoConservacaoMaterial estadoConservacao;
    private String tamanho;
    private String marca;
    private String localArmazenamento;
    private String observacao;
    private Boolean ativo;
    private Long professorResponsavelId;
    private String professorResponsavelNome;
    private LocalDateTime dataCadastro;
    private LocalDateTime dataAtualizacao;
}
