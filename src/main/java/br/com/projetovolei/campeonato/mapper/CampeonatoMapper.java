package br.com.projetovolei.campeonato.mapper;

import br.com.projetovolei.campeonato.domain.dto.*;
import br.com.projetovolei.campeonato.domain.entity.Campeonato;
import br.com.projetovolei.campeonato.domain.entity.ParticipacaoCampeonato;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import java.util.List;

@Mapper(componentModel = "spring")
public interface CampeonatoMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "professorResponsavel", ignore = true)
    @Mapping(target = "ativo", ignore = true)
    @Mapping(target = "colocacaoEquipe", ignore = true)
    @Mapping(target = "resultadoEquipe", ignore = true)
    @Mapping(target = "observacaoResultado", ignore = true)
    @Mapping(target = "dataResultado", ignore = true)
    @Mapping(target = "dataCadastro", ignore = true)
    @Mapping(target = "participacoes", ignore = true)
    Campeonato toEntity(CampeonatoRequestDto dto);

    @Mapping(target = "professorResponsavelId", source = "professorResponsavel.id")
    @Mapping(target = "professorResponsavelNome", source = "professorResponsavel.usuario.nome")
    @Mapping(target = "totalParticipantes", expression = "java(entity.getParticipacoes() != null ? (long) entity.getParticipacoes().size() : 0L)")
    @Mapping(target = "resumoNotificacao", ignore = true)
    CampeonatoResponseDto toResponseDto(Campeonato entity);

    List<CampeonatoResponseDto> toResponseDtoList(List<Campeonato> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "professorResponsavel", ignore = true)
    @Mapping(target = "ativo", ignore = true)
    @Mapping(target = "colocacaoEquipe", ignore = true)
    @Mapping(target = "resultadoEquipe", ignore = true)
    @Mapping(target = "observacaoResultado", ignore = true)
    @Mapping(target = "dataResultado", ignore = true)
    @Mapping(target = "dataCadastro", ignore = true)
    @Mapping(target = "participacoes", ignore = true)
    void updateEntityFromDto(CampeonatoRequestDto dto, @MappingTarget Campeonato entity);

    @Mapping(target = "campeonatoId", source = "campeonato.id")
    @Mapping(target = "campeonatoNome", source = "campeonato.nome")
    @Mapping(target = "local", source = "campeonato.local")
    @Mapping(target = "dataInicio", source = "campeonato.dataInicio")
    @Mapping(target = "dataFim", source = "campeonato.dataFim")
    @Mapping(target = "divisaoTurma", source = "campeonato.divisaoTurma")
    @Mapping(target = "generoTurma", source = "campeonato.generoTurma")
    @Mapping(target = "alunoId", source = "aluno.id")
    @Mapping(target = "alunoNome", source = "aluno.nome")
    ParticipacaoCampeonatoResponseDto toParticipacaoResponseDto(ParticipacaoCampeonato entity);

    List<ParticipacaoCampeonatoResponseDto> toParticipacaoResponseDtoList(List<ParticipacaoCampeonato> entities);

    @Mapping(target = "participacaoId", source = "id")
    @Mapping(target = "campeonatoId", source = "campeonato.id")
    @Mapping(target = "campeonatoNome", source = "campeonato.nome")
    @Mapping(target = "local", source = "campeonato.local")
    @Mapping(target = "dataInicio", source = "campeonato.dataInicio")
    @Mapping(target = "dataFim", source = "campeonato.dataFim")
    @Mapping(target = "divisaoTurma", source = "campeonato.divisaoTurma")
    @Mapping(target = "generoTurma", source = "campeonato.generoTurma")
    @Mapping(target = "colocacaoEquipe", source = "campeonato.colocacaoEquipe")
    @Mapping(target = "resultado", expression = "java(entity.getResultado() != null && !entity.getResultado().isBlank() ? entity.getResultado() : entity.getCampeonato().getResultadoEquipe())")
    CampeonatoJogadoDto toCampeonatoJogadoDto(ParticipacaoCampeonato entity);

    List<CampeonatoJogadoDto> toCampeonatoJogadoDtoList(List<ParticipacaoCampeonato> entities);
}
