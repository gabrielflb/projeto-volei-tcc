package br.com.projetovolei.professor;

import br.com.projetovolei.exception.RegraNegocioException;
import br.com.projetovolei.professor.domain.dto.ProfessorRequestDto;
import br.com.projetovolei.professor.domain.dto.ProfessorResponseDto;
import br.com.projetovolei.professor.domain.entity.Professor;
import br.com.projetovolei.professor.mapper.ProfessorMapper;
import br.com.projetovolei.professor.repository.interfaces.ProfessorRepository;
import br.com.projetovolei.professor.service.ProfessorService;
import br.com.projetovolei.usuario.domain.entity.Usuario;
import br.com.projetovolei.usuario.domain.enums.PerfilUsuario;
import br.com.projetovolei.usuario.repository.interfaces.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProfessorServiceTest {

    @Mock
    private ProfessorRepository professorRepository;

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private ProfessorMapper professorMapper;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private ProfessorService professorService;

    @Test
    void deveCadastrarProfessorMasterComSenhaCriptografadaEPerfilProfessor() {
        ProfessorRequestDto request = ProfessorRequestDto.builder()
                .nome("Profa. Ana Paula")
                .email("ana.paula@projetovolei.com")
                .senha("senha123")
                .cpf("111.222.333-44")
                .telefone("(71) 99111-2201")
                .cref("CREF 024680-G/BA")
                .especialidade("Iniciação Feminina")
                .build();

        Professor entidadeMapeada = Professor.builder()
                .cref(request.getCref())
                .especialidade(request.getEspecialidade())
                .build();

        ProfessorResponseDto respostaEsperada = ProfessorResponseDto.builder()
                .id(10L)
                .nome(request.getNome())
                .email(request.getEmail())
                .perfil(PerfilUsuario.PROFESSOR)
                .ativo(true)
                .build();

        when(usuarioRepository.existsByEmail(request.getEmail())).thenReturn(false);
        when(usuarioRepository.existsByCpf(request.getCpf())).thenReturn(false);
        when(professorRepository.existsByCref(request.getCref())).thenReturn(false);
        when(passwordEncoder.encode("senha123")).thenReturn("$2a$hash");
        when(professorMapper.toEntity(request)).thenReturn(entidadeMapeada);
        when(professorRepository.save(any(Professor.class))).thenAnswer(inv -> inv.getArgument(0));
        when(professorMapper.toResponseDto(any(Professor.class))).thenReturn(respostaEsperada);

        ProfessorResponseDto resultado = professorService.cadastrar(request);

        assertThat(resultado.getId()).isEqualTo(10L);
        assertThat(resultado.getPerfil()).isEqualTo(PerfilUsuario.PROFESSOR);

        ArgumentCaptor<Professor> captor = ArgumentCaptor.forClass(Professor.class);
        verify(professorRepository).save(captor.capture());
        Professor salvo = captor.getValue();
        assertThat(salvo.getUsuario().getPerfil()).isEqualTo(PerfilUsuario.PROFESSOR);
        assertThat(salvo.getUsuario().getSenha()).isEqualTo("$2a$hash");
        assertThat(salvo.getUsuario().getAtivo()).isTrue();
    }

    @Test
    void deveImpedirCadastroQuandoEmailJaExiste() {
        ProfessorRequestDto request = ProfessorRequestDto.builder()
                .nome("Prof. Duplicado")
                .email("professor@projetovolei.com")
                .senha("123456")
                .build();

        when(usuarioRepository.existsByEmail(request.getEmail())).thenReturn(true);

        assertThatThrownBy(() -> professorService.cadastrar(request))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessageContaining("Já existe usuário cadastrado com o e-mail");

        verify(professorRepository, never()).save(any());
    }

    @Test
    void deveImpedirInativacaoDoUltimoProfessorMasterAtivo() {
        Professor unicoMaster = Professor.builder()
                .id(1L)
                .usuario(Usuario.builder().id(1L).nome("Master").ativo(true).perfil(PerfilUsuario.PROFESSOR).build())
                .build();

        when(professorRepository.findById(1L)).thenReturn(Optional.of(unicoMaster));
        when(professorRepository.countByUsuarioAtivoTrue()).thenReturn(1L);

        assertThatThrownBy(() -> professorService.alterarStatus(1L, false))
                .isInstanceOf(RegraNegocioException.class)
                .hasMessageContaining("último professor master ativo");

        verify(professorRepository, never()).save(any());
    }
}
