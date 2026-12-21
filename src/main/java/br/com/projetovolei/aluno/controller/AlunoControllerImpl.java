package br.com.projetovolei.aluno.controller;

import br.com.projetovolei.aluno.controller.interfaces.AlunoControllerApi;
import br.com.projetovolei.aluno.domain.dto.AlunoRequestDto;
import br.com.projetovolei.aluno.domain.dto.AlunoResponseDto;
import br.com.projetovolei.aluno.domain.dto.AtualizarMeuPerfilAlunoDto;
import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.aluno.service.AlunoService;
import br.com.projetovolei.campeonato.domain.dto.CampeonatoJogadoDto;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class AlunoControllerImpl implements AlunoControllerApi {

    private final AlunoService alunoService;

    @Override
    public ResponseEntity<AlunoResponseDto> buscarMeuPerfil() {
        return ResponseEntity.ok(alunoService.buscarMeuPerfil());
    }

    @Override
    public ResponseEntity<AlunoResponseDto> atualizarMeuPerfil(AtualizarMeuPerfilAlunoDto request) {
        return ResponseEntity.ok(alunoService.atualizarMeuPerfil(request));
    }

    @Override
    public ResponseEntity<AlunoResponseDto> atualizarMinhaFoto(MultipartFile foto) {
        return ResponseEntity.ok(alunoService.atualizarMinhaFoto(foto));
    }

    @Override
    public ResponseEntity<Resource> buscarMinhaFoto() {
        return alunoService.buscarMinhaFoto();
    }

    @Override
    public ResponseEntity<AlunoResponseDto> cadastrar(AlunoRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(alunoService.cadastrar(request));
    }

    @Override
    public ResponseEntity<List<AlunoResponseDto>> listarTodos(DivisaoTurma divisaoTurma,
                                                              GeneroTurma generoTurma,
                                                              Integer idadeMinima,
                                                              Integer idadeMaxima) {
        return ResponseEntity.ok(alunoService.listarTodos(divisaoTurma, generoTurma, idadeMinima, idadeMaxima));
    }

    @Override
    public ResponseEntity<List<AlunoResponseDto>> listarMeusAlunos() {
        return ResponseEntity.ok(alunoService.listarMeusAlunos());
    }

    @Override
    public ResponseEntity<AlunoResponseDto> buscarPorId(Long id) {
        return ResponseEntity.ok(alunoService.buscarPorId(id));
    }

    @Override
    public ResponseEntity<List<CampeonatoJogadoDto>> listarCampeonatosJogados(Long id) {
        return ResponseEntity.ok(alunoService.listarCampeonatosJogados(id));
    }

    @Override
    public ResponseEntity<AlunoResponseDto> atualizar(Long id, AlunoRequestDto request) {
        return ResponseEntity.ok(alunoService.atualizar(id, request));
    }

    @Override
    public ResponseEntity<AlunoResponseDto> alterarStatus(Long id, boolean ativo) {
        return ResponseEntity.ok(alunoService.alterarStatus(id, ativo));
    }

    @Override
    public ResponseEntity<AlunoResponseDto> atualizarFoto(Long id, MultipartFile foto) {
        return ResponseEntity.ok(alunoService.atualizarFoto(id, foto));
    }

    @Override
    public ResponseEntity<Resource> buscarFoto(Long id) {
        return alunoService.buscarFoto(id);
    }

    @Override
    public ResponseEntity<Void> removerFoto(Long id) {
        alunoService.removerFoto(id);
        return ResponseEntity.noContent().build();
    }

    @Override
    public ResponseEntity<Void> remover(Long id) {
        alunoService.remover(id);
        return ResponseEntity.noContent().build();
    }
}
