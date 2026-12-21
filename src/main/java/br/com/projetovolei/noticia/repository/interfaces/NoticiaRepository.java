package br.com.projetovolei.noticia.repository.interfaces;

import br.com.projetovolei.noticia.domain.entity.Noticia;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NoticiaRepository extends JpaRepository<Noticia, Long> {

    @Query("""
            SELECT n FROM Noticia n
            JOIN FETCH n.autor p
            JOIN FETCH p.usuario
            WHERE n.id = :id
            """)
    Optional<Noticia> buscarPorIdDetalhada(@Param("id") Long id);

    @Query("""
            SELECT n FROM Noticia n
            JOIN FETCH n.autor p
            JOIN FETCH p.usuario
            WHERE n.publicada = true
            ORDER BY n.destaque DESC, n.publicadaEm DESC
            """)
    List<Noticia> buscarPublicadasDetalhadas();
}
