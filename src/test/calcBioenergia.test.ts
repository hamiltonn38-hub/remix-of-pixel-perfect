import { describe, it, expect } from "vitest";
import {
  calcSimulacaoBiogas,
  calcSimulacaoBiomassaSolida,
  CONSTANTES_BIOENERGIA,
} from "@/lib/calcBioenergia";
import {
  buildBiogasScenarioCSV,
  buildBiomassaScenarioCSV,
  buildBioenergiaScenarioJSON,
} from "@/lib/exportBioenergia";
import {
  loadBioenergiaParametros,
  TODOS_PARAMETROS_BIOENERGIA,
  TECNOLOGIAS_BIOMASSA_SOLIDA,
  PRESETS_ESCALA_LOCAL,
} from "@/data/bioenergiaParametrosData";
import { municipiosReais } from "@/data/municipiosData";

describe("Módulo de Cálculo Bioenergético — calcBioenergia.ts", () => {
  describe("1. Carregamento de Parâmetros Auditados", () => {
    it("deve carregar todos os 31 registros do CSV bioenergia_parametros.csv", () => {
      const items = loadBioenergiaParametros();
      expect(items.length).toBe(31);
      expect(TODOS_PARAMETROS_BIOENERGIA.length).toBe(31);
      expect(TECNOLOGIAS_BIOMASSA_SOLIDA.length).toBe(4);
      expect(PRESETS_ESCALA_LOCAL.length).toBe(3);
    });
  });

  describe("2. Biodigestão e Biogás — Escala Local e Municipal", () => {
    it("deve dimensionar corretamente propriedade com 100 bovinos (f_coleta=0.50, TRH=30, TS=8%)", () => {
      const res = calcSimulacaoBiogas({
        rebanho: { bovino: 100, suino: 0, caprino: 0, ovino: 0 },
        fatorColeta: 0.5,
        eficienciaBiodigestor: 0.65,
        fracaoCH4Biogas: 0.6,
        trhDias: 30,
        tsAlvo: 0.08,
      });

      expect(res).not.toBeNull();
      // 100 * 2.805 * 365 * 0.17 * 0.50 * 0.65 = 5657.33 Nm³ CH4/ano
      expect(res!.ch4_recuperavel_nm3_ano.tipico).toBeCloseTo(5657, -1);
      // 5657.33 * 35.8 / 3600 = 56.25 MWh/ano energia química bruta
      expect(res!.energia_quimica_bruta_mwh_ano.tipico).toBeCloseTo(56.25, 1);

      // Balanço de TS: 100 * 2.805 * 0.50 / 0.80 = 175.31 kg TS/dia
      // Q_fresco (16% TS) = 1.096 m³/dia; Q_mistura (8% TS) = 2.191 m³/dia; Q_agua = 1.096 m³/dia
      expect(res!.dimensionamento.carga_substrato_fresco_m3_dia).toBeCloseTo(1.1, 1);
      expect(res!.dimensionamento.carga_afluente_total_m3_dia).toBeCloseTo(2.19, 1);
      expect(res!.dimensionamento.demanda_agua_diluicao_m3_dia).toBeCloseTo(1.1, 1);
      expect(res!.dimensionamento.volume_util_m3).toBeCloseTo(65.7, 0);

      // Rota elétrica Otto típica (33%): ~18.56 MWh/ano
      expect(res!.rotasUsoFinal.eletrica.geracao_mwh_ano.tipico).toBeCloseTo(18.56, 1);
      // Potência instalável (FC 0.80): 18560 / (8760 * 0.80) ≈ 2.65 kW
      expect(res!.rotasUsoFinal.eletrica.potencia_instalavel_kw.tipico).toBeCloseTo(2.65, 1);
    });

    it("deve calcular corretamente sobre os dados reais do IBGE PPM de Quixadá", () => {
      const quixada = municipiosReais.find((m) => m.codigoIBGE === "2311306")!;
      expect(quixada).toBeDefined();

      const res = calcSimulacaoBiogas({
        rebanho: quixada.pecuaria_ppm,
        incluirGalinaceos: false,
        fatorColeta: 0.15,
        eficienciaBiodigestor: 0.65,
      });

      expect(res).not.toBeNull();
      // 4 espécies apenas quando incluirGalinaceos=false
      expect(res!.detalhePorEspecie.length).toBe(4);
      // ~1.049.244 Nm³ CH4/ano
      expect(res!.ch4_recuperavel_nm3_ano.tipico).toBeGreaterThan(1_040_000);
      expect(res!.ch4_recuperavel_nm3_ano.tipico).toBeLessThan(1_060_000);
      // Coerência GLP P13: energia química ~ 1.049.244 * 35.8 MJ / 604.11 MJ ≈ 62.179 botijões
      expect(res!.rotasUsoFinal.termica.botijoes_glp_p13_ano.tipico).toBeGreaterThan(60_000);
    });

    it("deve incluir galináceos somente quando incluirGalinaceos=true e suportar co-digestão de palma", () => {
      const base = calcSimulacaoBiogas({
        rebanho: { bovino: 20, suino: 0, caprino: 0, ovino: 0, galinaceos: 10000 },
        incluirGalinaceos: false,
        fatorColeta: 0.5,
        eficienciaBiodigestor: 0.65,
      })!;

      const comAvesEPalma = calcSimulacaoBiogas({
        rebanho: { bovino: 20, suino: 0, caprino: 0, ovino: 0, galinaceos: 10000 },
        incluirGalinaceos: true,
        fatorColeta: 0.5,
        eficienciaBiodigestor: 0.65,
        codigestaoPalmaHa: 2,
      })!;

      expect(base.detalhePorEspecie.length).toBe(4);
      expect(comAvesEPalma.detalhePorEspecie.length).toBe(5);
      expect(comAvesEPalma.palma_ch4_nm3_ano.tipico).toBeGreaterThan(0);
      expect(comAvesEPalma.ch4_recuperavel_nm3_ano.tipico).toBeGreaterThan(base.ch4_recuperavel_nm3_ano.tipico);
    });

    it("deve retornar null para entradas inválidas, negativas, NaN ou substrato zero", () => {
      expect(calcSimulacaoBiogas(null)).toBeNull();
      expect(
        calcSimulacaoBiogas({
          rebanho: { bovino: 0, suino: 0, caprino: 0, ovino: 0 },
          fatorColeta: 0.5,
          eficienciaBiodigestor: 0.65,
        })
      ).toBeNull();
      expect(
        calcSimulacaoBiogas({
          rebanho: { bovino: -10, suino: 0, caprino: 0, ovino: 0 },
          fatorColeta: 0.5,
          eficienciaBiodigestor: 0.65,
        })
      ).toBeNull();
      expect(
        calcSimulacaoBiogas({
          rebanho: { bovino: 10, suino: 0, caprino: 0, ovino: 0 },
          fatorColeta: 1.5,
          eficienciaBiodigestor: 0.65,
        })
      ).toBeNull();
      expect(
        calcSimulacaoBiogas({
          rebanho: { bovino: 10, suino: 0, caprino: 0, ovino: 0 },
          fatorColeta: 0.5,
          eficienciaBiodigestor: 0.65,
          trhDias: 0,
        })
      ).toBeNull();
      expect(
        calcSimulacaoBiogas({
          rebanho: { bovino: NaN, suino: 0, caprino: 0, ovino: 0 },
          fatorColeta: 0.5,
          eficienciaBiodigestor: 0.65,
        })
      ).toBeNull();
    });
  });

  describe("3. Biomassa Sólida — Geração Elétrica, CHP e Térmica", () => {
    it("deve calcular energia primária e saídas por tecnologia para biomassa lenhosa + SAF", () => {
      // 10.000 ha nativos * 0.20 * 2.1 t/ha = 4.200 t/ano + 100 ha SAF * 10 t/ha = 1.000 t/ano => 5.200 t/ano
      // E_prim = 5.200 * 16.5 = 85.800 GJ/ano = 23.833,33 MWh/ano
      const res = calcSimulacaoBiomassaSolida({
        areaNativaHa: 10000,
        fracaoManejo: 0.2,
        produtividadeNativa: 2.1,
        areaSafHa: 100,
        produtividadeSaf: 10,
        pciMJkg: 16.5,
        tecnologiaId: "gasificacao_ice",
      });

      expect(res).not.toBeNull();
      expect(res!.biomassa_total_seca_t_ano).toBe(5200);
      expect(res!.energia_quimica_primaria_gj_ano).toBe(85800);
      expect(res!.energia_quimica_primaria_mwh_ano).toBeCloseTo(23833.33, 1);
      expect(res!.comparativoTecnologias.length).toBe(4);
      // Gaseificação + ICE típica 22%: 23833.33 * 0.22 = 5243.33 MWh/ano
      expect(res!.selecionada.geracao_eletrica_mwh_ano.tipico).toBeCloseTo(5243.33, 0);
      // Eficiência elétrica típica = 22%
      expect(res!.selecionada.eficiencia_eletrica_pct.tipico).toBe(22);

      // Verifica CHP e Térmico no comparativo
      const chp = res!.comparativoTecnologias.find((c) => c.tecnologiaId === "chp_biomassa")!;
      expect(chp.eficiencia_total_pct.tipico).toBe(71);
      const term = res!.comparativoTecnologias.find((c) => c.tecnologiaId === "termico_eficiente")!;
      expect(term.geracao_eletrica_mwh_ano.tipico).toBe(0);
      expect(term.calor_util_mwh_ano.tipico).toBeCloseTo(23833.33 * 0.45, 0);
    });

    it("deve retornar null para biomassa total nula ou parâmetros inválidos", () => {
      expect(calcSimulacaoBiomassaSolida(null)).toBeNull();
      expect(
        calcSimulacaoBiomassaSolida({
          areaNativaHa: 0,
          fracaoManejo: 0.2,
          produtividadeNativa: 2.1,
          areaSafHa: 0,
          tecnologiaId: "gasificacao_ice",
        })
      ).toBeNull();
      expect(
        calcSimulacaoBiomassaSolida({
          areaNativaHa: 1000,
          fracaoManejo: 1.5,
          produtividadeNativa: 2.1,
          tecnologiaId: "ciclo_rankine",
        })
      ).toBeNull();
      expect(CONSTANTES_BIOENERGIA.AVISO_METODOLOGICO).toContain("Potencial teórico-tecnológico");
    });
  });

  describe("4. Exportação CSV e JSON com Proveniência", () => {
    it("deve gerar CSV e JSON auditados para cenários de biogás e biomassa sólida", () => {
      const bio = calcSimulacaoBiogas({
        rebanho: { bovino: 100, suino: 20, caprino: 40, ovino: 30 },
        fatorColeta: 0.5,
        eficienciaBiodigestor: 0.65,
        manejoBase: "pasto_seco",
      })!;

      const csvBio = buildBiogasScenarioCSV(
        {
          escala: "local",
          municipio: "Quixadá",
          manejoBase: "pasto_seco",
          incluirGalinaceos: false,
          codigestaoPalmaHa: 0,
        },
        bio
      );

      expect(csvBio).toContain(CONSTANTES_BIOENERGIA.AVISO_METODOLOGICO);
      expect(csvBio).toContain("ΔIPSE = 0");
      expect(csvBio).toContain("Eletricidade — Motogerador Otto");
      expect(csvBio).toContain("Biometano Purificado (ANP 886)");
      expect(csvBio).toContain("Captura de CH4 no Manejo Base (pasto_seco)");

      const jsonBio = buildBioenergiaScenarioJSON("biogas", { escala: "local" }, bio);
      const parsed = JSON.parse(jsonBio) as { deltaIPSE: number; avisoMetodologico: string; tipo: string };
      expect(parsed.deltaIPSE).toBe(0);
      expect(parsed.tipo).toBe("biogas");
      expect(parsed.avisoMetodologico).toBe(CONSTANTES_BIOENERGIA.AVISO_METODOLOGICO);

      const solida = calcSimulacaoBiomassaSolida({
        areaNativaHa: 500,
        fracaoManejo: 0.2,
        produtividadeNativa: 2.1,
        areaSafHa: 20,
        tecnologiaId: "chp_biomassa",
      })!;

      const csvSolida = buildBiomassaScenarioCSV(
        {
          escala: "local",
          municipio: "Quixadá",
          areaNativaHa: 500,
          fracaoManejo: 0.2,
          produtividadeNativa: 2.1,
          areaSafHa: 20,
          pciMJkg: 16.5,
        },
        solida
      );

      expect(csvSolida).toContain("Gaseificação + Motogerador (ICE)");
      expect(csvSolida).toContain("Cogeração Biomassa (CHP — Elétrica + Calor)");
      expect(csvSolida).toContain("ΔIPSE = 0");
    });
  });
});
