package br.com.projetovolei.aluno.mapper;

import br.com.projetovolei.aluno.domain.dto.AlunoRequestDto;
import br.com.projetovolei.aluno.domain.dto.AlunoResponseDto;
import br.com.projetovolei.aluno.domain.entity.Aluno;
import br.com.projetovolei.campeonato.domain.dto.CampeonatoJogadoDto;
import br.com.projetovolei.campeonato.domain.entity.ParticipacaoCampeonato;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import java.util.List;

@Mapper(componentModel = "spring")
public interface AlunoMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "ativo", ignore = true)
    @Mapping(target = "dataCadastro", ignore = true)
    @Mapping(target = "professorResponsavel", ignore = true)
    @Mapping(target = "foto", ignore = true)
    @Mapping(target = "fotoContentType", ignore = true)
    @Mapping(target = "fotoNomeArquivo", ignore = true)
    @Mapping(target = "participacoesCampeonatos", ignore = true)
    @Mapping(target = "usuario", ignore = true)
    Aluno toEntity(AlunoRequestDto dto);

    @Mapping(target = "idade", expression = "java(entity.getDataNascimento() != null ? java.time.Period.between(entity.getDataNascimento(), java.time.LocalDate.now()).getYears() : null)")
    @Mapping(target = "professorResponsavelId", source = "professorResponsavel.id")
    @Mapping(target = "professorResponsavelNome", source = "professorResponsavel.usuario.nome")
    @Mapping(target = "possuiFoto", expression = "java(entity.getFoto() != null && entity.getFoto().length > 0)")
    @Mapping(target = "fotoUrl", expression = "java(entity.getFoto() != null && entity.getFoto().length > 0 ? \"/api/alunos/\" + entity.getId() + \"/foto\" : null)")
    @Mapping(target = "campeonatosJogados", source = "participacoesCampeonatos")
    AlunoResponseDto toResponseDto(Aluno entity);

    List<AlunoResponseDto> toResponseDtoList(List<Aluno> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "ativo", ignore = true)
    @Mapping(target = "dataCadastro", ignore = true)
    @Mapping(target = "professorResponsavel", ignore = true)
    @Mapping(target = "foto", ignore = true)
    @Mapping(target = "fotoContentType", ignore = true)
    @Mapping(target = "fotoNomeArquivo", ignore = true)
    @Mapping(target = "participacoesCampeonatos", ignore = true)
    @Mapping(target = "usuario", ignore = true)
    void updateEntityFromDto(AlunoRequestDto dto, @MappingTarget Aluno entity);

    @Mapping(target = "participacaoId", source = "id")
    @Mapping(target = "campeonatoId", source = "campeonato.id")
    @Mapping(target = "campeonatoNome", source = "campeonato.nome")
    @Mapping(target = "local", source = "campeonato.local")
    @Mapping(target = "dataInicio", source = "campeonato.dataInicio")
    @Mapping(target = "dataFim", source = "campeonato.dataFim")
    @Mapping(target = "divisaoTurma", source = "campeonato.divisaoTurma")
    @Mapping(target = "generoTurma", source = "campeonato.generoTurma")
    @Mapping(target = "colocacaoEquipe", source = "campeonato.colocacaoEquipe")
    @Mapping(target = "resultado", expression = "java(participacao.getResultado() != null && !participacao.getResultado().isBlank() ? participacao.getResultado() : participacao.getCampeonato().getResultadoEquipe())")
    CampeonatoJogadoDto toCampeonatoJogadoDto(ParticipacaoCampeonato participacao);
}
