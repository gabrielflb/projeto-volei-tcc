package br.com.projetovolei.material.service;

import br.com.projetovolei.exception.RegraNegocioException;
import br.com.projetovolei.material.domain.dto.MaterialRequestDto;
import br.com.projetovolei.material.domain.dto.MaterialResponseDto;
import br.com.projetovolei.material.domain.dto.ResumoEstoqueMateriaisDto;
import br.com.projetovolei.material.domain.entity.Material;
import br.com.projetovolei.material.domain.enums.CategoriaMaterial;
import br.com.projetovolei.material.domain.enums.EstadoConservacaoMaterial;
import br.com.projetovolei.material.mapper.MaterialMapper;
import br.com.projetovolei.material.repository.interfaces.MaterialRepository;
import br.com.projetovolei.professor.domain.entity.Professor;
import br.com.projetovolei.professor.service.ProfessorService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MaterialService {

    private final MaterialRepository materialRepository;
    private final MaterialMapper materialMapper;
    private final ProfessorService professorService;

    @Transactional
    public MaterialResponseDto cadastrar(MaterialRequestDto request) {
        int disponivel = request.getQuantidadeDisponivel() != null
                ? request.getQuantidadeDisponivel()
                : request.getQuantidadeTotal();
        validarQuantidades(request.getQuantidadeTotal(), disponivel);

        Professor professor = professorService.obterProfessorAutenticado();
        Material novoMaterial = materialMapper.toEntity(request);
        novoMaterial.setQuantidadeDisponivel(disponivel);
        if (novoMaterial.getEstadoConservacao() == null) {
            novoMaterial.setEstadoConservacao(EstadoConservacaoMaterial.BOM);
        }
        novoMaterial.setProfessorResponsavel(professor);

        return materialMapper.toResponseDto(materialRepository.save(novoMaterial));
    }

    @Transactional(readOnly = true)
    public List<MaterialResponseDto> listar(CategoriaMaterial categoria,
                                            EstadoConservacaoMaterial estado,
                                            String busca) {
        String termo = (busca != null && !busca.isBlank()) ? busca.trim().toLowerCase() : null;

        List<Material> filtrados = materialRepository.buscarTodosDetalhados().stream()
                .filter(m -> categoria == null || m.getCategoria() == categoria)
                .filter(m -> estado == null || m.getEstadoConservacao() == estado)
                .filter(m -> termo == null
                        || m.getNome().toLowerCase().contains(termo)
                        || (m.getMarca() != null && m.getMarca().toLowerCase().contains(termo))
                        || (m.getLocalArmazenamento() != null && m.getLocalArmazenamento().toLowerCase().contains(termo)))
                .toList();

        return materialMapper.toResponseDtoList(filtrados);
    }

    @Transactional(readOnly = true)
    public ResumoEstoqueMateriaisDto obterResumo() {
        List<Material> todos = materialRepository.findAll();

        long totalTipos = todos.size();
        long totalItens = todos.stream().mapToLong(m -> m.getQuantidadeTotal() != null ? m.getQuantidadeTotal() : 0).sum();
        long totalDisponiveis = todos.stream().mapToLong(m -> m.getQuantidadeDisponivel() != null ? m.getQuantidadeDisponivel() : 0).sum();
        long manutencaoOuDesgastados = todos.stream()
                .filter(m -> m.getEstadoConservacao() == EstadoConservacaoMaterial.MANUTENCAO
                        || m.getEstadoConservacao() == EstadoConservacaoMaterial.DESGASTADO
                        || m.getEstadoConservacao() == EstadoConservacaoMaterial.INUTILIZADO)
                .count();

        return new ResumoEstoqueMateriaisDto(totalTipos, totalItens, totalDisponiveis, manutencaoOuDesgastados);
    }

    @Transactional(readOnly = true)
    public MaterialResponseDto buscarPorId(Long id) {
        return materialMapper.toResponseDto(obterMaterialOuFalhar(id));
    }

    @Transactional
    public MaterialResponseDto atualizar(Long id, MaterialRequestDto request) {
        Material existente = obterMaterialOuFalhar(id);

        int disponivel = request.getQuantidadeDisponivel() != null
                ? request.getQuantidadeDisponivel()
                : request.getQuantidadeTotal();
        validarQuantidades(request.getQuantidadeTotal(), disponivel);

        materialMapper.updateEntityFromDto(request, existente);
        existente.setQuantidadeDisponivel(disponivel);
        if (existente.getEstadoConservacao() == null) {
            existente.setEstadoConservacao(EstadoConservacaoMaterial.BOM);
        }

        return materialMapper.toResponseDto(materialRepository.save(existente));
    }

    @Transactional
    public MaterialResponseDto ajustarQuantidade(Long id, int quantidadeTotal, int quantidadeDisponivel) {
        validarQuantidades(quantidadeTotal, quantidadeDisponivel);
        Material existente = obterMaterialOuFalhar(id);
        existente.setQuantidadeTotal(quantidadeTotal);
        existente.setQuantidadeDisponivel(quantidadeDisponivel);
        return materialMapper.toResponseDto(materialRepository.save(existente));
    }

    @Transactional
    public void remover(Long id) {
        Material existente = obterMaterialOuFalhar(id);
        materialRepository.delete(existente);
    }

    private Material obterMaterialOuFalhar(Long id) {
        return materialRepository.buscarPorIdDetalhado(id)
                .orElseThrow(() -> new RegraNegocioException("Material não encontrado para o id: " + id));
    }

    private void validarQuantidades(int quantidadeTotal, int quantidadeDisponivel) {
        if (quantidadeTotal < 0 || quantidadeDisponivel < 0) {
            throw new RegraNegocioException("As quantidades do material não podem ser negativas.");
        }
        if (quantidadeDisponivel > quantidadeTotal) {
            throw new RegraNegocioException("A quantidade disponível não pode ser maior que a quantidade total.");
        }
    }
}
