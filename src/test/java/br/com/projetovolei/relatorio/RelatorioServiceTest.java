package br.com.projetovolei.relatorio;

import br.com.projetovolei.aluno.domain.entity.Aluno;
import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.aluno.repository.interfaces.AlunoRepository;
import br.com.projetovolei.campeonato.domain.entity.Campeonato;
import br.com.projetovolei.campeonato.domain.entity.ParticipacaoCampeonato;
import br.com.projetovolei.campeonato.repository.interfaces.CampeonatoRepository;
import br.com.projetovolei.frequencia.domain.entity.AulaChamada;
import br.com.projetovolei.frequencia.domain.entity.ConvidadoAula;
import br.com.projetovolei.frequencia.domain.entity.Frequencia;
import br.com.projetovolei.frequencia.domain.enums.StatusPresenca;
import br.com.projetovolei.frequencia.repository.interfaces.AulaChamadaRepository;
import br.com.projetovolei.frequencia.repository.interfaces.FrequenciaRepository;
import br.com.projetovolei.material.domain.entity.Material;
import br.com.projetovolei.material.domain.enums.CategoriaMaterial;
import br.com.projetovolei.material.domain.enums.EstadoConservacaoMaterial;
import br.com.projetovolei.material.repository.interfaces.MaterialRepository;
import br.com.projetovolei.relatorio.domain.dto.*;
import br.com.projetovolei.relatorio.service.RelatorioService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class RelatorioServiceTest {

    @Mock
    private FrequenciaRepository frequenciaRepository;

    @Mock
    private AulaChamadaRepository aulaChamadaRepository;

    @Mock
    private CampeonatoRepository campeonatoRepository;

    @Mock
    private MaterialRepository materialRepository;

    @Mock
    private AlunoRepository alunoRepository;

    @InjectMocks
    private RelatorioService relatorioService;

    @Test
    void deveGerarRelatorioDePresencaComAulasEConvidados() {
        LocalDate hoje = LocalDate.now();
        Aluno aluno = Aluno.builder()
                .id(1L).nome("Mariana Costa")
                .divisaoTurma(DivisaoTurma.INTERMEDIARIOS)
                .generoTurma(GeneroTurma.FEMININO)
                .build();

        AulaChamada aula = AulaChamada.builder()
                .id(10L)
                .titulo("Treino Intermediários Feminino")
                .dataAula(hoje)
                .divisaoTurma(DivisaoTurma.INTERMEDIARIOS)
                .generoTurma(GeneroTurma.FEMININO)
                .convidados(List.of(ConvidadoAula.builder().id(1L).nome("Visitante").presente(true).build()))
                .build();

        when(frequenciaRepository.buscarNoPeriodo(any(), any())).thenReturn(List.of(
                Frequencia.builder().aluno(aluno).aula(aula).dataTreino(hoje).status(StatusPresenca.PRESENTE).alunoOutraTurma(false).build(),
                Frequencia.builder().aluno(aluno).dataTreino(hoje.minusDays(2)).status(StatusPresenca.FALTA).alunoOutraTurma(false).build()
        ));
        when(aulaChamadaRepository.buscarTodasDetalhadas()).thenReturn(List.of(aula));

        RelatorioPresencaDto rel = relatorioService.gerarRelatorioPresenca(hoje.minusDays(7), hoje, null, null);

        assertThat(rel.totalRegistros()).isEqualTo(2);
        assertThat(rel.totalPresentes()).isEqualTo(1);
        assertThat(rel.totalFaltas()).isEqualTo(1);
        assertThat(rel.percentualPresencaGeral()).isEqualTo(50.0);
        assertThat(rel.totalAulasLancadas()).isEqualTo(1);
        assertThat(rel.totalConvidadosPresentes()).isEqualTo(1);
    }

    @Test
    void deveGerarRelatorioDeCampeonatos() {
        Campeonato camp = Campeonato.builder()
                .id(1L)
                .nome("Copa VPV")
                .local("Ginásio VPV")
                .dataInicio(LocalDate.now())
                .divisaoTurma(DivisaoTurma.AVANCADOS)
                .generoTurma(GeneroTurma.MASCULINO)
                .ativo(true)
                .participacoes(List.of(ParticipacaoCampeonato.builder().id(1L).build()))
                .build();

        when(campeonatoRepository.buscarTodosDetalhados()).thenReturn(List.of(camp));

        RelatorioCampeonatoDto rel = relatorioService.gerarRelatorioCampeonatos(null, null);

        assertThat(rel.totalCampeonatos()).isEqualTo(1);
        assertThat(rel.totalParticipacoes()).isEqualTo(1);
        assertThat(rel.mediaParticipantesPorCampeonato()).isEqualTo(1.0);
    }

    @Test
    void deveGerarRelatorioDeMateriais() {
        when(materialRepository.buscarTodosDetalhados()).thenReturn(List.of(
                Material.builder().id(1L).nome("Bola Mikasa").categoria(CategoriaMaterial.BOLA)
                        .estadoConservacao(EstadoConservacaoMaterial.NOVO).quantidadeTotal(10).quantidadeDisponivel(8).build(),
                Material.builder().id(2L).nome("Rede Oficial").categoria(CategoriaMaterial.REDE)
                        .estadoConservacao(EstadoConservacaoMaterial.MANUTENCAO).quantidadeTotal(2).quantidadeDisponivel(1).build()
        ));

        RelatorioMaterialDto rel = relatorioService.gerarRelatorioMateriais(null, null);

        assertThat(rel.totalItensCadastrados()).isEqualTo(2);
        assertThat(rel.totalUnidades()).isEqualTo(12);
        assertThat(rel.totalDisponiveis()).isEqualTo(9);
        assertThat(rel.itensAtencaoManutencao()).isEqualTo(1);
        assertThat(rel.taxaDisponibilidade()).isEqualTo(75.0);
    }

    @Test
    void deveGerarRelatorioDeAlunosPorIdade() {
        when(alunoRepository.buscarTodosDetalhados()).thenReturn(List.of(
                Aluno.builder().id(1L).nome("Ana").dataNascimento(LocalDate.now().minusYears(12)).divisaoTurma(DivisaoTurma.INICIANTES).generoTurma(GeneroTurma.FEMININO).ativo(true).build(),
                Aluno.builder().id(2L).nome("Bruno").dataNascimento(LocalDate.now().minusYears(16)).divisaoTurma(DivisaoTurma.AVANCADOS).generoTurma(GeneroTurma.MASCULINO).ativo(true).build()
        ));

        RelatorioAlunosIdadeDto rel = relatorioService.gerarRelatorioAlunosPorIdade(null, null);

        assertThat(rel.totalAlunos()).isEqualTo(2);
        assertThat(rel.menorIdade()).isEqualTo(12);
        assertThat(rel.maiorIdade()).isEqualTo(16);
        assertThat(rel.mediaIdade()).isEqualTo(14.0);
    }

    @Test
    void deveGerarRelatorioDeTurmas() {
        when(alunoRepository.buscarTodosDetalhados()).thenReturn(List.of(
                Aluno.builder().id(1L).nome("Mariana").dataNascimento(LocalDate.now().minusYears(15)).divisaoTurma(DivisaoTurma.INTERMEDIARIOS).generoTurma(GeneroTurma.FEMININO).ativo(true).build(),
                Aluno.builder().id(2L).nome("Lucas").dataNascimento(LocalDate.now().minusYears(17)).divisaoTurma(DivisaoTurma.AVANCADOS).generoTurma(GeneroTurma.MASCULINO).ativo(true).build()
        ));

        RelatorioTurmasDto rel = relatorioService.gerarRelatorioTurmas();

        assertThat(rel.totalTurmas()).isEqualTo(2);
        assertThat(rel.totalAlunos()).isEqualTo(2);
        assertThat(rel.totalFeminino()).isEqualTo(1);
        assertThat(rel.totalMasculino()).isEqualTo(1);
    }
}
