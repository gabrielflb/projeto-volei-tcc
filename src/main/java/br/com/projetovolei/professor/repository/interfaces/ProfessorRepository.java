package br.com.projetovolei.professor.repository.interfaces;

import br.com.projetovolei.professor.domain.entity.Professor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProfessorRepository extends JpaRepository<Professor, Long> {

    Optional<Professor> findByUsuarioId(Long usuarioId);

    Optional<Professor> findByUsuarioEmail(String email);

    boolean existsByCref(String cref);

    long countByUsuarioAtivoTrue();

    List<Professor> findByUsuarioAtivoTrue();
}
