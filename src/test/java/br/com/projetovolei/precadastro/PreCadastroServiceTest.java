package br.com.projetovolei.precadastro;

import br.com.projetovolei.aluno.domain.dto.AlunoResponseDto;
import br.com.projetovolei.aluno.domain.entity.Aluno;
import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.aluno.mapper.AlunoMapper;
import br.com.projetovolei.aluno.repository.interfaces.AlunoRepository;
import br.com.projetovolei.exception.RegraNegocioException;
import br.com.projetovolei.precadastro.domain.dto.CodigoCadastroResponseDto;
import br.com.projetovolei.precadastro.domain.dto.FichaCadastroRequestDto;
import br.com.projetovolei.precadastro.domain.dto.GerarCodigoCadastroRequestDto;
import br.com.projetovolei.precadastro.domain.entity.CodigoCadastro;
import br.com.projetovolei.precadastro.domain.entity.FichaCadastroAluno;
import br.com.projetovolei.precadastro.domain.enums.StatusFichaCadastro;
import br.com.projetovolei.precadastro.mapper.CodigoCadastroMapper;
import br.com.projetovolei.precadastro.mapper.FichaCadastroMapper;
import br.com.projetovolei.precadastro.repository.interfaces.CodigoCadastroRepository;
import br.com.projetovolei.precadastro.repository.interfaces.FichaCadastroAlunoRepository;
import br.com.projetovolei.precadastro.service.PreCadastroService;
import br.com.projetovolei.professor.domain.entity.Professor;
import br.com.projetovolei.professor.service.ProfessorService;
import br.com.projetovolei.usuario.domain.enums.PerfilUsuario;
import br.com.projetovolei.usuario.repository.interfaces.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PreCadastroServiceTest {

    @Mock
    private CodigoCadastroRepository codigoCadastroRepository;

    @Mock
    private FichaCadastroAlunoRepository fichaCadastroAlunoRepository;

    @Mock
    private AlunoRepository alunoRepository;

    @Mock
    private ProfessorService professorService;

    @Mock
    private CodigoCadastroMapper codigoCadastroMapper;

    @Mock
    private FichaCadastroMapper fichaCadastroMapper;

    @Mock
    private AlunoMapper alunoMapper;

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private PreCadastroService preCadastroService;

    @Test
    void deveGerarCodigoComExpiracaoExataDeDoisDias() {
        Professor professor = Professor.builder().id(1L).build();
        when(professorService.obterProfessorAutenticado()).thenReturn(professor);
        when(codigoCadastroRepository.existsByCodigoIgnoreCase(anyString())).thenReturn(false);
        when(codigoCadastroRepository.save(any(CodigoCadastro.class))).thenAnswer(inv -> inv.getArgument(0));
        when(codigoCadastroMapper.toResponseDto(any(CodigoCadastro.class))).thenAnswer(inv -> {
            CodigoCadastro c = inv.getArgument(0);
            return CodigoCadastroResponseDto.builder()
                    .codigo(c.getCodigo())
                    .criadoEm(c.getCriadoEm())
                    .expiraEm(c.getExpiraEm())
                    .valido(c.isValido())
                    .build();
        });

        CodigoCadastroResponseDto dto = preCadastroService.gerarCodigo(
                GerarCodigoCadastroRequestDto.builder().categoriaSugerida("Sub-15").build()
        );

        assertThat(dto.getCodigo()).matches("[A-Z2-9]{4}-[A-Z2-9]{4}");
        assertThat(Duration.between(dto.getCriadoEm(), dto.getExpiraEm()).toHours()).isEqualTo(48);
        assertThat(dto.getValido()).isTrue();
    }

    @Test
    void deveRecusarEnvioDeFichaComCodigoExpirado() {
        CodigoCadastro expirado = CodigoCadastro.builder()
                .codigo("ABCD-2345")
                .criadoEm(LocalDateTime.now().minusDays(3))
                .expiraEm(LocalDateTime.now().minusDays(1))
                .usado(false)
                .revogado(false)
                .build();

        when(codigoCadastroRepository.buscarPorCodigoDetalhado("ABCD-2345"))
                .thenReturn(Optional.of(expirado));

        FichaCadastroRequestDto req = FichaCadastroRequestDto.builder()
                .nome("Aluno Teste")
                .dataNascimento(LocalDate.of(2012, 1, 10))
                .build();

        assertThatThrownBy(() -> preCadastroService.enviarFicha("ABCD-2345", req, null))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessageContaining("expirou");
    }

    @Test
    void deveAprovarFichaPendenteECriarAlunoComContaRoleAluno() {
        Professor professor = Professor.builder().id(1L).build();
        FichaCadastroAluno ficha = FichaCadastroAluno.builder()
                .id(50L)
                .nome("Beatriz Almeida")
                .dataNascimento(LocalDate.of(2013, 3, 8))
                .cpf("303.404.505-03")
                .email("beatriz@vpv.org.br")
                .endereco("Rua do Sol, 128")
                .senhaHash("$2a$hashFicha")
                .divisaoTurma(DivisaoTurma.INICIANTES)
                .generoTurma(GeneroTurma.FEMININO)
                .professorResponsavel(professor)
                .status(StatusFichaCadastro.PENDENTE)
                .build();

        when(fichaCadastroAlunoRepository.buscarPorIdDetalhado(50L)).thenReturn(Optional.of(ficha));
        when(alunoRepository.existsByCpf(ficha.getCpf())).thenReturn(false);
        when(professorService.obterProfessorAutenticado()).thenReturn(professor);
        when(usuarioRepository.existsByEmail(ficha.getEmail())).thenReturn(false);
        when(alunoRepository.save(any(Aluno.class))).thenAnswer(inv -> {
            Aluno a = inv.getArgument(0);
            a.setId(99L);
            return a;
        });
        when(alunoMapper.toResponseDto(any(Aluno.class))).thenReturn(
                AlunoResponseDto.builder().id(99L).nome("Beatriz Almeida").build()
        );

        AlunoResponseDto alunoCriado = preCadastroService.aprovarFicha(50L);

        assertThat(alunoCriado.getId()).isEqualTo(99L);
        assertThat(ficha.getStatus()).isEqualTo(StatusFichaCadastro.APROVADA);
        assertThat(ficha.getAlunoGeradoId()).isEqualTo(99L);

        ArgumentCaptor<Aluno> alunoCaptor = ArgumentCaptor.forClass(Aluno.class);
        verify(alunoRepository).save(alunoCaptor.capture());
        assertThat(alunoCaptor.getValue().getUsuario().getPerfil()).isEqualTo(PerfilUsuario.ALUNO);
        assertThat(alunoCaptor.getValue().getEndereco()).isEqualTo("Rua do Sol, 128");
    }
}
