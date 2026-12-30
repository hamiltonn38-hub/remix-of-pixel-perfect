import { describe, it, expect } from "vitest";
import {
  createMulberry32,
  sampleDirichlet4,
  sampleTriangular,
  calcSpearman,
  calcKendallTau,
  calcRobustezRankingMC,
  calcSensibilidadeSobolIPSE,
  calcIncertezaBiogasMC,
  calcIncertezaH2MC,
  calcFronteiraParetoSimulador,
} from "@/lib/calcSensibilidade";
import { municipiosReais } from "@/data/municipiosData";
import { calcMediana } from "@/lib/calcPits";

describe("Motor de Sensibilidade Global, Sobol e Fronteira de Pareto — calcSensibilidade.ts", () => {
  describe("1. Primitivas Estatísticas e Determinismo", () => {
    it("PRNG Mulberry32 e amostragem Dirichlet no simplex são 100% determinísticos e somam 1", () => {
      const r1 = createMulberry32(42);
      const r2 = createMulberry32(42);
      for (let i = 0; i < 20; i++) {
        const w1 = sampleDirichlet4(r1, 1);
        const w2 = sampleDirichlet4(r2, 1);
        expect(w1).toEqual(w2);
        const sum = w1[0] + w1[1] + w1[2] + w1[3];
        expect(sum).toBeCloseTo(1.0, 10);
        w1.forEach((v) => expect(v).toBeGreaterThan(0));
      }
    });

    it("Spearman e Kendall retornam +1 para ordens idênticas e -1 para ordens invertidas", () => {
      const a = [1, 2, 3, 4, 5];
      const inv = [5, 4, 3, 2, 1];
      expect(calcSpearman(a, a)).toBeCloseTo(1, 6);
      expect(calcSpearman(a, inv)).toBeCloseTo(-1, 6);
      expect(calcKendallTau(a, a)).toBeCloseTo(1, 6);
      expect(calcKendallTau(a, inv)).toBeCloseTo(-1, 6);
    });

    it("amostragem triangular truncada preserva suporte compacto estrito [min, max] e determinismo", () => {
      const r1 = createMulberry32(42);
      const r2 = createMulberry32(42);
      for (let i = 0; i < 200; i++) {
        const x1 = sampleTriangular(r1, 0.2, 0.26, 0.32);
        const x2 = sampleTriangular(r2, 0.2, 0.26, 0.32);
        expect(x1).toBe(x2);
        expect(x1).toBeGreaterThanOrEqual(0.2);
        expect(x1).toBeLessThanOrEqual(0.32);
      }
      expect(sampleTriangular(createMulberry32(7), 0.5, 0.5, 0.5)).toBe(0.5);
    });
  });

  describe("2. Robustez de Ranking Monte Carlo (OCDE/JRC)", () => {
    it("produz intervalos [P5, P95] válidos, alta correlação Spearman e reprodutibilidade exata nos 10 municípios", () => {
      const res1 = calcRobustezRankingMC(municipiosReais, {
        iteracoes: 400,
        seed: 42,
        lente: "prontidao",
        regime: "caatinga_pmfs",
      });
      const res2 = calcRobustezRankingMC(municipiosReais, {
        iteracoes: 400,
        seed: 42,
        lente: "prontidao",
        regime: "caatinga_pmfs",
      });

      expect(res1).toEqual(res2);
      expect(res1.municipios.length).toBe(10);
      expect(res1.spearmanMedio).toBeGreaterThan(0.75);
      expect(res1.spearmanMedio).toBeLessThanOrEqual(1);
      expect(res1.kendallTauMedio).toBeGreaterThan(0.6);
      expect(res1.estabilidadeMediaQuadrantePct).toBeGreaterThan(50);

      for (const m of res1.municipios) {
        expect(m.rankBase).toBeGreaterThanOrEqual(1);
        expect(m.rankBase).toBeLessThanOrEqual(10);
        expect(m.rankP5).toBeGreaterThanOrEqual(1);
        expect(m.rankP5).toBeLessThanOrEqual(m.rankMediano);
        expect(m.rankMediano).toBeLessThanOrEqual(m.rankP95);
        expect(m.rankP95).toBeLessThanOrEqual(10);
        expect(m.estabilidadeQuadrantePct).toBeGreaterThanOrEqual(0);
        expect(m.estabilidadeQuadrantePct).toBeLessThanOrEqual(100);
        expect(m.pelP5MWh).toBeLessThanOrEqual(m.pelMedianoMWh);
        expect(m.pelMedianoMWh).toBeLessThanOrEqual(m.pelP95MWh);
      }
    });

    it("funciona também na lente Inclusão Social mantendo neutralidade ΔIPSE = 0 em municipiosReais", () => {
      const snapshotAntes = municipiosReais.map((m) => ({
        c: m.codigoIBGE,
        ipse: m.IPSE,
        pel: m.PEL,
      }));

      const resIncl = calcRobustezRankingMC(municipiosReais, {
        iteracoes: 300,
        seed: 77,
        lente: "inclusao",
      });

      expect(resIncl.municipios.length).toBe(10);
      expect(resIncl.spearmanMedio).toBeGreaterThan(0.75);

      const snapshotDepois = municipiosReais.map((m) => ({
        c: m.codigoIBGE,
        ipse: m.IPSE,
        pel: m.PEL,
      }));
      expect(snapshotDepois).toEqual(snapshotAntes);
    });
  });

  describe("3. Decomposição de Variância (Índices de Sobol / Jansen)", () => {
    it("retorna 6 fatores ortogonais não-negativos cuja participação ST soma ~100%", () => {
      const quixada = municipiosReais.find((m) => m.codigoIBGE === "2311306")!;
      const sobol = calcSensibilidadeSobolIPSE(quixada, {
        amostrasBase: 256,
        seed: 101,
        lente: "prontidao",
        regime: "caatinga_pmfs",
      });

      expect(sobol.fatores.length).toBe(6);
      const sumPct = sobol.fatores.reduce((s, f) => s + f.participacaoSTPct, 0);
      expect(sumPct).toBeCloseTo(100, 0);

      for (const f of sobol.fatores) {
        expect(f.s1).toBeGreaterThanOrEqual(0);
        expect(f.sT).toBeGreaterThanOrEqual(0);
      }
      // Fração manejável f_i ou produtividade Y_i deve liderar variância no regime PMFS
      expect(["f_i", "Y_i"]).toContain(sobol.fatores[0].fator);
    });
  });

  describe("4. Fronteira de Pareto Multiobjetivo (ΔPEL vs. -ΔIVS)", () => {
    it("extrai conjunto estritamente não-dominado com destaques coerentes sobre o simulador real", () => {
      const quixada = municipiosReais.find((m) => m.codigoIBGE === "2311306")!;
      const valores = municipiosReais.map((mu) => mu.IPSE);
      const ctx = {
        refMinIPSE: Math.min(...valores),
        refMaxIPSE: Math.max(...valores),
        medianaPel: calcMediana(municipiosReais.map((mu) => mu.PEL)),
        medianaIvs: calcMediana(municipiosReais.map((mu) => mu.IVS)),
      };

      const pareto = calcFronteiraParetoSimulador(quixada, ctx, {
        horizonte: 10,
        anoInicial: 2026,
        passos: 15,
      });

      expect(pareto.fronteira.length).toBeGreaterThanOrEqual(5);
      expect(pareto.destaques.maxEnergia.deltaPelMWh).toBeGreaterThan(
        pareto.destaques.maxInclusao.deltaPelMWh
      );
      expect(pareto.destaques.maxInclusao.reducaoIVS).toBeGreaterThan(
        pareto.destaques.maxEnergia.reducaoIVS
      );

      // Invariante estrita de Pareto: nenhum ponto na fronteira pode ser dominado por outro ponto da fronteira
      for (let i = 0; i < pareto.fronteira.length; i++) {
        for (let j = 0; j < pareto.fronteira.length; j++) {
          if (i === j) continue;
          const p = pareto.fronteira[i];
          const q = pareto.fronteira[j];
          const qDominaP =
            q.deltaPelMWh >= p.deltaPelMWh &&
            q.reducaoIVS >= p.reducaoIVS &&
            (q.deltaPelMWh > p.deltaPelMWh || q.reducaoIVS > p.reducaoIVS);
          expect(qDominaP).toBe(false);
        }
      }
    });
  });

  describe("5. Propagação de Incerteza Satélite (EVO-002: Biogás e Hidrogênio)", () => {
    it("calcIncertezaBiogasMC produz [P5, P50, P95] dentro dos extremos determinísticos, Sobol ~100% e ΔIPSE = 0", () => {
      const quixada = municipiosReais.find((m) => m.codigoIBGE === "2311306")!;
      const ipseAntes = quixada.IPSE;
      const input = {
        rebanho: quixada.pecuaria_ppm,
        fatorColeta: 0.15,
        eficienciaBiodigestor: 0.65,
        codigestaoPalmaHa: 50,
      };

      const res1 = calcIncertezaBiogasMC(input, { amostrasBase: 256, seed: 42 });
      const res2 = calcIncertezaBiogasMC(input, { amostrasBase: 256, seed: 42 });

      expect(res1).not.toBeNull();
      expect(res1).toEqual(res2);
      expect(quixada.IPSE).toBe(ipseAntes);

      const el = res1!.eletricaMWh;
      expect(el.detMin).toBeLessThanOrEqual(el.p5);
      expect(el.p5).toBeLessThanOrEqual(el.p50);
      expect(el.p50).toBeLessThanOrEqual(el.p95);
      expect(el.p95).toBeLessThanOrEqual(el.detMax);

      const sumST = res1!.fatoresSobol.reduce((s, f) => s + f.participacaoSTPct, 0);
      expect(sumST).toBeCloseTo(100, 0);
      expect(res1!.fatoresSobol.length).toBe(4);
      res1!.fatoresSobol.forEach((f) => {
        expect(f.s1).toBeGreaterThanOrEqual(0);
        expect(f.sT).toBeGreaterThanOrEqual(0);
      });

      // Entradas ausentes / zeradas retornam null (zero dados fictícios)
      expect(calcIncertezaBiogasMC(null)).toBeNull();
      expect(
        calcIncertezaBiogasMC({
          rebanho: { bovino: 0, suino: 0, caprino: 0, ovino: 0 },
          fatorColeta: 0.15,
          eficienciaBiodigestor: 0.65,
          codigestaoPalmaHa: 0,
        })
      ).toBeNull();
    });

    it("calcIncertezaH2MC (Rota A e Rota B) respeita limites estequiométricos, monotonicidade e retorna null sem dados", () => {
      const quixada = municipiosReais.find((m) => m.codigoIBGE === "2311306")!;

      const resA = calcIncertezaH2MC(
        {
          rota: "ROTA_A",
          areaHa: quixada.area_nativa_ha,
          produtividadeBase: 2.1,
          fracaoManejo: 0.2,
          isCultivoAgricola: false,
          rendimento: { min: 0.05, tipico: 0.085, max: 0.14 },
          tetoEstequiometricoKgKg: 0.152,
          pciBiomassa: 16.8,
        },
        { amostrasBase: 256, seed: 42 }
      );
      expect(resA).not.toBeNull();
      expect(resA!.pelH2MWh.detMin).toBeLessThanOrEqual(resA!.pelH2MWh.p5);
      expect(resA!.pelH2MWh.p5).toBeLessThanOrEqual(resA!.pelH2MWh.p50);
      expect(resA!.pelH2MWh.p50).toBeLessThanOrEqual(resA!.pelH2MWh.p95);
      expect(resA!.pelH2MWh.p95).toBeLessThanOrEqual(resA!.pelH2MWh.detMax);
      expect(resA!.fatoresSobol.reduce((s, f) => s + f.participacaoSTPct, 0)).toBeCloseTo(100, 0);

      const resB = calcIncertezaH2MC(
        {
          rota: "ROTA_B",
          modoBiogas: "ppm",
          rebanho: quixada.pecuaria_ppm,
          fatorColeta: 0.15,
        },
        { amostrasBase: 256, seed: 42 }
      );
      expect(resB).not.toBeNull();
      expect(resB!.pelH2MWh.detMin).toBeLessThanOrEqual(resB!.pelH2MWh.p5);
      expect(resB!.pelH2MWh.p5).toBeLessThanOrEqual(resB!.pelH2MWh.p50);
      expect(resB!.pelH2MWh.p50).toBeLessThanOrEqual(resB!.pelH2MWh.p95);
      expect(resB!.pelH2MWh.p95).toBeLessThanOrEqual(resB!.pelH2MWh.detMax);
      expect(resB!.fatoresSobol.reduce((s, f) => s + f.participacaoSTPct, 0)).toBeCloseTo(100, 0);

      // Dados nulos/inválidos retornam null
      expect(
        calcIncertezaH2MC({
          rota: "ROTA_A",
          areaHa: null,
          produtividadeBase: 2.1,
          fracaoManejo: 0.2,
          isCultivoAgricola: false,
          rendimento: { min: 0.05, tipico: 0.085, max: 0.14 },
          tetoEstequiometricoKgKg: 0.152,
          pciBiomassa: 16.8,
        })
      ).toBeNull();
      expect(
        calcIncertezaH2MC({
          rota: "ROTA_B",
          modoBiogas: "ppm",
          rebanho: null,
          fatorColeta: 0.15,
        })
      ).toBeNull();
    });
  });
});
