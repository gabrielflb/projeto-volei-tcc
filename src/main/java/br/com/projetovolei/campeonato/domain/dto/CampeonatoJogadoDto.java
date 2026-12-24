package br.com.projetovolei.campeonato.domain.dto;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;

import java.time.LocalDate;

public record CampeonatoJogadoDto(
        Long participacaoId,
        Long campeonatoId,
        String campeonatoNome,
        String local,
        LocalDate dataInicio,
        LocalDate dataFim,
        DivisaoTurma divisaoTurma,
        GeneroTurma generoTurma,
        Integer colocacaoEquipe,
        String posicaoJogada,
        String resultado,
        String observacao
) {
}
