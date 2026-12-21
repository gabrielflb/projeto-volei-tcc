package br.com.projetovolei.campeonato.repository.interfaces;

import br.com.projetovolei.campeonato.domain.entity.ParticipacaoCampeonato;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ParticipacaoCampeonatoRepository extends JpaRepository<ParticipacaoCampeonato, Long> {

    boolean existsByCampeonatoIdAndAlunoId(Long campeonatoId, Long alunoId);

    Optional<ParticipacaoCampeonato> findByCampeonatoIdAndAlunoId(Long campeonatoId, Long alunoId);

    @Query("""
            SELECT pc FROM ParticipacaoCampeonato pc
            JOIN FETCH pc.campeonato c
            JOIN FETCH pc.aluno a
            WHERE c.id = :campeonatoId
            ORDER BY a.nome ASC
            """)
    List<ParticipacaoCampeonato> buscarPorCampeonato(@Param("campeonatoId") Long campeonatoId);

    @Query("""
            SELECT pc FROM ParticipacaoCampeonato pc
            JOIN FETCH pc.campeonato c
            JOIN FETCH pc.aluno a
            WHERE a.id = :alunoId
            ORDER BY c.dataInicio DESC, c.nome ASC
            """)
    List<ParticipacaoCampeonato> buscarPorAluno(@Param("alunoId") Long alunoId);
}
