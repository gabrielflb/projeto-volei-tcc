package br.com.projetovolei.precadastro.repository.interfaces;

import br.com.projetovolei.precadastro.domain.entity.CodigoCadastro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CodigoCadastroRepository extends JpaRepository<CodigoCadastro, Long> {

    boolean existsByCodigoIgnoreCase(String codigo);

    @Query("""
            SELECT c FROM CodigoCadastro c
            JOIN FETCH c.professorEmissor p
            JOIN FETCH p.usuario
            WHERE UPPER(c.codigo) = UPPER(:codigo)
            """)
    Optional<CodigoCadastro> buscarPorCodigoDetalhado(@Param("codigo") String codigo);

    @Query("""
            SELECT c FROM CodigoCadastro c
            JOIN FETCH c.professorEmissor p
            JOIN FETCH p.usuario
            ORDER BY c.criadoEm DESC
            """)
    List<CodigoCadastro> buscarTodosDetalhados();
}
