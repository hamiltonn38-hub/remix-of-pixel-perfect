import { describe, it, expect } from "vitest";
import { calcProjecaoSimulada, DEFAULT_CENARIO_VARS } from "@/lib/calcSimulador";
import { municipiosReais } from "@/data/municipiosData";

describe("Simulador Físico de Cenários — calcSimulador.ts", () => {
  const minIPSE = Math.min(...municipiosReais.map((m) => m.IPSE));
  const maxIPSE = Math.max(...municipiosReais.map((m) => m.IPSE));

  it("Juazeiro do Norte (último no ranking Min-Max) NÃO deve ficar travado em 0,000 sob intervenções", () => {
    const juazeiro = municipiosReais.find((m) => m.municipio === "Juazeiro do Norte")!;
    const proj = calcProjecaoSimulada(juazeiro, DEFAULT_CENARIO_VARS, 10, 2026, {
      refMinIPSE: minIPSE,
      refMaxIPSE: maxIPSE,
    });
    const ultimo = proj[proj.length - 1];
    expect(ultimo.base).toBe(0);
    expect(ultimo.simulado).toBeGreaterThan(0);
    expect(ultimo.pelSimuladoGJ).toBeGreaterThan(ultimo.pelBaseGJ);
    expect(ultimo.ivsSimulado).toBeLessThan(ultimo.ivsBase);
  });

  it("slider de substituição de lenha deve atuar diretamente sobre o PEVS real do município", () => {
    const caninde = municipiosReais.find((m) => m.municipio === "Canindé")!;
    const semLenha = calcProjecaoSimulada(
      caninde,
      { ...DEFAULT_CENARIO_VARS, reducaoLenha_pct: 0 },
      10,
      2026,
      { refMinIPSE: minIPSE, refMaxIPSE: maxIPSE }
    );
    const comLenha = calcProjecaoSimulada(
      caninde,
      { ...DEFAULT_CENARIO_VARS, reducaoLenha_pct: 50 },
      10,
      2026,
      { refMinIPSE: minIPSE, refMaxIPSE: maxIPSE }
    );
    expect(comLenha[10].lenhaPoupadaM3Ano).toBeCloseTo(caninde.lenha_pevs_m3_ano * 0.5, 0);
    expect(comLenha[10].areaPoupadaLenhaHaAno).toBeGreaterThan(0);
    expect(semLenha[10].lenhaPoupadaM3Ano).toBe(0);
  });

  it("área nativa simulada nunca pode ultrapassar a área total do município", () => {
    const juazeiro = municipiosReais.find((m) => m.municipio === "Juazeiro do Norte")!;
    const proj = calcProjecaoSimulada(
      juazeiro,
      { ...DEFAULT_CENARIO_VARS, reflorestamento_ha_ano: 500, safs_ha_ano: 300 },
      20,
      2026,
      { refMinIPSE: minIPSE, refMaxIPSE: maxIPSE }
    );
    const areaTotalHa = juazeiro.area_km2 * 100;
    for (const p of proj) {
      expect(p.areaNativaSimuladaHa).toBeLessThanOrEqual(areaTotalHa + 0.1);
    }
  });
});
