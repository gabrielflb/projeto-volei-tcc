package br.com.projetovolei.frequencia.repository.interfaces;

import br.com.projetovolei.frequencia.domain.entity.Frequencia;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface FrequenciaRepository extends JpaRepository<Frequencia, Long> {

    Optional<Frequencia> findByAlunoIdAndDataTreino(Long alunoId, LocalDate dataTreino);

    @Query("""
            SELECT f FROM Frequencia f
            JOIN FETCH f.aluno a
            JOIN FETCH f.professorResponsavel p
            JOIN FETCH p.usuario
            WHERE f.id = :id
            """)
    Optional<Frequencia> buscarPorIdDetalhado(@Param("id") Long id);

    @Query("""
            SELECT f FROM Frequencia f
            JOIN FETCH f.aluno a
            JOIN FETCH f.professorResponsavel p
            JOIN FETCH p.usuario
            WHERE f.dataTreino BETWEEN :dataInicio AND :dataFim
            ORDER BY f.dataTreino ASC, a.nome ASC
            """)
    List<Frequencia> buscarNoPeriodo(@Param("dataInicio") LocalDate dataInicio,
                                     @Param("dataFim") LocalDate dataFim);

    @Query("""
            SELECT f FROM Frequencia f
            JOIN FETCH f.aluno a
            JOIN FETCH f.professorResponsavel p
            JOIN FETCH p.usuario
            WHERE a.id = :alunoId
              AND f.dataTreino BETWEEN :dataInicio AND :dataFim
            ORDER BY f.dataTreino DESC
            """)
    List<Frequencia> buscarPorAlunoNoPeriodo(@Param("alunoId") Long alunoId,
                                             @Param("dataInicio") LocalDate dataInicio,
                                             @Param("dataFim") LocalDate dataFim);
    @Query("""
            SELECT f FROM Frequencia f
            JOIN FETCH f.aluno a
            JOIN FETCH f.professorResponsavel p
            JOIN FETCH p.usuario
            WHERE f.aula.id IN :aulaIds
            ORDER BY a.nome ASC
            """)
    List<Frequencia> buscarPorAulaIds(@Param("aulaIds") List<Long> aulaIds);
}
