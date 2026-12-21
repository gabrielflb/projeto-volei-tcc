package br.com.projetovolei.aluno.service;

import br.com.projetovolei.professor.service.ProfessorService;
import br.com.projetovolei.aluno.domain.dto.AlunoRequestDto;
import br.com.projetovolei.aluno.domain.dto.AlunoResponseDto;
import br.com.projetovolei.aluno.domain.dto.AtualizarMeuPerfilAlunoDto;
import br.com.projetovolei.aluno.domain.entity.Aluno;
import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.campeonato.domain.dto.CampeonatoJogadoDto;
import br.com.projetovolei.campeonato.service.CampeonatoService;
import br.com.projetovolei.professor.domain.entity.Professor;
import br.com.projetovolei.usuario.domain.entity.Usuario;
import br.com.projetovolei.usuario.domain.enums.PerfilUsuario;
import br.com.projetovolei.usuario.repository.interfaces.UsuarioRepository;
import br.com.projetovolei.exception.RegraNegocioException;
import br.com.projetovolei.aluno.mapper.AlunoMapper;
import br.com.projetovolei.aluno.repository.interfaces.AlunoRepository;
import br.com.projetovolei.aluno.util.FotoArquivoUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.Period;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AlunoService {

    private final AlunoRepository alunoRepository;
    private final AlunoMapper alunoMapper;
    private final ProfessorService professorService;
    private final CampeonatoService campeonatoService;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public AlunoResponseDto cadastrar(AlunoRequestDto request) {
        if (request.getCpf() != null && !request.getCpf().isBlank() && alunoRepository.existsByCpf(request.getCpf())) {
            throw new RegraNegocioException("Já existe aluno cadastrado com o CPF informado.");
        }

        Professor professorResponsavel = professorService.obterProfessorAutenticado();

        Aluno novoAluno = alunoMapper.toEntity(request);
        novoAluno.setProfessorResponsavel(professorResponsavel);

        if (request.getEmail() != null && !request.getEmail().isBlank()
                && !usuarioRepository.existsByEmail(request.getEmail())) {
            String senhaAcesso = (request.getSenha() != null && !request.getSenha().isBlank())
                    ? request.getSenha()
                    : "123456";
            Usuario usuarioAluno = Usuario.builder()
                    .nome(request.getNome())
                    .email(request.getEmail())
                    .senha(passwordEncoder.encode(senhaAcesso))
                    .cpf(request.getCpf())
                    .telefone(request.getTelefone())
                    .perfil(PerfilUsuario.ALUNO)
                    .ativo(Boolean.TRUE)
                    .build();
            novoAluno.setUsuario(usuarioAluno);
        }

        Aluno alunoSalvo = alunoRepository.save(novoAluno);
        return alunoMapper.toResponseDto(alunoSalvo);
    }

    @Transactional(readOnly = true)
    public List<AlunoResponseDto> listarTodos(DivisaoTurma divisaoTurma,
                                              GeneroTurma generoTurma,
                                              Integer idadeMinima,
                                              Integer idadeMaxima) {
        if (idadeMinima != null && idadeMaxima != null && idadeMinima > idadeMaxima) {
            throw new RegraNegocioException("A idade mínima do filtro não pode ser maior que a idade máxima.");
        }

        LocalDate hoje = LocalDate.now();
        List<Aluno> alunos = alunoRepository.buscarTodosDetalhados().stream()
                .filter(a -> divisaoTurma == null || a.getDivisaoTurma() == divisaoTurma)
                .filter(a -> generoTurma == null || a.getGeneroTurma() == generoTurma)
                .filter(a -> {
                    if (idadeMinima == null && idadeMaxima == null) {
                        return true;
                    }
                    if (a.getDataNascimento() == null) {
                        return false;
                    }
                    int idade = Period.between(a.getDataNascimento(), hoje).getYears();
                    boolean okMin = idadeMinima == null || idade >= idadeMinima;
                    boolean okMax = idadeMaxima == null || idade <= idadeMaxima;
                    return okMin && okMax;
                })
                .toList();

        return alunoMapper.toResponseDtoList(alunos);
    }

    @Transactional(readOnly = true)
    public List<AlunoResponseDto> listarMeusAlunos() {
        Professor professorAutenticado = professorService.obterProfessorAutenticado();
        return alunoMapper.toResponseDtoList(alunoRepository.findByProfessorResponsavelId(professorAutenticado.getId()));
    }

    @Transactional(readOnly = true)
    public List<AlunoResponseDto> listarPorProfessor(Long professorId) {
        professorService.obterProfessorOuFalhar(professorId);
        return alunoMapper.toResponseDtoList(alunoRepository.findByProfessorResponsavelId(professorId));
    }

    @Transactional(readOnly = true)
    public AlunoResponseDto buscarPorId(Long id) {
        Aluno aluno = alunoRepository.buscarPorIdDetalhado(id)
                .orElseThrow(() -> new RegraNegocioException("Aluno não encontrado para o id: " + id));
        return alunoMapper.toResponseDto(aluno);
    }

    @Transactional(readOnly = true)
    public List<CampeonatoJogadoDto> listarCampeonatosJogados(Long id) {
        return campeonatoService.listarCampeonatosJogadosPorAluno(id);
    }

    @Transactional
    public AlunoResponseDto atualizar(Long id, AlunoRequestDto request) {
        Aluno alunoExistente = obterAlunoOuFalhar(id);

        if (request.getCpf() != null && !request.getCpf().isBlank()
                && !request.getCpf().equals(alunoExistente.getCpf())
                && alunoRepository.existsByCpf(request.getCpf())) {
            throw new RegraNegocioException("Já existe aluno cadastrado com o CPF informado.");
        }

        alunoMapper.updateEntityFromDto(request, alunoExistente);
        return alunoMapper.toResponseDto(alunoRepository.save(alunoExistente));
    }

    @Transactional
    public AlunoResponseDto alterarStatus(Long id, boolean ativo) {
        Aluno alunoExistente = obterAlunoOuFalhar(id);
        alunoExistente.setAtivo(ativo);
        return alunoMapper.toResponseDto(alunoRepository.save(alunoExistente));
    }

    @Transactional
    public AlunoResponseDto atualizarFoto(Long id, MultipartFile foto) {
        Aluno alunoExistente = obterAlunoOuFalhar(id);
        FotoArquivoUtil.FotoProcessada fotoProcessada = FotoArquivoUtil.lerEValidar(foto);

        alunoExistente.setFoto(fotoProcessada.dados());
        alunoExistente.setFotoContentType(fotoProcessada.contentType());
        alunoExistente.setFotoNomeArquivo(fotoProcessada.nomeArquivo());

        return alunoMapper.toResponseDto(alunoRepository.save(alunoExistente));
    }

    @Transactional(readOnly = true)
    public ResponseEntity<Resource> buscarFoto(Long id) {
        Aluno alunoExistente = obterAlunoOuFalhar(id);
        return FotoArquivoUtil.montarRespostaStream(
                alunoExistente.getFoto(),
                alunoExistente.getFotoContentType(),
                alunoExistente.getFotoNomeArquivo()
        );
    }

    @Transactional
    public void removerFoto(Long id) {
        Aluno alunoExistente = obterAlunoOuFalhar(id);
        alunoExistente.setFoto(null);
        alunoExistente.setFotoContentType(null);
        alunoExistente.setFotoNomeArquivo(null);
        alunoRepository.save(alunoExistente);
    }

    @Transactional
    public void remover(Long id) {
        Aluno alunoExistente = obterAlunoOuFalhar(id);
        alunoRepository.delete(alunoExistente);
    }

    @Transactional(readOnly = true)
    public AlunoResponseDto buscarMeuPerfil() {
        return alunoMapper.toResponseDto(obterAlunoAutenticado());
    }

    @Transactional
    public AlunoResponseDto atualizarMeuPerfil(AtualizarMeuPerfilAlunoDto request) {
        Aluno aluno = obterAlunoAutenticado();

        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            String novoEmail = request.getEmail().trim();
            String emailAtual = aluno.getUsuario() != null ? aluno.getUsuario().getEmail() : aluno.getEmail();

            if ((emailAtual == null || !emailAtual.equalsIgnoreCase(novoEmail))
                    && usuarioRepository.existsByEmail(novoEmail)) {
                throw new RegraNegocioException("Já existe outra conta cadastrada com o e-mail informado.");
            }
            aluno.setEmail(novoEmail);
            if (aluno.getUsuario() != null) {
                aluno.getUsuario().setEmail(novoEmail);
            }
        }

        aluno.setEndereco(request.getEndereco() != null && !request.getEndereco().isBlank()
                ? request.getEndereco().trim()
                : null);

        String novoTelefone = request.getTelefone() != null && !request.getTelefone().isBlank()
                ? request.getTelefone().trim()
                : null;
        aluno.setTelefone(novoTelefone);
        if (aluno.getUsuario() != null) {
            aluno.getUsuario().setTelefone(novoTelefone);
        }

        return alunoMapper.toResponseDto(alunoRepository.save(aluno));
    }

    @Transactional
    public AlunoResponseDto atualizarMinhaFoto(MultipartFile foto) {
        Aluno aluno = obterAlunoAutenticado();
        FotoArquivoUtil.FotoProcessada fotoProcessada = FotoArquivoUtil.lerEValidar(foto);

        aluno.setFoto(fotoProcessada.dados());
        aluno.setFotoContentType(fotoProcessada.contentType());
        aluno.setFotoNomeArquivo(fotoProcessada.nomeArquivo());

        return alunoMapper.toResponseDto(alunoRepository.save(aluno));
    }

    @Transactional(readOnly = true)
    public ResponseEntity<Resource> buscarMinhaFoto() {
        Aluno aluno = obterAlunoAutenticado();
        return FotoArquivoUtil.montarRespostaStream(
                aluno.getFoto(),
                aluno.getFotoContentType(),
                aluno.getFotoNomeArquivo()
        );
    }

    private Aluno obterAlunoAutenticado() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || authentication.getName() == null) {
            throw new RegraNegocioException("Aluno autenticado não identificado.");
        }

        Long usuarioId;
        try {
            usuarioId = Long.valueOf(authentication.getName());
        } catch (NumberFormatException ex) {
            throw new RegraNegocioException("Identificador do usuário no token é inválido.");
        }

        return alunoRepository.buscarPorUsuarioIdDetalhado(usuarioId)
                .orElseThrow(() -> new RegraNegocioException("Perfil de aluno não encontrado para o usuário autenticado."));
    }

    private Aluno obterAlunoOuFalhar(Long id) {
        return alunoRepository.findById(id)
                .orElseThrow(() -> new RegraNegocioException("Aluno não encontrado para o id: " + id));
    }
}
