package br.com.projetovolei.usuario.service;

import br.com.projetovolei.usuario.domain.dto.UsuarioRequestDto;
import br.com.projetovolei.usuario.domain.dto.UsuarioResponseDto;
import br.com.projetovolei.usuario.domain.entity.Usuario;
import br.com.projetovolei.usuario.domain.enums.PerfilUsuario;
import br.com.projetovolei.exception.RegraNegocioException;
import br.com.projetovolei.usuario.mapper.UsuarioMapper;
import br.com.projetovolei.usuario.repository.interfaces.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final UsuarioMapper usuarioMapper;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public UsuarioResponseDto cadastrar(UsuarioRequestDto request) {
        if (usuarioRepository.existsByEmail(request.getEmail())) {
            throw new RegraNegocioException("Já existe usuário cadastrado com o e-mail: " + request.getEmail());
        }
        if (request.getCpf() != null && !request.getCpf().isBlank() && usuarioRepository.existsByCpf(request.getCpf())) {
            throw new RegraNegocioException("Já existe usuário cadastrado com o CPF informado.");
        }

        Usuario novoUsuario = usuarioMapper.toEntity(request);
        novoUsuario.setPerfil(PerfilUsuario.USUARIO);
        novoUsuario.setAtivo(Boolean.TRUE);
        novoUsuario.setSenha(passwordEncoder.encode(request.getSenha()));

        return usuarioMapper.toResponseDto(usuarioRepository.save(novoUsuario));
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponseDto> listarTodos() {
        return usuarioMapper.toResponseDtoList(usuarioRepository.findAll());
    }

    @Transactional(readOnly = true)
    public UsuarioResponseDto buscarPorId(Long id) {
        return usuarioMapper.toResponseDto(obterUsuarioOuFalhar(id));
    }

    @Transactional(readOnly = true)
    public UsuarioResponseDto buscarPorEmail(String email) {
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new RegraNegocioException("Usuário não encontrado para o e-mail: " + email));
        return usuarioMapper.toResponseDto(usuario);
    }

    @Transactional
    public UsuarioResponseDto atualizar(Long id, UsuarioRequestDto request) {
        Usuario existente = obterUsuarioOuFalhar(id);

        if (!existente.getEmail().equalsIgnoreCase(request.getEmail())
                && usuarioRepository.existsByEmail(request.getEmail())) {
            throw new RegraNegocioException("Já existe usuário cadastrado com o e-mail: " + request.getEmail());
        }

        if (request.getCpf() != null && !request.getCpf().isBlank()
                && !request.getCpf().equals(existente.getCpf())
                && usuarioRepository.existsByCpf(request.getCpf())) {
            throw new RegraNegocioException("Já existe usuário cadastrado com o CPF informado.");
        }

        usuarioMapper.updateEntityFromDto(request, existente);

        if (request.getSenha() != null && !request.getSenha().isBlank()) {
            existente.setSenha(passwordEncoder.encode(request.getSenha()));
        }

        return usuarioMapper.toResponseDto(usuarioRepository.save(existente));
    }

    @Transactional
    public void remover(Long id) {
        Usuario existente = obterUsuarioOuFalhar(id);
        usuarioRepository.delete(existente);
    }

    private Usuario obterUsuarioOuFalhar(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new RegraNegocioException("Usuário não encontrado para o id: " + id));
    }
}
