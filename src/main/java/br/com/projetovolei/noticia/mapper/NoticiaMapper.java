package br.com.projetovolei.noticia.mapper;

import br.com.projetovolei.noticia.domain.dto.NoticiaRequestDto;
import br.com.projetovolei.noticia.domain.dto.NoticiaResponseDto;
import br.com.projetovolei.noticia.domain.entity.Noticia;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import java.util.List;

@Mapper(componentModel = "spring")
public interface NoticiaMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "publicada", ignore = true)
    @Mapping(target = "publicadaEm", ignore = true)
    @Mapping(target = "atualizadaEm", ignore = true)
    @Mapping(target = "autor", ignore = true)
    Noticia toEntity(NoticiaRequestDto dto);

    @Mapping(target = "autorId", source = "autor.id")
    @Mapping(target = "autorNome", source = "autor.usuario.nome")
    NoticiaResponseDto toResponseDto(Noticia entity);

    List<NoticiaResponseDto> toResponseDtoList(List<Noticia> entities);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "publicada", ignore = true)
    @Mapping(target = "publicadaEm", ignore = true)
    @Mapping(target = "atualizadaEm", ignore = true)
    @Mapping(target = "autor", ignore = true)
    void updateEntityFromDto(NoticiaRequestDto dto, @MappingTarget Noticia entity);
}
