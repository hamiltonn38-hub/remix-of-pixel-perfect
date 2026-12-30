/**
 * EXPORTAÇÃO DE CENÁRIOS BIOENERGÉTICOS (CSV & JSON) — PLATAFORMA PITS
 * Garante proveniência integral, aviso metodológico obrigatório e neutralidade ΔIPSE = 0.
 */

import {
  CONSTANTES_BIOENERGIA,
  type BiogasSimulacaoOutput,
  type BiomassaSolidaOutput,
} from "@/lib/calcBioenergia";
import { TECNOLOGIAS_BIOMASSA_SOLIDA } from "@/data/bioenergiaParametrosData";

export interface BiogasExportMeta {
  escala: "municipal" | "local";
  municipio: string;
  codigoIBGE?: string;
  manejoBase: string;
  incluirGalinaceos: boolean;
  codigestaoPalmaHa: number;
}

export interface BiomassaExportMeta {
  escala: "municipal" | "local";
  municipio: string;
  codigoIBGE?: string;
  areaNativaHa: number;
  fracaoManejo: number;
  produtividadeNativa: number;
  areaSafHa: number;
  pciMJkg: number;
}

function escapeCSV(value: string | number): string {
  const s = String(value);
  return `"${s.replace(/"/g, '""')}"`;
}

function toCSV(rows: (string | number)[][]): string {
  return rows.map((r) => r.map(escapeCSV).join(",")).join("\n");
}

