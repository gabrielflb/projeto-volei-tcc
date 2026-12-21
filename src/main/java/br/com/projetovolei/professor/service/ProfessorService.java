package br.com.projetovolei.professor.service;

import br.com.projetovolei.professor.domain.dto.ProfessorRequestDto;
import br.com.projetovolei.professor.domain.dto.ProfessorResponseDto;
import br.com.projetovolei.professor.domain.entity.Professor;
import br.com.projetovolei.usuario.domain.entity.Usuario;
import br.com.projetovolei.usuario.domain.enums.PerfilUsuario;
import br.com.projetovolei.exception.RegraNegocioException;
import br.com.projetovolei.professor.mapper.ProfessorMapper;
import br.com.projetovolei.professor.repository.interfaces.ProfessorRepository;
import br.com.projetovolei.usuario.repository.interfaces.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProfessorService {

    private final ProfessorRepository professorRepository;
    private final UsuarioRepository usuarioRepository;
    private final ProfessorMapper professorMapper;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public ProfessorResponseDto cadastrar(ProfessorRequestDto request) {
        if (usuarioRepository.existsByEmail(request.getEmail())) {
            throw new RegraNegocioException("Já existe usuário cadastrado com o e-mail: " + request.getEmail());
        }
        if (request.getCpf() != null && !request.getCpf().isBlank() && usuarioRepository.existsByCpf(request.getCpf())) {
            throw new RegraNegocioException("Já existe usuário cadastrado com o CPF informado.");
        }
        if (request.getCref() != null && !request.getCref().isBlank() && professorRepository.existsByCref(request.getCref())) {
            throw new RegraNegocioException("Já existe professor cadastrado com o CREF informado.");
        }

        Usuario usuario = Usuario.builder()
                .nome(request.getNome())
                .email(request.getEmail())
                .senha(passwordEncoder.encode(request.getSenha()))
                .cpf(request.getCpf())
                .telefone(request.getTelefone())
                .perfil(PerfilUsuario.PROFESSOR)
                .ativo(Boolean.TRUE)
                .build();

        Professor professor = professorMapper.toEntity(request);
        professor.setUsuario(usuario);

        return professorMapper.toResponseDto(professorRepository.save(professor));
    }

    @Transactional(readOnly = true)
    public List<ProfessorResponseDto> listarTodos() {
        return professorMapper.toResponseDtoList(professorRepository.findAll());
    }

    @Transactional(readOnly = true)
    public ProfessorResponseDto buscarPorId(Long id) {
        return professorMapper.toResponseDto(obterProfessorOuFalhar(id));
    }

    @Transactional(readOnly = true)
    public ProfessorResponseDto buscarPerfilAutenticado() {
        return professorMapper.toResponseDto(obterProfessorAutenticado());
    }

    @Transactional
    public ProfessorResponseDto atualizar(Long id, ProfessorRequestDto request) {
        Professor existente = obterProfessorOuFalhar(id);
        Usuario usuario = existente.getUsuario();

        if (!usuario.getEmail().equalsIgnoreCase(request.getEmail())
                && usuarioRepository.existsByEmail(request.getEmail())) {
            throw new RegraNegocioException("Já existe usuário cadastrado com o e-mail: " + request.getEmail());
        }

        if (request.getCpf() != null && !request.getCpf().isBlank()
                && !request.getCpf().equals(usuario.getCpf())
                && usuarioRepository.existsByCpf(request.getCpf())) {
            throw new RegraNegocioException("Já existe usuário cadastrado com o CPF informado.");
        }

        if (request.getCref() != null && !request.getCref().isBlank()
                && !request.getCref().equals(existente.getCref())
                && professorRepository.existsByCref(request.getCref())) {
            throw new RegraNegocioException("Já existe professor cadastrado com o CREF informado.");
        }

        usuario.setNome(request.getNome());
        usuario.setEmail(request.getEmail());
        usuario.setCpf(request.getCpf());
        usuario.setTelefone(request.getTelefone());
        usuario.setPerfil(PerfilUsuario.PROFESSOR);

        if (request.getSenha() != null && !request.getSenha().isBlank()) {
            usuario.setSenha(passwordEncoder.encode(request.getSenha()));
        }

        professorMapper.updateEntityFromDto(request, existente);

        return professorMapper.toResponseDto(professorRepository.save(existente));
    }

    @Transactional
    public ProfessorResponseDto alterarStatus(Long id, boolean ativo) {
        Professor existente = obterProfessorOuFalhar(id);
        if (!ativo && Boolean.TRUE.equals(existente.getUsuario().getAtivo())
                && professorRepository.countByUsuarioAtivoTrue() <= 1) {
            throw new RegraNegocioException("Não é possível inativar o último professor master ativo do sistema.");
        }

        existente.getUsuario().setAtivo(ativo);
        return professorMapper.toResponseDto(professorRepository.save(existente));
    }

    @Transactional
    public void remover(Long id) {
        Professor existente = obterProfessorOuFalhar(id);
        if (Boolean.TRUE.equals(existente.getUsuario().getAtivo())
                && professorRepository.countByUsuarioAtivoTrue() <= 1) {
            throw new RegraNegocioException("Não é possível remover o último professor master ativo do sistema.");
        }

        professorRepository.delete(existente);
    }

    @Transactional(readOnly = true)
    public Professor obterProfessorAutenticado() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || authentication.getName() == null) {
            throw new RegraNegocioException("Professor autenticado não identificado.");
        }

        Long usuarioId;
        try {
            usuarioId = Long.valueOf(authentication.getName());
        } catch (NumberFormatException ex) {
            throw new RegraNegocioException("Identificador do usuário no token é inválido.");
        }

        return professorRepository.findByUsuarioId(usuarioId)
                .orElseThrow(() -> new RegraNegocioException("Cadastro de professor não encontrado para o usuário autenticado."));
    }

    @Transactional(readOnly = true)
    public Professor obterProfessorOuFalhar(Long id) {
        return professorRepository.findById(id)
                .orElseThrow(() -> new RegraNegocioException("Professor não encontrado para o id: " + id));
    }
}
