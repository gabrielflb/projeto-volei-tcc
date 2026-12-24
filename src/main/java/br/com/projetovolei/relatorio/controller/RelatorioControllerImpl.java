package br.com.projetovolei.relatorio.controller;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.material.domain.enums.CategoriaMaterial;
import br.com.projetovolei.material.domain.enums.EstadoConservacaoMaterial;
import br.com.projetovolei.relatorio.controller.interfaces.RelatorioControllerApi;
import br.com.projetovolei.relatorio.domain.dto.*;
import br.com.projetovolei.relatorio.service.RelatorioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequiredArgsConstructor
public class RelatorioControllerImpl implements RelatorioControllerApi {

    private final RelatorioService relatorioService;

    @Override
    public ResponseEntity<RelatorioPresencaDto> gerarRelatorioPresenca(LocalDate dataInicio,
                                                                       LocalDate dataFim,
                                                                       DivisaoTurma divisaoTurma,
                                                                       GeneroTurma generoTurma) {
        return ResponseEntity.ok(relatorioService.gerarRelatorioPresenca(dataInicio, dataFim, divisaoTurma, generoTurma));
    }

    @Override
    public ResponseEntity<RelatorioCampeonatoDto> gerarRelatorioCampeonatos(DivisaoTurma divisaoTurma,
                                                                            GeneroTurma generoTurma) {
        return ResponseEntity.ok(relatorioService.gerarRelatorioCampeonatos(divisaoTurma, generoTurma));
    }

    @Override
    public ResponseEntity<RelatorioMaterialDto> gerarRelatorioMateriais(CategoriaMaterial categoria,
                                                                        EstadoConservacaoMaterial estadoConservacao) {
        return ResponseEntity.ok(relatorioService.gerarRelatorioMateriais(categoria, estadoConservacao));
    }

    @Override
    public ResponseEntity<RelatorioAlunosIdadeDto> gerarRelatorioAlunosPorIdade(DivisaoTurma divisaoTurma,
                                                                                GeneroTurma generoTurma) {
        return ResponseEntity.ok(relatorioService.gerarRelatorioAlunosPorIdade(divisaoTurma, generoTurma));
    }

    @Override
    public ResponseEntity<RelatorioTurmasDto> gerarRelatorioTurmas() {
        return ResponseEntity.ok(relatorioService.gerarRelatorioTurmas());
    }
}
