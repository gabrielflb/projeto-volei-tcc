package br.com.projetovolei.professor.mapper;

import br.com.projetovolei.professor.domain.dto.ProfessorRequestDto;
import br.com.projetovolei.professor.domain.dto.ProfessorResponseDto;
import br.com.projetovolei.professor.domain.entity.Professor;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ProfessorMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "usuario", ignore = true)
    @Mapping(target = "dataCadastro", ignore = true)
    Professor toEntity(ProfessorRequestDto dto);

    @Mapping(target = "usuarioId", source = "usuario.id")
    @Mapping(target = "nome", source = "usuario.nome")
    @Mapping(target = "email", source = "usuario.email")
    @Mapping(target = "cpf", source = "usuario.cpf")
    @Mapping(target = "telefone", source = "usuario.telefone")
    @Mapping(target = "perfil", source = "usuario.perfil")
    @Mapping(target = "ativo", source = "usuario.ativo")
    ProfessorResponseDto toResponseDto(Professor entity);

    List<ProfessorResponseDto> toResponseDtoList(List<Professor> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "usuario", ignore = true)
    @Mapping(target = "dataCadastro", ignore = true)
    void updateEntityFromDto(ProfessorRequestDto dto, @MappingTarget Professor entity);
}
