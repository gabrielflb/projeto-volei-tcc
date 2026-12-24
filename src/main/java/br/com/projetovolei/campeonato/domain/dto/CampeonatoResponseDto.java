package br.com.projetovolei.campeonato.domain.dto;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.notificacao.domain.dto.NotificacaoCampeonatoResultadoDto;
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
public class CampeonatoResponseDto {

    private Long id;
    private String nome;
    private String descricao;
    private String local;
    private LocalDate dataInicio;
    private LocalDate dataFim;
    private Integer idadeMinima;
    private Integer idadeMaxima;
    private DivisaoTurma divisaoTurma;
    private GeneroTurma generoTurma;
    private Boolean ativo;
    private Integer colocacaoEquipe;
    private String resultadoEquipe;
    private String observacaoResultado;
    private LocalDateTime dataResultado;
    private LocalDateTime dataCadastro;
    private Long professorResponsavelId;
    private String professorResponsavelNome;
    private Long totalParticipantes;
    private NotificacaoCampeonatoResultadoDto resumoNotificacao;
}