export function buildBiogasScenarioCSV(
  meta: BiogasExportMeta,
  res: BiogasSimulacaoOutput
): string {
  const r = res.rotasUsoFinal;
  const amb = res.balancoAmbiental;
  const dim = res.dimensionamento;

  const rows: (string | number)[][] = [
    ["Categoria", "Indicador", "Conservador", "Típico", "Otimista", "Unidade", "Fonte / Observação"],
    [
      "Metadados",
      "Plataforma",
      "",
      "Plataforma de Inteligência Territorial Socioenergética (PITS)",
      "",
      "",
      "Framework HAMILTON • PITS Caatinga",
    ],
    [
      "Metadados",
      "Escala de Simulação",
      "",
      meta.escala === "municipal"
        ? `Escala Municipal — ${meta.municipio}`
        : `Escala Local — Propriedade / Cooperativa (Ref. ${meta.municipio})`,
      "",
      "",
      meta.codigoIBGE ? `Código IBGE: ${meta.codigoIBGE}` : "Parâmetros locais editáveis pelo usuário",
    ],
    [
      "Metadados",
      "Aviso Metodológico Obrigatório",
      "",
      CONSTANTES_BIOENERGIA.AVISO_METODOLOGICO,
      "",
      "",
      "Regra de integridade PITS",
    ],
    [
      "Metadados",
      "Neutralidade no IPSE",
      "",
      "ΔIPSE = 0",
      "",
      "adimensional",
      "Módulo satélite não altera IPSE/PEL/IVS oficiais",
    ],
    [
      "Parâmetros",
      "Fator de Coleta / Eficiência Biodigestor / CH4",
      "",
      `${(res.fator_coleta * 100).toFixed(0)}% / ${(res.eficiencia_biodigestor * 100).toFixed(0)}% / ${(res.fracao_ch4_biogas * 100).toFixed(0)}%`,
      "",
      "fração",
      `Galináceos: ${meta.incluirGalinaceos ? "Sim" : "Não"} | Palma co-digestão: ${meta.codigestaoPalmaHa} ha`,
    ],
    [
      "Produção Primária",
      "CH4 Recuperável",
      res.ch4_recuperavel_nm3_ano.min,
      res.ch4_recuperavel_nm3_ano.tipico,
      res.ch4_recuperavel_nm3_ano.max,
      "Nm³ CH4/ano",
      "IPCC (2019) Vol. 4 Ch. 10 + IBGE PPM / Local",
    ],
    [
      "Produção Primária",
      "Biogás Bruto Anual",
      res.biogas_bruto_nm3_ano.min,
      res.biogas_bruto_nm3_ano.tipico,
      res.biogas_bruto_nm3_ano.max,
      "Nm³/ano",
      `Fração CH4 = ${(res.fracao_ch4_biogas * 100).toFixed(0)}% (CIBiogás / IEA Task 37)`,
    ],
    [
      "Produção Primária",
      "Energia Química Primária",
      res.energia_quimica_bruta_mwh_ano.min,
      res.energia_quimica_bruta_mwh_ano.tipico,
      res.energia_quimica_bruta_mwh_ano.max,
      "MWh/ano",
      "ISO 6976:2016 (PCI CH4 = 35,8 MJ/Nm³ a 0 °C, 1 atm)",
    ],
    [
      "Dimensionamento",
      "Volume Útil do Biodigestor",
      dim.volume_util_m3,
      dim.volume_util_m3,
      dim.volume_util_m3,
      "m³",
      `TRH = ${dim.trh_dias} dias | TS alvo = ${dim.ts_alvo_pct}% (ASABE D384.2 / EMBRAPA)`,
    ],
    [
      "Dimensionamento",
      "Demanda de Água de Diluição",
      dim.demanda_agua_diluicao_m3_ano,
      dim.demanda_agua_diluicao_m3_ano,
      dim.demanda_agua_diluicao_m3_ano,
      "m³/ano",
      `Vazão diária: ${dim.demanda_agua_diluicao_m3_dia} m³/dia (balanço de Sólidos Totais)`,
    ],
    [
      "Dimensionamento",
      "Produção de Biofertilizante",
      dim.biofertilizante_m3_ano,
      dim.biofertilizante_m3_ano,
      dim.biofertilizante_m3_ano,
      "m³/ano",
      "96% do volume afluente (descontando massa convertida em gás)",
    ],
    [
      "Rota 1 (Alternativa)",
      "Eletricidade — Motogerador Otto",
      r.eletrica.geracao_mwh_ano.min,
      r.eletrica.geracao_mwh_ano.tipico,
      r.eletrica.geracao_mwh_ano.max,
      "MWh_e/ano",
      "Rotas alternativas sobre 100% do biogás — NÃO SOMAR ENTRE SI (CIBiogás / IEA Task 37)",
    ],
    [
      "Rota 1 (Alternativa)",
      "Potência Elétrica Instalável (FC 75–85%)",
      r.eletrica.potencia_instalavel_kw.min,
      r.eletrica.potencia_instalavel_kw.tipico,
      r.eletrica.potencia_instalavel_kw.max,
      "kW_e",
      `Escala ref. EPE-CE: ~${r.eletrica.domicilios_ref_epe_ce.tipico} domicílios (132,46 kWh/mês)`,
    ],
    [
      "Rota 2 (Alternativa)",
      "Cogeração CHP (Elétrica + Calor Útil)",
      r.chp.energia_total_mwh_ano.min,
      r.chp.energia_total_mwh_ano.tipico,
      r.chp.energia_total_mwh_ano.max,
      "MWh/ano",
      `Eficiência total ${r.chp.eficiencia_total_pct.min}%–${r.chp.eficiencia_total_pct.max}% (≤ 85%)`,
    ],
    [
      "Rota 3 (Alternativa)",
      "Uso Térmico — Equivalência Botijões GLP P13",
      r.termica.botijoes_glp_p13_ano.min,
      r.termica.botijoes_glp_p13_ano.tipico,
      r.termica.botijoes_glp_p13_ano.max,
      "botijões P13/ano",
      "EPE BEN (PCI GLP = 46,47 MJ/kg; 13 kg = 604,11 MJ)",
    ],
    [
      "Rota 3 (Alternativa)",
      "Uso Térmico — Lenha Caatinga Poupada",
      r.termica.lenha_poupada_m3_ano.min,
      r.termica.lenha_poupada_m3_ano.tipico,
      r.termica.lenha_poupada_m3_ano.max,
      "m³/ano",
      `Estoque eq. IFN-CE (34,5 t/ha): ${r.termica.area_estoque_caatinga_equivalente_ha.tipico} ha`,
    ],
    [
      "Rota 4 (Alternativa)",
      "Biometano Purificado (ANP 886)",
      r.biometano.volume_nm3_ano.min,
      r.biometano.volume_nm3_ano.tipico,
      r.biometano.volume_nm3_ano.max,
      "Nm³/ano",
      `Recuperação ${r.biometano.recuperacao_pct.min}%–${r.biometano.recuperacao_pct.max}% (Res. ANP 886/2022)`,
    ],
    [
      "Balanço Ambiental",
      "Mitigação por Substituição de GLP",
      amb.mitigacao_substituicao_glp_tco2_ano.min,
      amb.mitigacao_substituicao_glp_tco2_ano.tipico,
      amb.mitigacao_substituicao_glp_tco2_ano.max,
      "tCO2/ano",
      "IPCC (2006) Vol. 2 Ch. 2 Table 2.2 (63,1 kg CO2/GJ)",
    ],
    [
      "Balanço Ambiental",
      "Mitigação por Substituição Elétrica SIN",
      amb.mitigacao_substituicao_sin_tco2_ano.min,
      amb.mitigacao_substituicao_sin_tco2_ano.tipico,
      amb.mitigacao_substituicao_sin_tco2_ano.max,
      "tCO2/ano",
      "MCTI SIRENE 2025 (0,020–0,040 tCO2/MWh)",
    ],
    [
      "Balanço Ambiental",
      `Captura de CH4 no Manejo Base (${meta.manejoBase})`,
      amb.mitigacao_ch4_manejo_tco2e_ano.min,
      amb.mitigacao_ch4_manejo_tco2e_ano.tipico,
      amb.mitigacao_ch4_manejo_tco2e_ano.max,
      "tCO2e/ano",
      "IPCC (2019) Table 10.17 (MCF explícito) + IPCC AR6 GWP100 = 27,0",
    ],
  ];

  return toCSV(rows);
}

