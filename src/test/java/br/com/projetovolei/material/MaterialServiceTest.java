package br.com.projetovolei.material;

import br.com.projetovolei.exception.RegraNegocioException;
import br.com.projetovolei.material.domain.dto.MaterialRequestDto;
import br.com.projetovolei.material.domain.dto.MaterialResponseDto;
import br.com.projetovolei.material.domain.dto.ResumoEstoqueMateriaisDto;
import br.com.projetovolei.material.domain.entity.Material;
import br.com.projetovolei.material.domain.enums.CategoriaMaterial;
import br.com.projetovolei.material.domain.enums.EstadoConservacaoMaterial;
import br.com.projetovolei.material.mapper.MaterialMapper;
import br.com.projetovolei.material.repository.interfaces.MaterialRepository;
import br.com.projetovolei.material.service.MaterialService;
import br.com.projetovolei.professor.domain.entity.Professor;
import br.com.projetovolei.professor.service.ProfessorService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MaterialServiceTest {

    @Mock
    private MaterialRepository materialRepository;

    @Mock
    private MaterialMapper materialMapper;

    @Mock
    private ProfessorService professorService;

    @InjectMocks
    private MaterialService materialService;

    @Test
    void deveCadastrarMaterialAssociandoProfessorAutenticado() {
        Professor professor = Professor.builder().id(1L).build();
        MaterialRequestDto request = MaterialRequestDto.builder()
                .nome("Bola Mikasa V200W")
                .categoria(CategoriaMaterial.BOLA)
                .quantidadeTotal(12)
                .quantidadeDisponivel(10)
                .estadoConservacao(EstadoConservacaoMaterial.BOM)
                .marca("Mikasa")
                .build();

        Material entidade = Material.builder()
                .nome(request.getNome())
                .categoria(request.getCategoria())
                .quantidadeTotal(12)
                .quantidadeDisponivel(10)
                .estadoConservacao(EstadoConservacaoMaterial.BOM)
                .build();

        when(professorService.obterProfessorAutenticado()).thenReturn(professor);
        when(materialMapper.toEntity(request)).thenReturn(entidade);
        when(materialRepository.save(any(Material.class))).thenAnswer(inv -> inv.getArgument(0));
        when(materialMapper.toResponseDto(any(Material.class))).thenReturn(
                MaterialResponseDto.builder()
                        .id(1L)
                        .nome("Bola Mikasa V200W")
                        .categoria(CategoriaMaterial.BOLA)
                        .quantidadeTotal(12)
                        .quantidadeDisponivel(10)
                        .build()
        );

        MaterialResponseDto response = materialService.cadastrar(request);

        assertThat(response.getCategoria()).isEqualTo(CategoriaMaterial.BOLA);
        assertThat(response.getQuantidadeDisponivel()).isEqualTo(10);
        assertThat(entidade.getProfessorResponsavel()).isEqualTo(professor);
        verify(materialRepository).save(entidade);
    }

    @Test
    void deveFalharQuandoQuantidadeDisponivelMaiorQueTotal() {
        MaterialRequestDto request = MaterialRequestDto.builder()
                .nome("Uniforme VPV M")
                .categoria(CategoriaMaterial.UNIFORME)
                .quantidadeTotal(10)
                .quantidadeDisponivel(15)
                .build();

        assertThatThrownBy(() -> materialService.cadastrar(request))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessageContaining("quantidade disponível não pode ser maior");

        verify(materialRepository, never()).save(any());
    }

    @Test
    void deveCalcularResumoDeEstoqueDeMateriais() {
        List<Material> materiais = List.of(
                Material.builder().categoria(CategoriaMaterial.BOLA).quantidadeTotal(18).quantidadeDisponivel(16)
                        .estadoConservacao(EstadoConservacaoMaterial.BOM).build(),
                Material.builder().categoria(CategoriaMaterial.REDE).quantidadeTotal(4).quantidadeDisponivel(3)
                        .estadoConservacao(EstadoConservacaoMaterial.MANUTENCAO).build(),
                Material.builder().categoria(CategoriaMaterial.UNIFORME).quantidadeTotal(30).quantidadeDisponivel(28)
                        .estadoConservacao(EstadoConservacaoMaterial.NOVO).build()
        );

        when(materialRepository.findAll()).thenReturn(materiais);

        ResumoEstoqueMateriaisDto resumo = materialService.obterResumo();

        assertThat(resumo.totalTipos()).isEqualTo(3);
        assertThat(resumo.totalItens()).isEqualTo(52);
        assertThat(resumo.totalDisponiveis()).isEqualTo(47);
        assertThat(resumo.totalEmManutencaoOuDesgastados()).isEqualTo(1);
    }
}
