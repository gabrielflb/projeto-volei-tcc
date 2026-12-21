package br.com.projetovolei.precadastro.mapper;

import br.com.projetovolei.precadastro.domain.dto.FichaCadastroResponseDto;
import br.com.projetovolei.precadastro.domain.entity.FichaCadastroAluno;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface FichaCadastroMapper {

    @Mapping(target = "codigoUtilizado", source = "codigoCadastro.codigo")
    @Mapping(target = "possuiFoto", expression = "java(entity.getFoto() != null && entity.getFoto().length > 0)")
    @Mapping(target = "fotoUrl", expression = "java(entity.getFoto() != null && entity.getFoto().length > 0 ? \"/api/pre-cadastros/fichas/\" + entity.getId() + \"/foto\" : null)")
    @Mapping(target = "professorResponsavelId", source = "professorResponsavel.id")
    @Mapping(target = "professorResponsavelNome", source = "professorResponsavel.usuario.nome")
    @Mapping(target = "revisadoPorNome", source = "revisadoPor.usuario.nome")
    FichaCadastroResponseDto toResponseDto(FichaCadastroAluno entity);

    List<FichaCadastroResponseDto> toResponseDtoList(List<FichaCadastroAluno> entities);
}