export function buildBiomassaScenarioCSV(
  meta: BiomassaExportMeta,
  res: BiomassaSolidaOutput
): string {
  const rows: (string | number)[][] = [
    ["Categoria", "Indicador", "Conservador", "Típico", "Otimista", "Unidade", "Fonte / Observação"],
    [
      "Metadados",
      "Plataforma",
      "",
      "Plataforma de Inteligência Territorial Socioenergética (PITS)",
      "",
      "",
      "Framework HAMILTON • PITS Caatinga",
    ],
    [
      "Metadados",
      "Escala de Simulação",
      "",
      meta.escala === "municipal"
        ? `Escala Municipal — ${meta.municipio}`
        : `Escala Local — Propriedade / Cooperativa (Ref. ${meta.municipio})`,
      "",
      "",
      meta.codigoIBGE ? `Código IBGE: ${meta.codigoIBGE}` : "Parâmetros locais editáveis pelo usuário",
    ],
    [
      "Metadados",
      "Aviso Metodológico Obrigatório",
      "",
      CONSTANTES_BIOENERGIA.AVISO_METODOLOGICO,
      "",
      "",
      "Regra de integridade PITS",
    ],
    [
      "Metadados",
      "Neutralidade no IPSE",
      "",
      "ΔIPSE = 0",
      "",
      "adimensional",
      "Módulo satélite não altera IPSE/PEL/IVS oficiais",
    ],
    [
      "Biomassa Primária",
      "Biomassa Seca Total (PMFS + SAF)",
      res.biomassa_total_seca_t_ano,
      res.biomassa_total_seca_t_ano,
      res.biomassa_total_seca_t_ano,
      "t MS/ano",
      `Nativa: ${res.biomassa_nativa_seca_t_ano} t (${meta.areaNativaHa} ha, f=${meta.fracaoManejo}, Y=${meta.produtividadeNativa}) | SAF: ${res.biomassa_saf_seca_t_ano} t (${meta.areaSafHa} ha)`,
    ],
    [
      "Biomassa Primária",
      "Energia Química Primária",
      res.energia_quimica_primaria_mwh_ano,
      res.energia_quimica_primaria_mwh_ano,
      res.energia_quimica_primaria_mwh_ano,
      "MWh/ano",
      `${res.energia_quimica_primaria_gj_ano} GJ/ano (PCI = ${meta.pciMJkg} MJ/kg)`,
    ],
  ];

  for (const row of res.comparativoTecnologias) {
    const tecMeta = TECNOLOGIAS_BIOMASSA_SOLIDA.find((t) => t.id === row.tecnologiaId);
    rows.push([
      "Tecnologia Comparada",
      `${row.nome} — Energia Útil Total`,
      row.energia_util_total_mwh_ano.min,
      row.energia_util_total_mwh_ano.tipico,
      row.energia_util_total_mwh_ano.max,
      "MWh/ano",
      `Elétrica típica: ${row.geracao_eletrica_mwh_ano.tipico} MWh (${row.potencia_eletrica_kw.tipico} kW_e) | η_total: ${row.eficiencia_total_pct.tipico}% | ${tecMeta?.referencia ?? "IEA/IRENA"}`,
    ]);
  }

  return toCSV(rows);
}

export function buildBioenergiaScenarioJSON(
  tipo: "biogas" | "biomassa_solida",
  meta: object,
  resultado: object
): string {
  return JSON.stringify(
    {
      plataforma: "Plataforma de Inteligência Territorial Socioenergética (PITS)",
      avisoMetodologico: CONSTANTES_BIOENERGIA.AVISO_METODOLOGICO,
      deltaIPSE: 0,
      tipo,
      geradoEm: new Date().toISOString(),
      meta,
      resultado,
    },
    null,
    2
  );
}

export function downloadTextFile(content: string, filename: string, mimeType: string): void {
  const payload = mimeType.includes("text/csv") ? "\uFEFF" + content : content;
  const blob = new Blob([payload], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
