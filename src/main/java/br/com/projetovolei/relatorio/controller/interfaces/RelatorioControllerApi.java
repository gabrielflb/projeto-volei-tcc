package br.com.projetovolei.relatorio.controller.interfaces;

import br.com.projetovolei.aluno.domain.enums.DivisaoTurma;
import br.com.projetovolei.aluno.domain.enums.GeneroTurma;
import br.com.projetovolei.material.domain.enums.CategoriaMaterial;
import br.com.projetovolei.material.domain.enums.EstadoConservacaoMaterial;
import br.com.projetovolei.relatorio.domain.dto.*;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.time.LocalDate;

@RequestMapping("/api/relatorios")
public interface RelatorioControllerApi {

    @GetMapping("/presenca")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<RelatorioPresencaDto> gerarRelatorioPresenca(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFim,
            @RequestParam(required = false) DivisaoTurma divisaoTurma,
            @RequestParam(required = false) GeneroTurma generoTurma);

    @GetMapping("/campeonatos")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<RelatorioCampeonatoDto> gerarRelatorioCampeonatos(
            @RequestParam(required = false) DivisaoTurma divisaoTurma,
            @RequestParam(required = false) GeneroTurma generoTurma);

    @GetMapping("/materiais")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<RelatorioMaterialDto> gerarRelatorioMateriais(
            @RequestParam(required = false) CategoriaMaterial categoria,
            @RequestParam(required = false) EstadoConservacaoMaterial estadoConservacao);

    @GetMapping("/alunos-idade")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<RelatorioAlunosIdadeDto> gerarRelatorioAlunosPorIdade(
            @RequestParam(required = false) DivisaoTurma divisaoTurma,
            @RequestParam(required = false) GeneroTurma generoTurma);

    @GetMapping("/turmas")
    @PreAuthorize("hasAuthority('SCOPE_ROLE_PROFESSOR')")
    ResponseEntity<RelatorioTurmasDto> gerarRelatorioTurmas();
}
