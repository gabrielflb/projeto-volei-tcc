package br.com.projetovolei.config;

import br.com.projetovolei.professor.domain.entity.Professor;
import br.com.projetovolei.usuario.domain.entity.Usuario;
import br.com.projetovolei.usuario.domain.enums.PerfilUsuario;
import br.com.projetovolei.professor.repository.interfaces.ProfessorRepository;
import br.com.projetovolei.usuario.repository.interfaces.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Component
@Order(1)
@RequiredArgsConstructor
public class ProfessorMasterInitializer implements CommandLineRunner {

    private final ProfessorRepository professorRepository;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.professor.master.enabled:true}")
    private boolean enabled;

    @Value("${app.professor.master.nome:Professor Master}")
    private String nome;

    @Value("${app.professor.master.email:professor@projetovolei.com}")
    private String email;

    @Value("${app.professor.master.senha:123456}")
    private String senha;

    @Value("${app.professor.master.telefone:}")
    private String telefone;

    @Value("${app.professor.master.cref:}")
    private String cref;

    @Value("${app.professor.master.especialidade:Coordenação de Vôlei}")
    private String especialidade;

    @Override
    @Transactional
    public void run(String... args) {
        if (!enabled) {
            return;
        }

        if (professorRepository.count() > 0 || usuarioRepository.existsByEmail(email)) {
            return;
        }

        Usuario usuarioMaster = Usuario.builder()
                .nome(nome)
                .email(email)
                .senha(passwordEncoder.encode(senha))
                .telefone(telefone.isBlank() ? null : telefone)
                .perfil(PerfilUsuario.PROFESSOR)
                .ativo(Boolean.TRUE)
                .build();

        Professor professorMaster = Professor.builder()
                .usuario(usuarioMaster)
                .cref(cref.isBlank() ? null : cref)
                .especialidade(especialidade)
                .build();

        professorRepository.save(professorMaster);
        log.info("Professor master inicial criado com sucesso para o e-mail: {}", email);
    }
}
