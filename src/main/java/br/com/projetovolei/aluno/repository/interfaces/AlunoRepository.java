package br.com.projetovolei.aluno.repository.interfaces;

import br.com.projetovolei.aluno.domain.entity.Aluno;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AlunoRepository extends JpaRepository<Aluno, Long> {

    Optional<Aluno> findByCpf(String cpf);

    boolean existsByCpf(String cpf);

    List<Aluno> findByAtivoTrue();

    long countByAtivoTrue();

    List<Aluno> findByProfessorResponsavelId(Long professorId);

    @Query("""
            SELECT DISTINCT a FROM Aluno a
            LEFT JOIN FETCH a.professorResponsavel p
            LEFT JOIN FETCH p.usuario
            LEFT JOIN FETCH a.participacoesCampeonatos pc
            LEFT JOIN FETCH pc.campeonato
            WHERE a.id = :id
            """)
    Optional<Aluno> buscarPorIdDetalhado(@Param("id") Long id);

    @Query("""
            SELECT DISTINCT a FROM Aluno a
            LEFT JOIN FETCH a.professorResponsavel p
            LEFT JOIN FETCH p.usuario
            LEFT JOIN FETCH a.participacoesCampeonatos pc
            LEFT JOIN FETCH pc.campeonato
            LEFT JOIN FETCH a.usuario
            WHERE a.usuario.id = :usuarioId
            """)
    Optional<Aluno> buscarPorUsuarioIdDetalhado(@Param("usuarioId") Long usuarioId);

    @Query("""
            SELECT DISTINCT a FROM Aluno a
            LEFT JOIN FETCH a.professorResponsavel p
            LEFT JOIN FETCH p.usuario
            LEFT JOIN FETCH a.participacoesCampeonatos pc
            LEFT JOIN FETCH pc.campeonato
            ORDER BY a.nome ASC
            """)
    List<Aluno> buscarTodosDetalhados();
}
