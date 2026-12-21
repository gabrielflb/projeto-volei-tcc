package br.com.projetovolei.frequencia;

import br.com.projetovolei.aluno.domain.entity.Aluno;
import br.com.projetovolei.aluno.repository.interfaces.AlunoRepository;
import br.com.projetovolei.exception.RegraNegocioException;
import br.com.projetovolei.frequencia.domain.dto.ChamadaLoteRequestDto;
import br.com.projetovolei.frequencia.domain.dto.ItemChamadaDto;
import br.com.projetovolei.frequencia.domain.dto.ResumoFrequenciaAlunoDto;
import br.com.projetovolei.frequencia.domain.entity.Frequencia;
import br.com.projetovolei.frequencia.domain.enums.StatusPresenca;
import br.com.projetovolei.frequencia.mapper.FrequenciaMapper;
import br.com.projetovolei.frequencia.repository.interfaces.FrequenciaRepository;
import br.com.projetovolei.frequencia.service.FrequenciaService;
import br.com.projetovolei.professor.domain.entity.Professor;
import br.com.projetovolei.professor.service.ProfessorService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class FrequenciaServiceTest {

    @Mock
    private FrequenciaRepository frequenciaRepository;

    @Mock
    private AlunoRepository alunoRepository;

    @Mock
    private ProfessorService professorService;

    @Mock
    private FrequenciaMapper frequenciaMapper;

    @InjectMocks
    private FrequenciaService frequenciaService;

    @Test
    void deveCalcularPercentualDePresencaComPresentesEAtrasosNoResumoDoAluno() {
        Aluno aluno = Aluno.builder()
                .id(1L)
                .nome("Mariana Costa")
                .categoria("Sub-15")
                .ativo(true)
                .build();

        LocalDate hoje = LocalDate.now();
        List<Frequencia> registros = List.of(
                Frequencia.builder().aluno(aluno).dataTreino(hoje.minusDays(10)).status(StatusPresenca.PRESENTE).build(),
                Frequencia.builder().aluno(aluno).dataTreino(hoje.minusDays(7)).status(StatusPresenca.ATRASO).build(),
                Frequencia.builder().aluno(aluno).dataTreino(hoje.minusDays(4)).status(StatusPresenca.FALTA_JUSTIFICADA).build(),
                Frequencia.builder().aluno(aluno).dataTreino(hoje.minusDays(1)).status(StatusPresenca.PRESENTE).build()
        );

        when(alunoRepository.findById(1L)).thenReturn(Optional.of(aluno));
        when(frequenciaRepository.buscarPorAlunoNoPeriodo(eq(1L), any(LocalDate.class), any(LocalDate.class)))
                .thenReturn(registros);

        ResumoFrequenciaAlunoDto resumo = frequenciaService.obterResumoAluno(1L, hoje.minusDays(30), hoje);

        assertThat(resumo.totalTreinos()).isEqualTo(4);
        assertThat(resumo.presentes()).isEqualTo(2);
        assertThat(resumo.atrasos()).isEqualTo(1);
        assertThat(resumo.faltasJustificadas()).isEqualTo(1);
        assertThat(resumo.faltas()).isEqualTo(0);
        assertThat(resumo.percentualPresenca()).isEqualTo(75.0);
        assertThat(resumo.ultimaPresenca()).isEqualTo(hoje.minusDays(1));
    }

    @Test
    void deveRejeitarAlunoDuplicadoNaMesmaChamadaEmLote() {
        Professor professor = Professor.builder().id(1L).build();
        when(professorService.obterProfessorAutenticado()).thenReturn(professor);
        when(alunoRepository.findById(1L)).thenReturn(Optional.of(Aluno.builder().id(1L).nome("Lucas").build()));
        when(frequenciaRepository.findByAlunoIdAndDataTreino(eq(1L), any())).thenReturn(Optional.empty());

        ChamadaLoteRequestDto lote = ChamadaLoteRequestDto.builder()
                .dataTreino(LocalDate.now())
                .registros(List.of(
                        ItemChamadaDto.builder().alunoId(1L).status(StatusPresenca.PRESENTE).build(),
                        ItemChamadaDto.builder().alunoId(1L).status(StatusPresenca.FALTA).build()
                ))
                .build();

        assertThatThrownBy(() -> frequenciaService.registrarChamadaEmLote(lote))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessageContaining("duplicado");
    }
}
