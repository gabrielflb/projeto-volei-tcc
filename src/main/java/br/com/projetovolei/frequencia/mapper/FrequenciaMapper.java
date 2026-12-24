package br.com.projetovolei.frequencia.mapper;

import br.com.projetovolei.frequencia.domain.dto.FrequenciaResponseDto;
import br.com.projetovolei.frequencia.domain.entity.Frequencia;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface FrequenciaMapper {

    @Mapping(target = "aulaId", source = "aula.id")
    @Mapping(target = "alunoId", source = "aluno.id")
    @Mapping(target = "alunoNome", source = "aluno.nome")
    @Mapping(target = "alunoCategoria", source = "aluno.categoria")
    @Mapping(target = "professorResponsavelId", source = "professorResponsavel.id")
    @Mapping(target = "professorResponsavelNome", source = "professorResponsavel.usuario.nome")
    FrequenciaResponseDto toResponseDto(Frequencia entity);

    List<FrequenciaResponseDto> toResponseDtoList(List<Frequencia> entities);
}
