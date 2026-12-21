package br.com.projetovolei.material.repository.interfaces;

import br.com.projetovolei.material.domain.entity.Material;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MaterialRepository extends JpaRepository<Material, Long> {

    @Query("""
            SELECT m FROM Material m
            JOIN FETCH m.professorResponsavel p
            JOIN FETCH p.usuario
            WHERE m.id = :id
            """)
    Optional<Material> buscarPorIdDetalhado(@Param("id") Long id);

    @Query("""
            SELECT m FROM Material m
            JOIN FETCH m.professorResponsavel p
            JOIN FETCH p.usuario
            ORDER BY m.categoria ASC, m.nome ASC
            """)
    List<Material> buscarTodosDetalhados();
}
