import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, of, tap } from 'rxjs';
import { API_CONFIG } from '../../../core/config/api.config';
import { ALUNOS_MOCK } from '../../../core/mocks/vpv-mock-data';
import { CategoriaMaterial, EstadoConservacaoMaterial } from '../../material/models/material.models';
import { DivisaoTurma } from '../../precadastro/models/precadastro.models';
import {
  DistribuicaoItem,
  GeneroRelatorio,
  ItemAlunoIdadeRelatorio,
  ItemCampeonatoRelatorio,
  ItemMaterialRelatorio,
  RelatorioAlunosIdade,
  RelatorioCampeonato,
  RelatorioMaterial,
  RelatorioPresenca,
  RelatorioTurmas,
  ResumoPresencaAlunoRelatorio,
  ResumoTurmaRelatorio,
} from '../models/relatorio.models';

@Injectable({
  providedIn: 'root',
})
export class RelatorioService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${API_CONFIG.baseUrl}${API_CONFIG.endpoints.relatorios}`;

  readonly modoOffline = signal<boolean>(false);

  obterRelatorioPresenca(
    dias: number,
    divisaoTurma?: DivisaoTurma | null,
    generoTurma?: GeneroRelatorio | null,
  ): Observable<RelatorioPresenca> {
    const { dataInicio, dataFim } = this.calcularIntervalo(dias);
    let params = new HttpParams().set('dataInicio', dataInicio).set('dataFim', dataFim);
    if (divisaoTurma) params = params.set('divisaoTurma', divisaoTurma);
    if (generoTurma) params = params.set('generoTurma', generoTurma);

    return this.http.get<RelatorioPresenca>(`${this.baseUrl}/presenca`, { params }).pipe(
      tap(() => this.modoOffline.set(false)),
      catchError(() => {
        this.modoOffline.set(true);
        return of(this.gerarMockPresenca(dataInicio, dataFim, divisaoTurma ?? null, generoTurma ?? null));
      }),
    );
  }

  obterRelatorioCampeonatos(
    divisaoTurma?: DivisaoTurma | null,
    generoTurma?: GeneroRelatorio | null,
  ): Observable<RelatorioCampeonato> {
    let params = new HttpParams();
    if (divisaoTurma) params = params.set('divisaoTurma', divisaoTurma);
    if (generoTurma) params = params.set('generoTurma', generoTurma);

    return this.http.get<RelatorioCampeonato>(`${this.baseUrl}/campeonatos`, { params }).pipe(
      tap(() => this.modoOffline.set(false)),
      catchError(() => {
        this.modoOffline.set(true);
        return of(this.gerarMockCampeonatos(divisaoTurma ?? null, generoTurma ?? null));
      }),
    );
  }

  obterRelatorioMateriais(
    categoria?: CategoriaMaterial | null,
    estadoConservacao?: EstadoConservacaoMaterial | null,
  ): Observable<RelatorioMaterial> {
    let params = new HttpParams();
    if (categoria) params = params.set('categoria', categoria);
    if (estadoConservacao) params = params.set('estadoConservacao', estadoConservacao);

    return this.http.get<RelatorioMaterial>(`${this.baseUrl}/materiais`, { params }).pipe(
      tap(() => this.modoOffline.set(false)),
      catchError(() => {
        this.modoOffline.set(true);
        return of(this.gerarMockMateriais(categoria ?? null, estadoConservacao ?? null));
      }),
    );
  }

  obterRelatorioAlunosIdade(
    divisaoTurma?: DivisaoTurma | null,
    generoTurma?: GeneroRelatorio | null,
  ): Observable<RelatorioAlunosIdade> {
    let params = new HttpParams();
    if (divisaoTurma) params = params.set('divisaoTurma', divisaoTurma);
    if (generoTurma) params = params.set('generoTurma', generoTurma);

    return this.http.get<RelatorioAlunosIdade>(`${this.baseUrl}/alunos-idade`, { params }).pipe(
      tap(() => this.modoOffline.set(false)),
      catchError(() => {
        this.modoOffline.set(true);
        return of(this.gerarMockAlunosIdade(divisaoTurma ?? null, generoTurma ?? null));
      }),
    );
  }

  obterRelatorioTurmas(): Observable<RelatorioTurmas> {
    return this.http.get<RelatorioTurmas>(`${this.baseUrl}/turmas`).pipe(
      tap(() => this.modoOffline.set(false)),
      catchError(() => {
        this.modoOffline.set(true);
        return of(this.gerarMockTurmas());
      }),
    );
  }

  exportarCsv(nomeArquivo: string, cabecalhos: string[], linhas: (string | number | null | undefined)[][]): void {
    const escapar = (valor: string | number | null | undefined): string => {
      const texto = valor === null || valor === undefined ? '' : String(valor);
      return `"${texto.replace(/"/g, '""')}"`;
    };

    const conteudo = [
      cabecalhos.map(escapar).join(';'),
      ...linhas.map((linha) => linha.map(escapar).join(';')),
    ].join('\r\n');

    const blob = new Blob(['\uFEFF' + conteudo], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${nomeArquivo}-${this.formatarData(new Date())}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  // --- Cálculos de Demonstração (Offline / GitHub Pages) ---

  private gerarMockPresenca(
    dataInicio: string,
    dataFim: string,
    divisao: DivisaoTurma | null,
    genero: GeneroRelatorio | null,
  ): RelatorioPresenca {
    const alunos = ALUNOS_MOCK.filter(
      (a) =>
        (!divisao || a.divisaoTurma === divisao) &&
        (!genero || genero === 'MISTO' || a.generoTurma === genero),
    );

    const porAluno: ResumoPresencaAlunoRelatorio[] = alunos.map((aluno, idx) => {
      const totalTreinos = 12;
      const presentes = Math.max(7, 11 - (idx % 4));
      const atrasos = idx % 2;
      const faltasJustificadas = idx % 3 === 0 ? 1 : 0;
      const faltas = Math.max(0, totalTreinos - presentes - atrasos - faltasJustificadas);
      return {
        alunoId: aluno.id,
        alunoNome: aluno.nome,
        divisaoTurma: aluno.divisaoTurma,
        generoTurma: aluno.generoTurma,
        totalTreinos,
        presentes,
        atrasos,
        faltas,
        faltasJustificadas,
        percentualPresenca: this.percentual(presentes + atrasos, totalTreinos),
      };
    });

    const totalRegistros = porAluno.reduce((s, a) => s + a.totalTreinos, 0);
    const totalPresentes = porAluno.reduce((s, a) => s + a.presentes, 0);
    const totalAtrasos = porAluno.reduce((s, a) => s + a.atrasos, 0);
    const totalFaltas = porAluno.reduce((s, a) => s + a.faltas, 0);
    const totalFaltasJustificadas = porAluno.reduce((s, a) => s + a.faltasJustificadas, 0);

    return {
      dataInicio,
      dataFim,
      divisaoTurma: divisao,
      generoTurma: genero,
      totalRegistros,
      totalPresentes,
      totalAtrasos,
      totalFaltas,
      totalFaltasJustificadas,
      percentualPresencaGeral: this.percentual(totalPresentes + totalAtrasos, totalRegistros),
      totalAulasLancadas: 4,
      totalParticipacoesOutraTurma: 3,
      totalConvidadosPresentes: 2,
      porAluno: porAluno.sort((a, b) => b.percentualPresenca - a.percentualPresenca),
      aulas: [
        {
          aulaId: 1,
          titulo: 'Treino Técnico · Intermediários Feminino',
          dataAula: dataFim,
          divisaoTurma: 'INTERMEDIARIOS',
          generoTurma: 'FEMININO',
          presentes: 8,
          faltas: 1,
          outraTurma: 1,
          convidadosPresentes: 1,
        },
        {
          aulaId: 2,
          titulo: 'Coletivo & Bloqueio · Avançados Masculino',
          dataAula: dataInicio,
          divisaoTurma: 'AVANCADOS',
          generoTurma: 'MASCULINO',
          presentes: 10,
          faltas: 2,
          outraTurma: 2,
          convidadosPresentes: 1,
        },
      ],
    };
  }

  private gerarMockCampeonatos(
    divisao: DivisaoTurma | null,
    genero: GeneroRelatorio | null,
  ): RelatorioCampeonato {
    const base: ItemCampeonatoRelatorio[] = [
      {
        id: 1,
        nome: 'Copa VPV Juvenil Feminina',
        local: 'Ginásio Poliesportivo VPV - Quadra 1',
        dataInicio: '2026-11-27',
        dataFim: '2026-11-28',
        divisaoTurma: 'INTERMEDIARIOS',
        generoTurma: 'FEMININO',
        idadeMinima: 13,
        idadeMaxima: 16,
        totalParticipantes: 12,
        ativo: true,
      },
      {
        id: 2,
        nome: 'Torneio Regional Avançado de Vôlei',
        local: 'Arena Esportiva Municipal',
        dataInicio: '2027-01-02',
        dataFim: '2027-01-03',
        divisaoTurma: 'AVANCADOS',
        generoTurma: 'MISTO',
        idadeMinima: 15,
        idadeMaxima: 19,
        totalParticipantes: 14,
        ativo: true,
      },
      {
        id: 3,
        nome: 'Festival de Iniciação VPV',
        local: 'Quadra Comunitária VPV',
        dataInicio: '2026-12-10',
        dataFim: '2026-12-10',
        divisaoTurma: 'INICIANTES',
        generoTurma: 'MASCULINO',
        idadeMinima: 10,
        idadeMaxima: 14,
        totalParticipantes: 10,
        ativo: true,
      },
    ];

    const filtrados = base.filter(
      (c) => (!divisao || c.divisaoTurma === divisao) && (!genero || c.generoTurma === genero),
    );
    const totalPart = filtrados.reduce((s, c) => s + c.totalParticipantes, 0);

    return {
      totalCampeonatos: filtrados.length,
      totalAtivos: filtrados.filter((c) => c.ativo).length,
      totalParticipacoes: totalPart,
      mediaParticipantesPorCampeonato:
        filtrados.length === 0 ? 0 : Math.round((totalPart / filtrados.length) * 100) / 100,
      porDivisao: this.agruparDistribuicao(
        filtrados.map((c) => this.labelDivisao(c.divisaoTurma)),
        filtrados.length,
      ),
      porGenero: this.agruparDistribuicao(
        filtrados.map((c) => this.labelGenero(c.generoTurma)),
        filtrados.length,
      ),
      campeonatos: filtrados,
    };
  }

  private gerarMockMateriais(
    categoria: CategoriaMaterial | null,
    estado: EstadoConservacaoMaterial | null,
  ): RelatorioMaterial {
    const base: ItemMaterialRelatorio[] = [
      { id: 1, nome: 'Bola de Vôlei Mikasa V200W', categoria: 'BOLA', estadoConservacao: 'NOVO', quantidadeTotal: 14, quantidadeDisponivel: 12, tamanho: 'Oficial', marca: 'Mikasa', localArmazenamento: 'Almoxarifado Quadra 1' },
      { id: 2, nome: 'Rede Oficial de Vôlei 4 Faixas', categoria: 'REDE', estadoConservacao: 'BOM', quantidadeTotal: 3, quantidadeDisponivel: 3, tamanho: '9,5m x 1,0m', marca: 'Penalty', localArmazenamento: 'Depósito Principal' },
      { id: 3, nome: 'Carrinho Porta-Bolas Dobrável', categoria: 'CARRINHO', estadoConservacao: 'BOM', quantidadeTotal: 2, quantidadeDisponivel: 2, tamanho: 'Grande', marca: 'Vollo', localArmazenamento: 'Almoxarifado Quadra 1' },
      { id: 4, nome: 'Par de Antenas de Fibra de Vidro', categoria: 'ANTENA', estadoConservacao: 'DESGASTADO', quantidadeTotal: 4, quantidadeDisponivel: 3, tamanho: '1,80m', marca: 'Pangué', localArmazenamento: 'Armário de Rede' },
      { id: 5, nome: 'Uniforme Completo VPV (Camisa + Short)', categoria: 'UNIFORME', estadoConservacao: 'BOM', quantidadeTotal: 30, quantidadeDisponivel: 26, tamanho: 'P/M/G', marca: 'VPV Oficial', localArmazenamento: 'Vestiário Central' },
    ];

    const filtrados = base.filter(
      (m) => (!categoria || m.categoria === categoria) && (!estado || m.estadoConservacao === estado),
    );
    const totalUnidades = filtrados.reduce((s, m) => s + m.quantidadeTotal, 0);
    const totalDisponiveis = filtrados.reduce((s, m) => s + m.quantidadeDisponivel, 0);
    const atencao = filtrados.filter((m) =>
      ['DESGASTADO', 'MANUTENCAO', 'INUTILIZADO'].includes(m.estadoConservacao),
    ).length;

    const mapaCat = new Map<string, number>();
    for (const m of filtrados) {
      const k = this.labelCategoriaMaterial(m.categoria);
      mapaCat.set(k, (mapaCat.get(k) ?? 0) + m.quantidadeTotal);
    }

    return {
      totalItensCadastrados: filtrados.length,
      totalUnidades,
      totalDisponiveis,
      totalIndisponiveis: Math.max(0, totalUnidades - totalDisponiveis),
      itensAtencaoManutencao: atencao,
      taxaDisponibilidade: this.percentual(totalDisponiveis, totalUnidades),
      porCategoria: Array.from(mapaCat.entries()).map(([label, quantidade]) => ({
        label,
        quantidade,
        percentual: this.percentual(quantidade, totalUnidades),
      })),
      porEstadoConservacao: this.agruparDistribuicao(
        filtrados.map((m) => this.labelEstadoMaterial(m.estadoConservacao)),
        filtrados.length,
      ),
      materiais: filtrados,
    };
  }

  private gerarMockAlunosIdade(
    divisao: DivisaoTurma | null,
    genero: GeneroRelatorio | null,
  ): RelatorioAlunosIdade {
    const filtrados = ALUNOS_MOCK.filter(
      (a) =>
        (!divisao || a.divisaoTurma === divisao) &&
        (!genero || genero === 'MISTO' || a.generoTurma === genero),
    );

    const itens: ItemAlunoIdadeRelatorio[] = filtrados
      .map((a) => ({
        id: a.id,
        nome: a.nome,
        dataNascimento: a.dataNascimento,
        idade: a.idade,
        faixaEtaria: this.classificarFaixa(a.idade),
        divisaoTurma: a.divisaoTurma,
        generoTurma: a.generoTurma,
        categoria: a.categoria,
        ativo: a.ativo,
      }))
      .sort((a, b) => (a.idade ?? 99) - (b.idade ?? 99));

    const idades = itens.map((i) => i.idade).filter((i): i is number => i !== null);
    const media = idades.length === 0 ? 0 : Math.round((idades.reduce((s, n) => s + n, 0) / idades.length) * 10) / 10;

    const faixasOrdem = ['Até 12 anos', '13 a 15 anos', '16 a 17 anos', '18 anos ou mais'];
    const porFaixaEtaria: DistribuicaoItem[] = faixasOrdem.map((faixa) => {
      const qtd = itens.filter((i) => i.faixaEtaria === faixa).length;
      return { label: faixa, quantidade: qtd, percentual: this.percentual(qtd, itens.length) };
    });

    return {
      totalAlunos: itens.length,
      mediaIdade: media,
      menorIdade: idades.length ? Math.min(...idades) : null,
      maiorIdade: idades.length ? Math.max(...idades) : null,
      porFaixaEtaria,
      alunos: itens,
    };
  }

  private gerarMockTurmas(): RelatorioTurmas {
    const mapa = new Map<string, typeof ALUNOS_MOCK>();
    for (const aluno of ALUNOS_MOCK) {
      const chave = `${this.labelDivisao(aluno.divisaoTurma)} · ${this.labelGenero(aluno.generoTurma)}`;
      const lista = mapa.get(chave) ?? [];
      lista.push(aluno);
      mapa.set(chave, lista);
    }

    const turmas: ResumoTurmaRelatorio[] = Array.from(mapa.entries()).map(([chaveTurma, lista]) => {
      const idades = lista.map((a) => a.idade).filter((n): n is number => n !== null);
      const mediaIdade =
        idades.length === 0 ? 0 : Math.round((idades.reduce((s, n) => s + n, 0) / idades.length) * 10) / 10;
      return {
        chaveTurma,
        divisaoTurma: lista[0].divisaoTurma,
        generoTurma: lista[0].generoTurma,
        totalAlunos: lista.length,
        alunosAtivos: lista.filter((a) => a.ativo).length,
        mediaIdade,
        percentualTotal: this.percentual(lista.length, ALUNOS_MOCK.length),
        nomesAlunos: lista.map((a) => a.nome).sort(),
      };
    });

    return {
      totalTurmas: turmas.length,
      totalAlunos: ALUNOS_MOCK.length,
      totalAlunosAtivos: ALUNOS_MOCK.filter((a) => a.ativo).length,
      totalFeminino: ALUNOS_MOCK.filter((a) => a.generoTurma === 'FEMININO').length,
      totalMasculino: ALUNOS_MOCK.filter((a) => a.generoTurma === 'MASCULINO').length,
      porDivisao: this.agruparDistribuicao(
        ALUNOS_MOCK.map((a) => this.labelDivisao(a.divisaoTurma)),
        ALUNOS_MOCK.length,
      ),
      porGenero: this.agruparDistribuicao(
        ALUNOS_MOCK.map((a) => this.labelGenero(a.generoTurma)),
        ALUNOS_MOCK.length,
      ),
      turmas,
    };
  }

  private agruparDistribuicao(labels: string[], total: number): DistribuicaoItem[] {
    const mapa = new Map<string, number>();
    for (const label of labels) {
      mapa.set(label, (mapa.get(label) ?? 0) + 1);
    }
    return Array.from(mapa.entries()).map(([label, quantidade]) => ({
      label,
      quantidade,
      percentual: this.percentual(quantidade, total),
    }));
  }

  private classificarFaixa(idade: number | null): string {
    if (idade === null) return 'Não informada';
    if (idade <= 12) return 'Até 12 anos';
    if (idade <= 15) return '13 a 15 anos';
    if (idade <= 17) return '16 a 17 anos';
    return '18 anos ou mais';
  }

  private labelDivisao(div: DivisaoTurma | null): string {
    if (div === 'INICIANTES') return 'Iniciantes';
    if (div === 'INTERMEDIARIOS') return 'Intermediários';
    if (div === 'AVANCADOS') return 'Avançados';
    return 'Livre';
  }

  private labelGenero(gen: GeneroRelatorio | null): string {
    if (gen === 'FEMININO') return 'Feminino';
    if (gen === 'MASCULINO') return 'Masculino';
    return 'Misto';
  }

  private labelCategoriaMaterial(cat: CategoriaMaterial): string {
    const mapa: Record<CategoriaMaterial, string> = {
      BOLA: 'Bola',
      REDE: 'Rede',
      CARRINHO: 'Carrinho',
      ANTENA: 'Antena',
      UNIFORME: 'Uniforme',
      OUTRO: 'Outro',
    };
    return mapa[cat];
  }

  private labelEstadoMaterial(est: EstadoConservacaoMaterial): string {
    const mapa: Record<EstadoConservacaoMaterial, string> = {
      NOVO: 'Novo',
      BOM: 'Bom',
      DESGASTADO: 'Desgastado',
      MANUTENCAO: 'Em manutenção',
      INUTILIZADO: 'Inutilizado',
    };
    return mapa[est];
  }

  private calcularIntervalo(dias: number): { dataInicio: string; dataFim: string } {
    const fim = new Date();
    const inicio = new Date();
    inicio.setDate(fim.getDate() - dias);
    return { dataInicio: this.formatarData(inicio), dataFim: this.formatarData(fim) };
  }

  private formatarData(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  }

  private percentual(parte: number, total: number): number {
    if (total <= 0) return 0;
    return Math.round((parte * 10000) / total) / 100;
  }
}
