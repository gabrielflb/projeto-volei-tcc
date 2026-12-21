package br.com.projetovolei.campeonato.repository.interfaces;

import br.com.projetovolei.campeonato.domain.entity.Campeonato;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CampeonatoRepository extends JpaRepository<Campeonato, Long> {

    @Query("""
            SELECT DISTINCT c FROM Campeonato c
            JOIN FETCH c.professorResponsavel p
            JOIN FETCH p.usuario
            LEFT JOIN FETCH c.participacoes
            WHERE c.id = :id
            """)
    Optional<Campeonato> buscarPorIdDetalhado(@Param("id") Long id);

    @Query("""
            SELECT DISTINCT c FROM Campeonato c
            JOIN FETCH c.professorResponsavel p
            JOIN FETCH p.usuario
            LEFT JOIN FETCH c.participacoes
            ORDER BY c.dataInicio DESC, c.nome ASC
            """)
    List<Campeonato> buscarTodosDetalhados();
}
