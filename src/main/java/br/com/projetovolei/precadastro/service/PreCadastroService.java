package br.com.projetovolei.precadastro.service;

import br.com.projetovolei.aluno.domain.dto.AlunoResponseDto;
import br.com.projetovolei.aluno.domain.entity.Aluno;
import br.com.projetovolei.aluno.mapper.AlunoMapper;
import br.com.projetovolei.aluno.repository.interfaces.AlunoRepository;
import br.com.projetovolei.aluno.util.FotoArquivoUtil;
import br.com.projetovolei.exception.RegraNegocioException;
import br.com.projetovolei.precadastro.domain.dto.*;
import br.com.projetovolei.precadastro.domain.entity.CodigoCadastro;
import br.com.projetovolei.precadastro.domain.entity.FichaCadastroAluno;
import br.com.projetovolei.precadastro.domain.enums.StatusFichaCadastro;
import br.com.projetovolei.precadastro.mapper.CodigoCadastroMapper;
import br.com.projetovolei.precadastro.mapper.FichaCadastroMapper;
import br.com.projetovolei.precadastro.repository.interfaces.CodigoCadastroRepository;
import br.com.projetovolei.precadastro.repository.interfaces.FichaCadastroAlunoRepository;
import br.com.projetovolei.professor.domain.entity.Professor;
import br.com.projetovolei.professor.service.ProfessorService;
import br.com.projetovolei.usuario.domain.entity.Usuario;
import br.com.projetovolei.usuario.domain.enums.PerfilUsuario;
import br.com.projetovolei.usuario.repository.interfaces.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class PreCadastroService {

    private static final String ALFABETO_CODIGO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final CodigoCadastroRepository codigoCadastroRepository;
    private final FichaCadastroAlunoRepository fichaCadastroAlunoRepository;
    private final AlunoRepository alunoRepository;
    private final ProfessorService professorService;
    private final CodigoCadastroMapper codigoCadastroMapper;
    private final FichaCadastroMapper fichaCadastroMapper;
    private final AlunoMapper alunoMapper;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public CodigoCadastroResponseDto gerarCodigo(GerarCodigoCadastroRequestDto request) {
        Professor professor = professorService.obterProfessorAutenticado();
        LocalDateTime agora = LocalDateTime.now();

        String codigoGerado = gerarCodigoUnico();
        String categoriaSugerida = (request != null && request.getCategoriaSugerida() != null
                && !request.getCategoriaSugerida().isBlank())
                ? request.getCategoriaSugerida().trim()
                : null;
        String observacao = (request != null && request.getObservacao() != null
                && !request.getObservacao().isBlank())
                ? request.getObservacao().trim()
                : null;

        CodigoCadastro codigoCadastro = CodigoCadastro.builder()
                .codigo(codigoGerado)
                .professorEmissor(professor)
                .categoriaSugerida(categoriaSugerida)
                .observacao(observacao)
                .criadoEm(agora)
                .expiraEm(agora.plusDays(CodigoCadastro.DIAS_EXPIRACAO_PADRAO))
                .usado(Boolean.FALSE)
                .revogado(Boolean.FALSE)
                .build();

        return codigoCadastroMapper.toResponseDto(codigoCadastroRepository.save(codigoCadastro));
    }

    @Transactional(readOnly = true)
    public List<CodigoCadastroResponseDto> listarCodigos() {
        return codigoCadastroMapper.toResponseDtoList(codigoCadastroRepository.buscarTodosDetalhados());
    }

    @Transactional
    public CodigoCadastroResponseDto revogarCodigo(Long codigoId) {
        CodigoCadastro codigo = codigoCadastroRepository.findById(codigoId)
                .orElseThrow(() -> new RegraNegocioException("Código de cadastro não encontrado para o id: " + codigoId));

        if (Boolean.TRUE.equals(codigo.getUsado())) {
            throw new RegraNegocioException("Não é possível revogar um código que já foi utilizado.");
        }

        codigo.setRevogado(Boolean.TRUE);
        return codigoCadastroMapper.toResponseDto(codigoCadastroRepository.save(codigo));
    }

    @Transactional(readOnly = true)
    public ValidacaoCodigoResponseDto validarCodigo(String codigoInformado) {
        String codigoNormalizado = normalizarCodigo(codigoInformado);

        return codigoCadastroRepository.buscarPorCodigoDetalhado(codigoNormalizado)
                .map(codigo -> {
                    if (Boolean.TRUE.equals(codigo.getRevogado())) {
                        return new ValidacaoCodigoResponseDto(
                                codigo.getCodigo(), false, "Este código foi revogado pelo professor.",
                                codigo.getExpiraEm(), codigo.getCategoriaSugerida(),
                                codigo.getProfessorEmissor().getUsuario().getNome());
                    }
                    if (Boolean.TRUE.equals(codigo.getUsado())) {
                        return new ValidacaoCodigoResponseDto(
                                codigo.getCodigo(), false, "Este código já foi utilizado para envio de ficha.",
                                codigo.getExpiraEm(), codigo.getCategoriaSugerida(),
                                codigo.getProfessorEmissor().getUsuario().getNome());
                    }
                    if (codigo.isExpirado()) {
                        return new ValidacaoCodigoResponseDto(
                                codigo.getCodigo(), false, "Este código expirou após o prazo de 2 dias. Solicite um novo código ao professor.",
                                codigo.getExpiraEm(), codigo.getCategoriaSugerida(),
                                codigo.getProfessorEmissor().getUsuario().getNome());
                    }
                    return new ValidacaoCodigoResponseDto(
                            codigo.getCodigo(), true, "Código válido para preenchimento da ficha.",
                            codigo.getExpiraEm(), codigo.getCategoriaSugerida(),
                            codigo.getProfessorEmissor().getUsuario().getNome());
                })
                .orElseGet(() -> new ValidacaoCodigoResponseDto(
                        codigoNormalizado, false, "Código de cadastro não encontrado.", null, null, null));
    }

    @Transactional
    public FichaCadastroResponseDto enviarFicha(String codigoInformado,
                                                FichaCadastroRequestDto request,
                                                MultipartFile foto) {
        String codigoNormalizado = normalizarCodigo(codigoInformado);
        CodigoCadastro codigo = codigoCadastroRepository.buscarPorCodigoDetalhado(codigoNormalizado)
                .orElseThrow(() -> new RegraNegocioException("Código de cadastro inválido."));

        validarDisponibilidadeCodigo(codigo);

        if (request.getCpf() != null && !request.getCpf().isBlank()) {
            if (alunoRepository.existsByCpf(request.getCpf())) {
                throw new RegraNegocioException("Já existe um aluno cadastrado com o CPF informado.");
            }
            if (fichaCadastroAlunoRepository.existsByCpfAndStatus(request.getCpf(), StatusFichaCadastro.PENDENTE)) {
                throw new RegraNegocioException("Já existe uma ficha pendente de aprovação para o CPF informado.");
            }
        }

        String categoriaFinal = (request.getCategoria() != null && !request.getCategoria().isBlank())
                ? request.getCategoria().trim()
                : codigo.getCategoriaSugerida();

        byte[] fotoBytes = null;
        String fotoContentType = null;
        String fotoNomeArquivo = null;

        if (foto != null && !foto.isEmpty()) {
            FotoArquivoUtil.FotoProcessada fotoProcessada = FotoArquivoUtil.lerEValidar(foto);
            fotoBytes = fotoProcessada.dados();
            fotoContentType = fotoProcessada.contentType();
            fotoNomeArquivo = fotoProcessada.nomeArquivo();
        }

        codigo.setUsado(Boolean.TRUE);
        codigo.setUtilizadoEm(LocalDateTime.now());
        codigoCadastroRepository.save(codigo);

        String senhaHash = (request.getSenha() != null && !request.getSenha().isBlank())
                ? passwordEncoder.encode(request.getSenha())
                : null;

        FichaCadastroAluno ficha = FichaCadastroAluno.builder()
                .codigoCadastro(codigo)
                .professorResponsavel(codigo.getProfessorEmissor())
                .nome(request.getNome())
                .dataNascimento(request.getDataNascimento())
                .cpf(request.getCpf())
                .telefone(request.getTelefone())
                .email(request.getEmail())
                .endereco(request.getEndereco())
                .senhaHash(senhaHash)
                .responsavel(request.getResponsavel())
                .categoria(categoriaFinal)
                .divisaoTurma(request.getDivisaoTurma())
                .generoTurma(request.getGeneroTurma())
                .foto(fotoBytes)
                .fotoContentType(fotoContentType)
                .fotoNomeArquivo(fotoNomeArquivo)
                .status(StatusFichaCadastro.PENDENTE)
                .build();

        return fichaCadastroMapper.toResponseDto(fichaCadastroAlunoRepository.save(ficha));
    }

    @Transactional(readOnly = true)
    public List<FichaCadastroResponseDto> listarFichas(StatusFichaCadastro status) {
        List<FichaCadastroAluno> fichas = (status != null)
                ? fichaCadastroAlunoRepository.buscarPorStatusDetalhadas(status)
                : fichaCadastroAlunoRepository.buscarTodasDetalhadas();

        return fichaCadastroMapper.toResponseDtoList(fichas);
    }

    @Transactional(readOnly = true)
    public FichaCadastroResponseDto buscarFichaPorId(Long id) {
        return fichaCadastroMapper.toResponseDto(obterFichaOuFalhar(id));
    }

    @Transactional(readOnly = true)
    public ResponseEntity<Resource> buscarFotoFicha(Long id) {
        FichaCadastroAluno ficha = obterFichaOuFalhar(id);
        return FotoArquivoUtil.montarRespostaStream(
                ficha.getFoto(),
                ficha.getFotoContentType(),
                ficha.getFotoNomeArquivo()
        );
    }

    @Transactional
    public AlunoResponseDto aprovarFicha(Long id) {
        FichaCadastroAluno ficha = obterFichaOuFalhar(id);
        validarFichaPendente(ficha);

        if (ficha.getCpf() != null && !ficha.getCpf().isBlank() && alunoRepository.existsByCpf(ficha.getCpf())) {
            throw new RegraNegocioException("Já existe um aluno cadastrado com o CPF desta ficha.");
        }

        Professor professorRevisor = professorService.obterProfessorAutenticado();

        Usuario usuarioAluno = null;
        if (ficha.getEmail() != null && !ficha.getEmail().isBlank()
                && !usuarioRepository.existsByEmail(ficha.getEmail())) {
            String senhaFinal = (ficha.getSenhaHash() != null && !ficha.getSenhaHash().isBlank())
                    ? ficha.getSenhaHash()
                    : passwordEncoder.encode("123456");

            usuarioAluno = Usuario.builder()
                    .nome(ficha.getNome())
                    .email(ficha.getEmail())
                    .senha(senhaFinal)
                    .cpf(ficha.getCpf())
                    .telefone(ficha.getTelefone())
                    .perfil(PerfilUsuario.ALUNO)
                    .ativo(Boolean.TRUE)
                    .build();
        }

        Aluno novoAluno = Aluno.builder()
                .nome(ficha.getNome())
                .dataNascimento(ficha.getDataNascimento())
                .cpf(ficha.getCpf())
                .telefone(ficha.getTelefone())
                .email(ficha.getEmail())
                .endereco(ficha.getEndereco())
                .responsavel(ficha.getResponsavel())
                .categoria(ficha.getCategoria())
                .divisaoTurma(ficha.getDivisaoTurma())
                .generoTurma(ficha.getGeneroTurma())
                .professorResponsavel(ficha.getProfessorResponsavel())
                .usuario(usuarioAluno)
                .foto(ficha.getFoto())
                .fotoContentType(ficha.getFotoContentType())
                .fotoNomeArquivo(ficha.getFotoNomeArquivo())
                .ativo(Boolean.TRUE)
                .build();

        Aluno alunoSalvo = alunoRepository.save(novoAluno);

        ficha.setStatus(StatusFichaCadastro.APROVADA);
        ficha.setRevisadoPor(professorRevisor);
        ficha.setRevisadoEm(LocalDateTime.now());
        ficha.setAlunoGeradoId(alunoSalvo.getId());
        fichaCadastroAlunoRepository.save(ficha);

        return alunoMapper.toResponseDto(alunoSalvo);
    }

    @Transactional
    public FichaCadastroResponseDto rejeitarFicha(Long id, RejeitarFichaRequestDto request) {
        FichaCadastroAluno ficha = obterFichaOuFalhar(id);
        validarFichaPendente(ficha);

        Professor professorRevisor = professorService.obterProfessorAutenticado();

        ficha.setStatus(StatusFichaCadastro.REJEITADA);
        ficha.setMotivoRejeicao(request.getMotivoRejeicao());
        ficha.setRevisadoPor(professorRevisor);
        ficha.setRevisadoEm(LocalDateTime.now());

        return fichaCadastroMapper.toResponseDto(fichaCadastroAlunoRepository.save(ficha));
    }

    private FichaCadastroAluno obterFichaOuFalhar(Long id) {
        return fichaCadastroAlunoRepository.buscarPorIdDetalhado(id)
                .orElseThrow(() -> new RegraNegocioException("Ficha de pré-cadastro não encontrada para o id: " + id));
    }

    private void validarFichaPendente(FichaCadastroAluno ficha) {
        if (ficha.getStatus() != StatusFichaCadastro.PENDENTE) {
            throw new RegraNegocioException("Esta ficha já foi revisada com status: " + ficha.getStatus());
        }
    }

    private void validarDisponibilidadeCodigo(CodigoCadastro codigo) {
        if (Boolean.TRUE.equals(codigo.getRevogado())) {
            throw new RegraNegocioException("Este código foi revogado pelo professor.");
        }
        if (Boolean.TRUE.equals(codigo.getUsado())) {
            throw new RegraNegocioException("Este código já foi utilizado.");
        }
        if (codigo.isExpirado()) {
            throw new RegraNegocioException("Este código expirou após o prazo de 2 dias. Solicite um novo código ao professor.");
        }
    }

    private String normalizarCodigo(String codigo) {
        if (codigo == null || codigo.isBlank()) {
            throw new RegraNegocioException("Informe o código de cadastro.");
        }
        return codigo.trim().toUpperCase(Locale.ROOT);
    }

    private String gerarCodigoUnico() {
        for (int tentativa = 0; tentativa < 20; tentativa++) {
            StringBuilder sb = new StringBuilder(9);
            for (int i = 0; i < 8; i++) {
                if (i == 4) {
                    sb.append('-');
                }
                sb.append(ALFABETO_CODIGO.charAt(SECURE_RANDOM.nextInt(ALFABETO_CODIGO.length())));
            }
            String candidato = sb.toString();
            if (!codigoCadastroRepository.existsByCodigoIgnoreCase(candidato)) {
                return candidato;
            }
        }
        throw new RegraNegocioException("Não foi possível gerar um código de cadastro único. Tente novamente.");
    }
}
