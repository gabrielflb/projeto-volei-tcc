package br.com.projetovolei.precadastro.mapper;

import br.com.projetovolei.precadastro.domain.dto.CodigoCadastroResponseDto;
import br.com.projetovolei.precadastro.domain.entity.CodigoCadastro;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface CodigoCadastroMapper {

    @Mapping(target = "professorEmissorId", source = "professorEmissor.id")
    @Mapping(target = "professorEmissorNome", source = "professorEmissor.usuario.nome")
    @Mapping(target = "expirado", expression = "java(entity.isExpirado())")
    @Mapping(target = "valido", expression = "java(entity.isValido())")
    CodigoCadastroResponseDto toResponseDto(CodigoCadastro entity);

    List<CodigoCadastroResponseDto> toResponseDtoList(List<CodigoCadastro> entities);
}
