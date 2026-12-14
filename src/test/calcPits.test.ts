import { describe, it, expect } from "vitest";
import {
  calcPEL,
  calcIVS,
  calcIVSStar,
  calcIPSE,
  calcIPSEInclusao,
  normalizeMinMax,
  normalizeWeights,
  IVS_PARAMETRIC_FLOOR,
  REGIMES_PEL,
  ARTIGO_LITERATURA_PARAMS,
  classifyIVS,
  getIVSBarColor,
  gjToMwh,
} from "../lib/calcPits";
import { municipiosReais, buildMunicipiosList } from "../data/municipiosData";

describe("Módulo de Cálculo PITS — calcPits.ts", () => {
  describe("1. Direção e Comportamento do IVS (Eq. 4)", () => {
    it("deve atribuir IVS = 0 quando não há nenhuma carência (atendimento universal)", () => {
      const ivs = calcIVS({ agua: 0, esgoto: 0, lixo: 0, renda: 0 });
      expect(ivs).toBe(0.0);
    });

    it("deve atribuir IVS = 1 quando todas as carências são máximas", () => {
      const ivs = calcIVS({ agua: 1, esgoto: 1, lixo: 1, renda: 1 });
      expect(ivs).toBe(1.0);
    });

    it("DIREÇÃO: IVS alto deve representar MAIOR vulnerabilidade", () => {
      const baixaVulnerabilidade = calcIVS({ agua: 0.1, esgoto: 0.1, lixo: 0.05, renda: 0.05 });
      const altaVulnerabilidade = calcIVS({ agua: 0.7, esgoto: 0.8, lixo: 0.6, renda: 0.5 });

      expect(baixaVulnerabilidade).not.toBeNull();
      expect(altaVulnerabilidade).not.toBeNull();
      expect(altaVulnerabilidade!).toBeGreaterThan(baixaVulnerabilidade!);

      expect(getIVSBarColor(baixaVulnerabilidade!)).toBe("bg-success");
      expect(getIVSBarColor(altaVulnerabilidade!)).toBe("bg-destructive");
      expect(classifyIVS(baixaVulnerabilidade!).variant).toBe("success");
      expect(classifyIVS(altaVulnerabilidade!).variant).toBe("destructive");
    });

    it("deve retornar null se alguma variável do IVS for nula ou indefinida", () => {
      expect(calcIVS(null)).toBeNull();
      expect(calcIVS({ agua: 0.2, esgoto: 0.3, lixo: 0.1, renda: NaN })).toBeNull();
    });
  });

  describe("2. Soma e Normalização dos Pesos", () => {
    it("deve garantir que a soma dos pesos seja sempre exatamente 1.0", () => {
      const pesos = [25, 25, 25, 25];
      const norm = normalizeWeights(pesos);
      const soma = norm.reduce((a, b) => a + b, 0);
      expect(soma).toBeCloseTo(1.0, 6);
      expect(norm[0]).toBeCloseTo(0.25, 4);
    });

    it("deve lidar com vetor de pesos zerados dividindo igualmente", () => {
      const norm = normalizeWeights([0, 0, 0, 0]);
      expect(norm).toEqual([0.25, 0.25, 0.25, 0.25]);
    });
  });

  describe("3. Piso Paramétrico do IVS e Penalidade de Seca (Eq. 5)", () => {
    it("deve aplicar o piso paramétrico ε_floor quando IVS ≈ 0 para evitar divisão por zero", () => {
      const ivsStar = calcIVSStar(0.0);
      expect(ivsStar).toBe(IVS_PARAMETRIC_FLOOR);
      expect(ivsStar).toBe(0.05);

      const ipse = calcIPSE(1000, ivsStar);
      expect(ipse).toBe(20000);
      expect(isFinite(ipse!)).toBe(true);
    });

    it("deve manter o valor do IVS quando ele for superior ao piso", () => {
      expect(calcIVSStar(0.25)).toBe(0.25);
    });

    it("deve aplicar penalidade de seca opcional quando fornecida", () => {
      expect(calcIVSStar(0.30, { droughtPenalty: 0.20 })).toBe(0.36);
    });
  });

  describe("4. Potencial Energético Local PEL com f_i e dois regimes (Eq. 2)", () => {
    it("deve calcular o PEL no regime padrão Caatinga PMFS (Y_i=2.1, f_i=0.20, PCI=16.5, eta=0.25)", () => {
      const areaHa = 10000;
      // 10000 * 0.20 * 2.1 * 16.5 * 0.25 = 17.325 GJ/ano
      const pel = calcPEL(areaHa);
      expect(pel).toBe(17325);
      expect(gjToMwh(pel!)).toBeCloseTo(4812.5, 1);
    });

    it("deve reproduzir exatamente o Teto do Artigo (Y_i=10, f_i=1.0, PCI=16.5, eta=0.25)", () => {
      const areaHa = 10000;
      // 10000 * 1.0 * 10.0 * 16.5 * 0.25 = 412.500 GJ/ano
      const pel = calcPEL(areaHa, ARTIGO_LITERATURA_PARAMS);
      expect(pel).toBe(412500);
      expect(REGIMES_PEL.floresta_energetica.f_i).toBe(1.0);
    });

    it("deve retornar null para áreas ausentes ou inválidas", () => {
      expect(calcPEL(null)).toBeNull();
      expect(calcPEL(-100)).toBeNull();
      expect(calcPEL(1000, { f_i: 1.5 })).toBeNull();
    });
  });

  describe("5. Lente Dupla (Prontidão vs. Inclusão Social) e Normalização Min-Max", () => {
    it("deve contrastar Sobral vs Canindé entre a lente de Prontidão e a lente de Inclusão", () => {
      const sobral = municipiosReais.find((m) => m.municipio === "Sobral")!;
      const caninde = municipiosReais.find((m) => m.municipio === "Canindé")!;

      // Prontidão (PEL / IVS*): Sobral vence por ter IVS baixo
      expect(sobral.IPSE).toBeGreaterThan(caninde.IPSE);
      // Inclusão Social (PEL * IVS*): Canindé supera Sobral por combinar alta vegetação e alto IVS
      expect(caninde.IPSE_inclusao).toBeGreaterThan(sobral.IPSE_inclusao);
    });

    it("deve normalizar valores min-max estritamente no intervalo [0, 1]", () => {
      expect(normalizeMinMax([100, 200, 300, 400, 500])).toEqual([0.0, 0.25, 0.5, 0.75, 1.0]);
      expect(normalizeMinMax([100, null, 300, undefined, 500])).toEqual([0.0, null, 0.5, null, 1.0]);
      expect(normalizeMinMax([200, 200, 200])).toEqual([1.0, 1.0, 1.0]);
    });

    it("deve recalcular IIE e IGL de forma transparente dentro de [0, 1]", () => {
      const lista = buildMunicipiosList();
      for (const m of lista) {
        expect(m.IIE).toBeGreaterThanOrEqual(0);
        expect(m.IIE).toBeLessThanOrEqual(1);
        expect(m.IGL).toBeGreaterThanOrEqual(0);
        expect(m.IGL).toBeLessThanOrEqual(1);
        expect(m.iie_detalhe.componentes.length).toBe(4);
      }
    });
  });

  describe("6. Integração H2 e Blindagem do IPSE (ΔIPSE = 0)", () => {
    it("deve manter rotaB_biogas como null (sem biodigestores cadastrados) e fornecer potencial teórico PPM", () => {
      for (const m of municipiosReais) {
        expect(m.h2_potencial.rotaA_gasificacao.tipico_mwh_ano).toBeGreaterThan(0);
        expect(m.h2_potencial.rotaB_biogas).toBeNull();
        expect(m.h2_potencial.rotaB_biogas_rebanho_ppm?.ch4_recuperavel_nm3_ano).toBeGreaterThan(0);
      }
    });

    it("o cálculo do IPSE municipal deve permanecer estritamente idêntico (ΔIPSE = 0)", () => {
      for (const m of municipiosReais) {
        const ipseEsperado = calcIPSE(m.PEL, m.IVS_star);
        expect(m.IPSE).toBe(ipseEsperado);
        expect(m.IPSE_inclusao).toBe(calcIPSEInclusao(m.PEL, m.IVS_star));
      }
    });
  });
});
