package br.com.projetovolei.usuario.mapper;

import br.com.projetovolei.usuario.domain.dto.UsuarioRequestDto;
import br.com.projetovolei.usuario.domain.dto.UsuarioResponseDto;
import br.com.projetovolei.usuario.domain.entity.Usuario;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import java.util.List;

@Mapper(componentModel = "spring")
public interface UsuarioMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "perfil", ignore = true)
    @Mapping(target = "ativo", ignore = true)
    @Mapping(target = "dataCadastro", ignore = true)
    Usuario toEntity(UsuarioRequestDto dto);

    UsuarioResponseDto toResponseDto(Usuario entity);

    List<UsuarioResponseDto> toResponseDtoList(List<Usuario> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "senha", ignore = true)
    @Mapping(target = "perfil", ignore = true)
    @Mapping(target = "ativo", ignore = true)
    @Mapping(target = "dataCadastro", ignore = true)
    @Mapping(target = "authorities", ignore = true)
    void updateEntityFromDto(UsuarioRequestDto dto, @MappingTarget Usuario entity);
}
