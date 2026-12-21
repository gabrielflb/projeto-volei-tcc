package br.com.projetovolei.precadastro.repository.interfaces;

import br.com.projetovolei.precadastro.domain.entity.FichaCadastroAluno;
import br.com.projetovolei.precadastro.domain.enums.StatusFichaCadastro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FichaCadastroAlunoRepository extends JpaRepository<FichaCadastroAluno, Long> {

    boolean existsByCpfAndStatus(String cpf, StatusFichaCadastro status);

    @Query("""
            SELECT f FROM FichaCadastroAluno f
            JOIN FETCH f.codigoCadastro
            JOIN FETCH f.professorResponsavel pr
            JOIN FETCH pr.usuario
            LEFT JOIN FETCH f.revisadoPor rp
            LEFT JOIN FETCH rp.usuario
            WHERE f.id = :id
            """)
    Optional<FichaCadastroAluno> buscarPorIdDetalhado(@Param("id") Long id);

    @Query("""
            SELECT f FROM FichaCadastroAluno f
            JOIN FETCH f.codigoCadastro
            JOIN FETCH f.professorResponsavel pr
            JOIN FETCH pr.usuario
            LEFT JOIN FETCH f.revisadoPor rp
            LEFT JOIN FETCH rp.usuario
            ORDER BY f.enviadoEm DESC
            """)
    List<FichaCadastroAluno> buscarTodasDetalhadas();

    @Query("""
            SELECT f FROM FichaCadastroAluno f
            JOIN FETCH f.codigoCadastro
            JOIN FETCH f.professorResponsavel pr
            JOIN FETCH pr.usuario
            LEFT JOIN FETCH f.revisadoPor rp
            LEFT JOIN FETCH rp.usuario
            WHERE f.status = :status
            ORDER BY f.enviadoEm DESC
            """)
    List<FichaCadastroAluno> buscarPorStatusDetalhadas(@Param("status") StatusFichaCadastro status);
}
