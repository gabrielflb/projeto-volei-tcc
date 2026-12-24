package br.com.projetovolei.campeonato;

import br.com.projetovolei.aluno.domain.entity.Aluno;
import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.aluno.repository.interfaces.AlunoRepository;
import br.com.projetovolei.campeonato.domain.dto.CampeonatoRequestDto;
import br.com.projetovolei.campeonato.domain.dto.CampeonatoResponseDto;
import br.com.projetovolei.campeonato.domain.dto.InscricaoCampeonatoRequestDto;
import br.com.projetovolei.campeonato.domain.dto.LancarResultadoCampeonatoRequestDto;
import br.com.projetovolei.campeonato.domain.entity.Campeonato;
import br.com.projetovolei.campeonato.domain.entity.ParticipacaoCampeonato;
import br.com.projetovolei.campeonato.mapper.CampeonatoMapper;
import br.com.projetovolei.campeonato.repository.interfaces.CampeonatoRepository;
import br.com.projetovolei.campeonato.repository.interfaces.ParticipacaoCampeonatoRepository;
import br.com.projetovolei.campeonato.service.CampeonatoService;
import br.com.projetovolei.exception.RegraNegocioException;
import br.com.projetovolei.notificacao.domain.dto.NotificacaoCampeonatoResultadoDto;
import br.com.projetovolei.notificacao.service.CampeonatoNotificacaoService;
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
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CampeonatoServiceTest {

    @Mock
    private CampeonatoRepository campeonatoRepository;

    @Mock
    private ParticipacaoCampeonatoRepository participacaoRepository;

    @Mock
    private AlunoRepository alunoRepository;

    @Mock
    private ProfessorService professorService;

    @Mock
    private CampeonatoMapper campeonatoMapper;

    @Mock
    private CampeonatoNotificacaoService campeonatoNotificacaoService;

    @InjectMocks
    private CampeonatoService campeonatoService;

    @Test
    void deveCadastrarCampeonatoENotificarAlunosElegiveisPorEmailEWhatsapp() {
        Professor professor = Professor.builder().id(1L).build();
        CampeonatoRequestDto request = CampeonatoRequestDto.builder()
                .nome("Copa VPV Feminina")
                .local("Ginásio VPV")
                .dataInicio(LocalDate.now().plusDays(10))
                .idadeMinima(12)
                .idadeMaxima(17)
                .divisaoTurma(DivisaoTurma.INTERMEDIARIOS)
                .generoTurma(GeneroTurma.FEMININO)
                .notificarParticipantes(true)
                .build();

        Campeonato campeonato = Campeonato.builder()
                .id(10L)
                .nome(request.getNome())
                .local(request.getLocal())
                .dataInicio(request.getDataInicio())
                .idadeMinima(12)
                .idadeMaxima(17)
                .divisaoTurma(DivisaoTurma.INTERMEDIARIOS)
                .generoTurma(GeneroTurma.FEMININO)
                .ativo(true)
                .build();

        Aluno elegivel = Aluno.builder()
                .id(1L)
                .nome("Mariana Costa")
                .dataNascimento(LocalDate.now().minusYears(15))
                .divisaoTurma(DivisaoTurma.INTERMEDIARIOS)
                .generoTurma(GeneroTurma.FEMININO)
                .email("mariana@vpv.org.br")
                .telefone("(71) 98811-1001")
                .ativo(true)
                .build();

        Aluno naoElegivel = Aluno.builder()
                .id(2L)
                .nome("Lucas Ferreira")
                .dataNascimento(LocalDate.now().minusYears(16))
                .divisaoTurma(DivisaoTurma.AVANCADOS)
                .generoTurma(GeneroTurma.MASCULINO)
                .ativo(true)
                .build();

        NotificacaoCampeonatoResultadoDto resumoNotif = new NotificacaoCampeonatoResultadoDto(1, 1, 1, 0, List.of());

        when(professorService.obterProfessorAutenticado()).thenReturn(professor);
        when(campeonatoMapper.toEntity(request)).thenReturn(campeonato);
        when(campeonatoRepository.save(any(Campeonato.class))).thenReturn(campeonato);
        when(alunoRepository.findByAtivoTrue()).thenReturn(List.of(elegivel, naoElegivel));
        when(campeonatoNotificacaoService.notificarParticipantes(eq(campeonato), eq(List.of(elegivel))))
                .thenReturn(resumoNotif);
        when(campeonatoMapper.toResponseDto(campeonato)).thenReturn(
                CampeonatoResponseDto.builder().id(10L).nome("Copa VPV Feminina").build()
        );

        CampeonatoResponseDto resultado = campeonatoService.cadastrar(request);

        assertThat(resultado.getResumoNotificacao()).isNotNull();
        assertThat(resultado.getResumoNotificacao().totalDestinatarios()).isEqualTo(1);
        assertThat(resultado.getResumoNotificacao().emailsEnviados()).isEqualTo(1);
        assertThat(resultado.getResumoNotificacao().whatsappEnviados()).isEqualTo(1);
        verify(campeonatoNotificacaoService).notificarParticipantes(campeonato, List.of(elegivel));
    }

    @Test
    void deveBloquearInscricaoQuandoGeneroDaTurmaForIncompativel() {
        Campeonato campeonato = Campeonato.builder()
                .id(10L)
                .nome("Copa Feminina")
                .divisaoTurma(DivisaoTurma.INTERMEDIARIOS)
                .generoTurma(GeneroTurma.FEMININO)
                .ativo(true)
                .build();

        Aluno alunoMasculino = Aluno.builder()
                .id(2L)
                .nome("Gabriel Santos")
                .divisaoTurma(DivisaoTurma.INTERMEDIARIOS)
                .generoTurma(GeneroTurma.MASCULINO)
                .ativo(true)
                .build();

        when(campeonatoRepository.buscarPorIdDetalhado(10L)).thenReturn(Optional.of(campeonato));
        when(alunoRepository.findById(2L)).thenReturn(Optional.of(alunoMasculino));
        when(participacaoRepository.existsByCampeonatoIdAndAlunoId(10L, 2L)).thenReturn(false);

        InscricaoCampeonatoRequestDto req = InscricaoCampeonatoRequestDto.builder().alunoId(2L).build();

        assertThatThrownBy(() -> campeonatoService.inscreverAluno(10L, req))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessageContaining("Turma incompatível");
    }

    @Test
    void deveLancarResultadoDaEquipeEPropagarConquistaParaParticipantes() {
        Campeonato campeonato = Campeonato.builder()
                .id(10L)
                .nome("Copa VPV Juvenil Feminina")
                .ativo(true)
                .build();

        Aluno aluna = Aluno.builder().id(1L).nome("Mariana Costa").ativo(true).build();
        ParticipacaoCampeonato participacao = ParticipacaoCampeonato.builder()
                .id(100L)
                .campeonato(campeonato)
                .aluno(aluna)
                .resultado("Convocada")
                .build();

        when(campeonatoRepository.buscarPorIdDetalhado(10L)).thenReturn(Optional.of(campeonato));
        when(participacaoRepository.buscarPorCampeonato(10L)).thenReturn(List.of(participacao));
        when(participacaoRepository.saveAll(any())).thenAnswer(inv -> inv.getArgument(0));
        when(campeonatoRepository.save(any(Campeonato.class))).thenAnswer(inv -> inv.getArgument(0));
        when(campeonatoMapper.toResponseDto(any(Campeonato.class))).thenAnswer(inv -> {
            Campeonato c = inv.getArgument(0);
            return CampeonatoResponseDto.builder()
                    .id(c.getId())
                    .nome(c.getNome())
                    .ativo(c.getAtivo())
                    .colocacaoEquipe(c.getColocacaoEquipe())
                    .resultadoEquipe(c.getResultadoEquipe())
                    .observacaoResultado(c.getObservacaoResultado())
                    .build();
        });

        LancarResultadoCampeonatoRequestDto request = LancarResultadoCampeonatoRequestDto.builder()
                .colocacaoEquipe(1)
                .resultadoEquipe("1º Lugar · Campeão")
                .observacaoResultado("Equipe invicta no torneio!")
                .encerrarCampeonato(true)
                .build();

        CampeonatoResponseDto response = campeonatoService.lancarResultado(10L, request);

        assertThat(response.getAtivo()).isFalse();
        assertThat(response.getColocacaoEquipe()).isEqualTo(1);
        assertThat(response.getResultadoEquipe()).isEqualTo("1º Lugar · Campeão");
        assertThat(participacao.getResultado()).isEqualTo("1º Lugar · Campeão");
        assertThat(participacao.getObservacao()).isEqualTo("Equipe invicta no torneio!");
    }
}
