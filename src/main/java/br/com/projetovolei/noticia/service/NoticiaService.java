package br.com.projetovolei.noticia.service;

import br.com.projetovolei.exception.RegraNegocioException;
import br.com.projetovolei.noticia.domain.dto.NoticiaRequestDto;
import br.com.projetovolei.noticia.domain.dto.NoticiaResponseDto;
import br.com.projetovolei.noticia.domain.entity.Noticia;
import br.com.projetovolei.noticia.mapper.NoticiaMapper;
import br.com.projetovolei.noticia.repository.interfaces.NoticiaRepository;
import br.com.projetovolei.professor.domain.entity.Professor;
import br.com.projetovolei.professor.service.ProfessorService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NoticiaService {

    private final NoticiaRepository noticiaRepository;
    private final NoticiaMapper noticiaMapper;
    private final ProfessorService professorService;

    @Transactional
    public NoticiaResponseDto publicar(NoticiaRequestDto request) {
        Professor professor = professorService.obterProfessorAutenticado();
        Noticia novaNoticia = noticiaMapper.toEntity(request);
        novaNoticia.setAutor(professor);
        novaNoticia.setPublicada(Boolean.TRUE);
        if (novaNoticia.getDestaque() == null) {
            novaNoticia.setDestaque(Boolean.FALSE);
        }

        return noticiaMapper.toResponseDto(noticiaRepository.save(novaNoticia));
    }

    @Transactional(readOnly = true)
    public List<NoticiaResponseDto> listarPublicadas(String categoria) {
        List<Noticia> noticias = noticiaRepository.buscarPublicadasDetalhadas().stream()
                .filter(n -> categoria == null || categoria.isBlank()
                        || n.getCategoria().equalsIgnoreCase(categoria.trim()))
                .toList();

        return noticiaMapper.toResponseDtoList(noticias);
    }

    @Transactional(readOnly = true)
    public NoticiaResponseDto buscarPorId(Long id) {
        return noticiaMapper.toResponseDto(obterNoticiaOuFalhar(id));
    }

    @Transactional
    public NoticiaResponseDto atualizar(Long id, NoticiaRequestDto request) {
        Noticia existente = obterNoticiaOuFalhar(id);
        noticiaMapper.updateEntityFromDto(request, existente);
        if (existente.getDestaque() == null) {
            existente.setDestaque(Boolean.FALSE);
        }

        return noticiaMapper.toResponseDto(noticiaRepository.save(existente));
    }

    @Transactional
    public void remover(Long id) {
        Noticia existente = obterNoticiaOuFalhar(id);
        noticiaRepository.delete(existente);
    }

    private Noticia obterNoticiaOuFalhar(Long id) {
        return noticiaRepository.buscarPorIdDetalhada(id)
                .orElseThrow(() -> new RegraNegocioException("Notícia não encontrada para o id: " + id));
    }
}
