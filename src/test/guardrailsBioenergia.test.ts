import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import {
  calcSimulacaoBiogas,
  calcSimulacaoBiomassaSolida,
} from "@/lib/calcBioenergia";
import { TODOS_PARAMETROS_BIOENERGIA } from "@/data/bioenergiaParametrosData";
import { municipiosReais } from "@/data/municipiosData";
import { calcIPSE } from "@/lib/calcPits";
import type { ParametrosFaixa } from "@/lib/calcH2";

function expectMonotonic(faixa: ParametrosFaixa) {
  expect(faixa.min).toBeLessThanOrEqual(faixa.tipico);
  expect(faixa.tipico).toBeLessThanOrEqual(faixa.max);
}

describe("Guardiões Científicos do Simulador Bioenergético — guardrailsBioenergia.test.ts", () => {
  it("Guarda 1 (1ª Lei da Termodinâmica): energia útil e eficiência nunca superam o limite físico", () => {
    const bio = calcSimulacaoBiogas({
      rebanho: { bovino: 300, suino: 120, caprino: 100, ovino: 80 },
      fatorColeta: 0.5,
      eficienciaBiodigestor: 0.65,
      codigestaoPalmaHa: 3,
    })!;

    expect(bio.rotasUsoFinal.eletrica.geracao_mwh_ano.max).toBeLessThan(
      bio.energia_quimica_bruta_mwh_ano.max
    );
    expect(bio.rotasUsoFinal.chp.energia_total_mwh_ano.max).toBeLessThan(
      bio.energia_quimica_bruta_mwh_ano.max
    );
    expect(bio.rotasUsoFinal.chp.eficiencia_total_pct.max).toBeLessThanOrEqual(85);
    expect(bio.rotasUsoFinal.termica.energia_util_mwh_ano.max).toBeLessThan(
      bio.energia_quimica_bruta_mwh_ano.max
    );
    expect(bio.rotasUsoFinal.biometano.volume_nm3_ano.max).toBeLessThan(
      bio.ch4_recuperavel_nm3_ano.max
    );

    const solida = calcSimulacaoBiomassaSolida({
      areaNativaHa: 5000,
      fracaoManejo: 0.2,
      produtividadeNativa: 2.1,
      areaSafHa: 50,
      tecnologiaId: "chp_biomassa",
    })!;

    for (const tec of solida.comparativoTecnologias) {
      expect(tec.eficiencia_total_pct.max).toBeLessThanOrEqual(85);
      expect(tec.energia_util_total_mwh_ano.max).toBeLessThan(
        solida.energia_quimica_primaria_mwh_ano
      );
    }
  });

  it("Guarda 2 (Monotonicidade): todas as faixas obedecem min <= tipico <= max", () => {
    const bio = calcSimulacaoBiogas({
      rebanho: { bovino: 150, suino: 40, caprino: 60, ovino: 50 },
      fatorColeta: 0.4,
      eficienciaBiodigestor: 0.65,
      codigestaoPalmaHa: 2,
    })!;

    expectMonotonic(bio.ch4_bruto_nm3_ano);
    expectMonotonic(bio.ch4_recuperavel_nm3_ano);
    expectMonotonic(bio.biogas_bruto_nm3_ano);
    expectMonotonic(bio.energia_quimica_bruta_mwh_ano);
    expectMonotonic(bio.rotasUsoFinal.eletrica.geracao_mwh_ano);
    expectMonotonic(bio.rotasUsoFinal.eletrica.potencia_instalavel_kw);
    expectMonotonic(bio.rotasUsoFinal.chp.energia_total_mwh_ano);
    expectMonotonic(bio.rotasUsoFinal.termica.botijoes_glp_p13_ano);
    expectMonotonic(bio.rotasUsoFinal.termica.lenha_poupada_m3_ano);
    expectMonotonic(bio.rotasUsoFinal.biometano.volume_nm3_ano);
    expectMonotonic(bio.balancoAmbiental.mitigacao_substituicao_glp_tco2_ano);
    expectMonotonic(bio.balancoAmbiental.mitigacao_substituicao_sin_tco2_ano);
    expectMonotonic(bio.balancoAmbiental.mitigacao_ch4_manejo_tco2e_ano);

    const solida = calcSimulacaoBiomassaSolida({
      areaNativaHa: 8000,
      fracaoManejo: 0.2,
      produtividadeNativa: 2.1,
      tecnologiaId: "gasificacao_ice",
    })!;

    for (const tec of solida.comparativoTecnologias) {
      expectMonotonic(tec.geracao_eletrica_mwh_ano);
      expectMonotonic(tec.potencia_eletrica_kw);
      expectMonotonic(tec.calor_util_mwh_ano);
      expectMonotonic(tec.energia_util_total_mwh_ano);
    }
  });

  it("Guarda 3 (Neutralidade ΔIPSE = 0): simulações bioenergéticas não alteram IPSE nem PEL oficiais", () => {
    const quixada = municipiosReais.find((m) => m.codigoIBGE === "2311306")!;
    const ipseAntes = quixada.IPSE;
    const pelAntes = quixada.PEL;
    const recalcAntes = calcIPSE(quixada.PEL, quixada.IVS_star);

    calcSimulacaoBiogas({
      rebanho: quixada.pecuaria_ppm,
      fatorColeta: 0.3,
      eficienciaBiodigestor: 0.7,
    });
    calcSimulacaoBiomassaSolida({
      areaNativaHa: quixada.area_nativa_ha,
      fracaoManejo: 0.2,
      produtividadeNativa: 2.1,
      areaSafHa: quixada.area_saf_ha,
      tecnologiaId: "chp_biomassa",
    });

    expect(quixada.IPSE).toBe(ipseAntes);
    expect(quixada.PEL).toBe(pelAntes);
    expect(calcIPSE(quixada.PEL, quixada.IVS_star)).toBe(recalcAntes);
  });

  it("Guarda 4 (Honestidade Climática MCF): pasto seco mitiga < 5% de CH4 basal frente a esterqueira líquida", () => {
    const rebanho = { bovino: 200, suino: 100, caprino: 50, ovino: 50 };
    const pasto = calcSimulacaoBiogas({
      rebanho,
      fatorColeta: 0.5,
      eficienciaBiodigestor: 0.65,
      manejoBase: "pasto_seco",
    })!;
    const lagoa = calcSimulacaoBiogas({
      rebanho,
      fatorColeta: 0.5,
      eficienciaBiodigestor: 0.65,
      manejoBase: "esterqueira_liquida",
    })!;

    expect(pasto.balancoAmbiental.mitigacao_ch4_manejo_tco2e_ano.tipico).toBeLessThan(
      lagoa.balancoAmbiental.mitigacao_ch4_manejo_tco2e_ano.tipico * 0.05
    );
  });

  it("Guarda 5 (Proveniência 100% e Proibição de Termos Especulativos/Populistas)", () => {
    const confirmados = TODOS_PARAMETROS_BIOENERGIA.filter((p) => p.status === "CONFIRMADO");
    expect(confirmados.length).toBeGreaterThanOrEqual(30);

    for (const item of confirmados) {
      expect(item.referencia.trim().length).toBeGreaterThan(0);
      expect(item.doi_url).toMatch(/^https?:\/\//);
      expect(item.data_acesso.trim().length).toBeGreaterThan(0);
    }

    const arquivos = [
      path.resolve(process.cwd(), "src/lib/calcBioenergia.ts"),
      path.resolve(process.cwd(), "src/lib/exportBioenergia.ts"),
      path.resolve(process.cwd(), "src/data/bioenergiaParametrosData.ts"),
      path.resolve(process.cwd(), "src/pages/SimuladorBioenergia.tsx"),
      path.resolve(process.cwd(), "src/components/bioenergia/BiogasPanel.tsx"),
      path.resolve(process.cwd(), "src/components/bioenergia/BiomassaSolidaPanel.tsx"),
    ];

    const termosProibidos = [
      /\bLCOE\b/i,
      /\bLCOH\b/i,
      /R\$\s*\/\s*(kWh|MWh|kg)/i,
      /custo\s+nivelado/i,
      /\bpayback\b/i,
      /abastece\s+\d+\s*(carros|ve[íi]culos|autom[óo]veis|casas|resid[êe]ncias|fam[íi]lias)/i,
      /energia\s+para\s+\d+\s*(casas|resid[êe]ncias|fam[íi]lias)/i,
    ];

    for (const arq of arquivos) {
      const conteudo = fs.readFileSync(arq, "utf-8");
      for (const regex of termosProibidos) {
        expect(regex.test(conteudo)).toBe(false);
      }
    }

    const pageSource = fs.readFileSync(
      path.resolve(process.cwd(), "src/pages/SimuladorBioenergia.tsx"),
      "utf-8"
    );
    expect(pageSource).toContain("CONSTANTES_BIOENERGIA.AVISO_METODOLOGICO");
  });
});
