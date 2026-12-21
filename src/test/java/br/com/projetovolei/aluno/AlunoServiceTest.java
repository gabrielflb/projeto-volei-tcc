package br.com.projetovolei.aluno;

import br.com.projetovolei.aluno.domain.dto.AlunoRequestDto;
import br.com.projetovolei.aluno.domain.dto.AlunoResponseDto;
import br.com.projetovolei.aluno.domain.dto.AtualizarMeuPerfilAlunoDto;
import br.com.projetovolei.aluno.domain.entity.Aluno;
import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.aluno.mapper.AlunoMapper;
import br.com.projetovolei.aluno.repository.interfaces.AlunoRepository;
import br.com.projetovolei.aluno.service.AlunoService;
import br.com.projetovolei.campeonato.service.CampeonatoService;
import br.com.projetovolei.exception.RegraNegocioException;
import br.com.projetovolei.professor.domain.entity.Professor;
import br.com.projetovolei.professor.service.ProfessorService;
import br.com.projetovolei.usuario.domain.entity.Usuario;
import br.com.projetovolei.usuario.domain.enums.PerfilUsuario;
import br.com.projetovolei.usuario.repository.interfaces.UsuarioRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AlunoServiceTest {

    @Mock
    private AlunoRepository alunoRepository;

    @Mock
    private AlunoMapper alunoMapper;

    @Mock
    private ProfessorService professorService;

    @Mock
    private CampeonatoService campeonatoService;

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AlunoService alunoService;

    @AfterEach
    void limparContextoSeguranca() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void deveCadastrarAlunoVinculadoAoProfessorECriarUsuarioAluno() {
        Professor professor = Professor.builder().id(5L).build();
        AlunoRequestDto request = AlunoRequestDto.builder()
                .nome("Mariana Costa")
                .dataNascimento(LocalDate.of(2011, 5, 14))
                .cpf("301.402.503-01")
                .email("mariana@vpv.org.br")
                .telefone("(71) 98811-1001")
                .endereco("Rua das Flores, 45")
                .divisaoTurma(DivisaoTurma.INTERMEDIARIOS)
                .generoTurma(GeneroTurma.FEMININO)
                .senha("minhasenha")
                .build();

        Aluno entidade = Aluno.builder()
                .nome(request.getNome())
                .dataNascimento(request.getDataNascimento())
                .cpf(request.getCpf())
                .email(request.getEmail())
                .divisaoTurma(request.getDivisaoTurma())
                .generoTurma(request.getGeneroTurma())
                .build();

        when(alunoRepository.existsByCpf(request.getCpf())).thenReturn(false);
        when(professorService.obterProfessorAutenticado()).thenReturn(professor);
        when(alunoMapper.toEntity(request)).thenReturn(entidade);
        when(usuarioRepository.existsByEmail(request.getEmail())).thenReturn(false);
        when(passwordEncoder.encode("minhasenha")).thenReturn("$2a$encoded");
        when(alunoRepository.save(any(Aluno.class))).thenAnswer(inv -> inv.getArgument(0));
        when(alunoMapper.toResponseDto(any(Aluno.class))).thenReturn(
                AlunoResponseDto.builder().id(1L).nome("Mariana Costa").build()
        );

        AlunoResponseDto response = alunoService.cadastrar(request);

        assertThat(response.getNome()).isEqualTo("Mariana Costa");
        assertThat(entidade.getProfessorResponsavel()).isEqualTo(professor);
        assertThat(entidade.getUsuario()).isNotNull();
        assertThat(entidade.getUsuario().getPerfil()).isEqualTo(PerfilUsuario.ALUNO);
        assertThat(entidade.getUsuario().getSenha()).isEqualTo("$2a$encoded");
    }

    @Test
    void devePermitirAlunoAtualizarSomenteEnderecoEmailETelefoneNoProprioPerfil() {
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken("42", null, List.of())
        );

        Usuario usuario = Usuario.builder()
                .id(42L)
                .nome("Mariana Costa")
                .email("antigo@vpv.org.br")
                .telefone("(71) 90000-0000")
                .perfil(PerfilUsuario.ALUNO)
                .build();

        Aluno aluno = Aluno.builder()
                .id(7L)
                .nome("Mariana Costa")
                .cpf("301.402.503-01")
                .divisaoTurma(DivisaoTurma.INTERMEDIARIOS)
                .email("antigo@vpv.org.br")
                .endereco("Rua Antiga, 10")
                .telefone("(71) 90000-0000")
                .usuario(usuario)
                .build();

        AtualizarMeuPerfilAlunoDto dto = AtualizarMeuPerfilAlunoDto.builder()
                .endereco("Av. Nova Quadra, 250")
                .email("novo@vpv.org.br")
                .telefone("(71) 99999-8888")
                .build();

        when(alunoRepository.buscarPorUsuarioIdDetalhado(42L)).thenReturn(Optional.of(aluno));
        when(usuarioRepository.existsByEmail("novo@vpv.org.br")).thenReturn(false);
        when(alunoRepository.save(any(Aluno.class))).thenAnswer(inv -> inv.getArgument(0));
        when(alunoMapper.toResponseDto(any(Aluno.class))).thenReturn(
                AlunoResponseDto.builder()
                        .id(7L)
                        .nome("Mariana Costa")
                        .endereco("Av. Nova Quadra, 250")
                        .email("novo@vpv.org.br")
                        .telefone("(71) 99999-8888")
                        .build()
        );

        AlunoResponseDto atualizado = alunoService.atualizarMeuPerfil(dto);

        assertThat(atualizado.getEndereco()).isEqualTo("Av. Nova Quadra, 250");
        assertThat(atualizado.getEmail()).isEqualTo("novo@vpv.org.br");
        assertThat(atualizado.getTelefone()).isEqualTo("(71) 99999-8888");
        assertThat(aluno.getNome()).isEqualTo("Mariana Costa");
        assertThat(aluno.getDivisaoTurma()).isEqualTo(DivisaoTurma.INTERMEDIARIOS);
        assertThat(usuario.getEmail()).isEqualTo("novo@vpv.org.br");
        assertThat(usuario.getTelefone()).isEqualTo("(71) 99999-8888");
    }

    @Test
    void deveFalharQuandoCpfJaCadastrado() {
        AlunoRequestDto request = AlunoRequestDto.builder()
                .nome("Aluno Duplicado")
                .cpf("301.402.503-01")
                .build();

        when(alunoRepository.existsByCpf("301.402.503-01")).thenReturn(true);

        assertThatThrownBy(() -> alunoService.cadastrar(request))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessageContaining("CPF informado");

        verify(alunoRepository, never()).save(any());
    }
}
