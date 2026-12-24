package br.com.projetovolei.frequencia.repository.interfaces;

import br.com.projetovolei.frequencia.domain.entity.AulaChamada;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AulaChamadaRepository extends JpaRepository<AulaChamada, Long> {

    @Query("""
            SELECT DISTINCT a FROM AulaChamada a
            JOIN FETCH a.professorResponsavel p
            JOIN FETCH p.usuario
            LEFT JOIN FETCH a.convidados
            ORDER BY a.dataAula DESC, a.dataCriacao DESC
            """)
    List<AulaChamada> buscarTodasDetalhadas();
}
