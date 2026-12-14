import { describe, it, expect } from "vitest";
import { gerarDiagnosticoMunicipal, identificarGargaloIVS } from "@/lib/diagnostico";
import { municipiosReais } from "@/data/municipiosData";

describe("Motor de Diagnóstico e Planejamento — diagnostico.ts", () => {
  it("deve identificar corretamente o principal gargalo do IVS (esgoto em Quixadá e Cascavel)", () => {
    const quixada = municipiosReais.find((m) => m.municipio === "Quixadá")!;
    const cascavel = municipiosReais.find((m) => m.municipio === "Cascavel")!;
    expect(identificarGargaloIVS(quixada).dimensao).toBe("esgoto");
    expect(identificarGargaloIVS(cascavel).dimensao).toBe("esgoto");
  });

  it("municípios com série INMET 2024 < 80% de completude devem ter precipitacao_anual_mm = null e gerar alerta de lacuna", () => {
    const cascavel = municipiosReais.find((m) => m.municipio === "Cascavel")!;
    expect(cascavel.clima_2024_valida).toBe(false);
    expect(cascavel.precipitacao_anual_mm).toBeNull();

    const diag = gerarDiagnosticoMunicipal(cascavel, municipiosReais, "inclusao");
    expect(diag.prioridades.some((p) => p.id === "lacuna-inmet")).toBe(true);
    expect(diag.resumoExecutivo).toContain("Cascavel");
  });

  it("Quixadá (95,9% de horas válidas em 2024) deve manter precipitacao_anual_mm válida", () => {
    const quixada = municipiosReais.find((m) => m.municipio === "Quixadá")!;
    expect(quixada.clima_2024_valida).toBe(true);
    expect(quixada.precipitacao_anual_mm).toBe(977.2);
  });
});
