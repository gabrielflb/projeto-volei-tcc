package br.com.projetovolei.campeonato.domain.dto;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ParticipacaoCampeonatoResponseDto {

    private Long id;
    private Long campeonatoId;
    private String campeonatoNome;
    private String local;
    private LocalDate dataInicio;
    private LocalDate dataFim;
    private DivisaoTurma divisaoTurma;
    private GeneroTurma generoTurma;
    private Long alunoId;
    private String alunoNome;
    private String posicaoJogada;
    private String resultado;
    private String observacao;
    private LocalDateTime dataInscricao;
}
