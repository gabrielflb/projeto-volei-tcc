package br.com.projetovolei.material.mapper;

import br.com.projetovolei.material.domain.dto.MaterialRequestDto;
import br.com.projetovolei.material.domain.dto.MaterialResponseDto;
import br.com.projetovolei.material.domain.entity.Material;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import java.util.List;

@Mapper(componentModel = "spring")
public interface MaterialMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "ativo", ignore = true)
    @Mapping(target = "professorResponsavel", ignore = true)
    @Mapping(target = "dataCadastro", ignore = true)
    @Mapping(target = "dataAtualizacao", ignore = true)
    Material toEntity(MaterialRequestDto dto);

    @Mapping(target = "professorResponsavelId", source = "professorResponsavel.id")
    @Mapping(target = "professorResponsavelNome", source = "professorResponsavel.usuario.nome")
    MaterialResponseDto toResponseDto(Material entity);

    List<MaterialResponseDto> toResponseDtoList(List<Material> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "ativo", ignore = true)
    @Mapping(target = "professorResponsavel", ignore = true)
    @Mapping(target = "dataCadastro", ignore = true)
    @Mapping(target = "dataAtualizacao", ignore = true)
    void updateEntityFromDto(MaterialRequestDto dto, @MappingTarget Material entity);
}
