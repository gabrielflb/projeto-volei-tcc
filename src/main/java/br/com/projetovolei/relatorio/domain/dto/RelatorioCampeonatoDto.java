package br.com.projetovolei.relatorio.domain.dto;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;

import java.time.LocalDate;
import java.util.List;

public record RelatorioCampeonatoDto(
        long totalCampeonatos,
        long totalAtivos,
        long totalParticipacoes,
        double mediaParticipantesPorCampeonato,
        List<DistribuicaoItemDto> porDivisao,
        List<DistribuicaoItemDto> porGenero,
        List<ItemCampeonatoRelatorio> campeonatos
) {
    public record ItemCampeonatoRelatorio(
            Long id,
            String nome,
            String local,
            LocalDate dataInicio,
            LocalDate dataFim,
            DivisaoTurma divisaoTurma,
            GeneroTurma generoTurma,
            Integer idadeMinima,
            Integer idadeMaxima,
            long totalParticipantes,
            Boolean ativo
    ) {}
}
