/**
 * MÓDULO DE CÁLCULO DE HIDROGÊNIO (H2) — PLATAFORMA PITS
 * Baseado no modelo termodinâmico e estequiométrico formal (docs/CATALOGO_H2.md)
 *
 * Rota A: Gaseificação termoquímica de biomassa lenhosa / resíduos lignocelulósicos
 * Rota B: Reforma a vapor de biogás (BSR) + potencial teórico de biogás por rebanhos (IBGE PPM + IPCC 2019)
 *
 * Regra de Ouro: Proibido inventar dados.
 * Todas as equações obedecem à primeira lei da termodinâmica e limites estequiométricos elementares.
 */

export interface ParametrosFaixa {
  min: number;
  tipico: number;
  max: number;
}

export interface RotaAResult {
  pel_h2_mwh_ano: number;
  massa_h2_kg_ano: number;
  demanda_agua_m3_ano: number;
  eficiencia_conversao_pct: number;
}

export interface RotaBResult {
  pel_h2_mwh_ano: number;
  massa_h2_kg_ano: number;
  demanda_agua_m3_ano: number;
  eficiencia_conversao_pct: number;
}

/** Constantes Físico-Químicas Auditadas (NIST Chemistry WebBook / ISO 6976) */
export const CONSTANTES_H2 = {
  /** Poder Calorífico Inferior do Hidrogênio (MJ/kg) */
  PCI_H2: 120.0,
  /** Poder Calorífico Inferior do Metano (MJ/kg) */
  PCI_CH4: 50.0,
  /** Densidade padrão do metano a 25 °C, 1 atm (kg/Sm³ — NIST; equivale a 0.7168 kg/Nm³ a 0 °C, 1 atm) */
  DENSIDADE_CH4_NM3: 0.657,
  /** Massa molar do Hidrogênio H2 (g/mol) */
  MASSA_MOLAR_H2: 2.016,
  /** Massa molar do Metano CH4 (g/mol) */
  MASSA_MOLAR_CH4: 16.043,
  /** Massa molar do Carbono C (g/mol) */
  MASSA_MOLAR_C: 12.011,
  /** Massa molar do Hidrogênio atômico H (g/mol) */
  MASSA_MOLAR_H: 1.008,
  /** Massa molar do Oxigênio atômico O (g/mol) */
  MASSA_MOLAR_O: 16.000,
  /** Massa molar da Água H2O (g/mol) */
  MASSA_MOLAR_H2O: 18.015,
  /** Razão estequiométrica mínima de água por hidrogênio (kg H2O / kg H2) = 18.015 / 2.016 */
  RAZAO_H2O_H2: 18.015 / 2.016, // ≈ 8.936
  /** Fator de conversão MJ para MWh (1 MWh = 3600 MJ) */
  MJ_POR_MWH: 3600,
} as const;

export interface RebanhoPPMInput {
  bovino: number;
  suino: number;
  caprino: number;
  ovino: number;
}

export interface BiogasEspecieDetalhe {
  especie: string;
  cabecas: number;
  vs_kg_cab_dia: number;
  b0_m3_ch4_kg_vs: number;
  ch4_bruto_nm3_ano: number;
  ch4_recuperavel_nm3_ano: number;
  fonte: string;
}

export interface BiogasRebanhoResult {
  ch4_bruto_nm3_ano: number;
  ch4_recuperavel_nm3_ano: number;
  fator_coleta: number;
  eficiencia_biodigestor: number;
  detalhePorEspecie: BiogasEspecieDetalhe[];
}

/**
 * Parâmetros IPCC (2019 Refinement, Vol. 4, Ch. 10, Tables 10.13A, 10A-5/7/9 & 10.16A — América Latina)
 * VS (kg sólidos voláteis / cabeça / dia) calculado pela taxa por 1.000 kg de massa viva × peso vivo típico LA:
 * - Bovino ("Other Cattle" LA: 8.5 kg VS/1000kg/dia × 330 kg = 2.805 kg VS/cab/dia; B0 = 0.17 m³ CH4/kg VS)
 * - Suíno ("Market Swine" LA: 0.30 kg VS/cab/dia, Table 10A-7; B0 = 0.29 m³ CH4/kg VS)
 * - Ovino ("Sheep" developing/LA: 8.3 kg VS/1000kg/dia × 28 kg = 0.232 kg VS/cab/dia; B0 = 0.13 m³ CH4/kg VS)
 * - Caprino ("Goats" developing/LA: 10.4 kg VS/1000kg/dia × 30 kg = 0.312 kg VS/cab/dia; B0 = 0.13 m³ CH4/kg VS)
 */
export const PARAMETROS_BIOGAS_IPCC_LA = {
  bovino: {
    label: "Bovinos",
    vs_kg_cab_dia: 2.805,
    b0_m3_ch4_kg_vs: 0.17,
    fonte: "IPCC (2019) Vol. 4 Ch. 10 — Tables 10.13A & 10.16A (Other Cattle, América Latina)",
  },
  suino: {
    label: "Suínos",
    vs_kg_cab_dia: 0.30,
    b0_m3_ch4_kg_vs: 0.29,
    fonte: "IPCC (2019) / IPCC (2006) Table 10A-7 (Market Swine, América Latina)",
  },
  caprino: {
    label: "Caprinos",
    vs_kg_cab_dia: 0.312,
    b0_m3_ch4_kg_vs: 0.13,
    fonte: "IPCC (2019) Vol. 4 Ch. 10 — Tables 10.13A & 10.16A (Goats, regiões em desenvolvimento)",
  },
  ovino: {
    label: "Ovinos",
    vs_kg_cab_dia: 0.232,
    b0_m3_ch4_kg_vs: 0.13,
    fonte: "IPCC (2019) Vol. 4 Ch. 10 — Tables 10.13A & 10.16A (Sheep, regiões em desenvolvimento)",
  },
} as const;

/**
 * Calcula o potencial teórico de metano biogênico (Nm³ CH₄/ano) a partir do efetivo real
 * de rebanhos municipais (IBGE PPM) ponderado pelo fator de confinamento/coleta e eficiência de biodigestão.
 */
export function calcBiogasRebanhoPPM(
  rebanho: RebanhoPPMInput | null | undefined,
  fatorColeta = 0.15,
  eficienciaBiodigestor = 0.65
): BiogasRebanhoResult | null {
  if (!rebanho) return null;
  if (fatorColeta < 0 || fatorColeta > 1 || eficienciaBiodigestor < 0 || eficienciaBiodigestor > 1) {
    return null;
  }

  const keys: (keyof RebanhoPPMInput)[] = ["bovino", "suino", "caprino", "ovino"];
  const detalhePorEspecie: BiogasEspecieDetalhe[] = keys.map((k) => {
    const cab = Math.max(0, rebanho[k] || 0);
    const p = PARAMETROS_BIOGAS_IPCC_LA[k];
    const ch4Bruto = cab * p.vs_kg_cab_dia * 365 * p.b0_m3_ch4_kg_vs;
    const ch4Rec = ch4Bruto * fatorColeta * eficienciaBiodigestor;
    return {
      especie: p.label,
      cabecas: cab,
      vs_kg_cab_dia: p.vs_kg_cab_dia,
      b0_m3_ch4_kg_vs: p.b0_m3_ch4_kg_vs,
      ch4_bruto_nm3_ano: Math.round(ch4Bruto),
      ch4_recuperavel_nm3_ano: Math.round(ch4Rec),
      fonte: p.fonte,
    };
  });

  const ch4_bruto_nm3_ano = detalhePorEspecie.reduce((s, d) => s + d.ch4_bruto_nm3_ano, 0);
  const ch4_recuperavel_nm3_ano = detalhePorEspecie.reduce((s, d) => s + d.ch4_recuperavel_nm3_ano, 0);

  return {
    ch4_bruto_nm3_ano,
    ch4_recuperavel_nm3_ano,
    fator_coleta: fatorColeta,
    eficiencia_biodigestor: eficienciaBiodigestor,
    detalhePorEspecie,
  };
}

/**
 * Calcula o limite estequiométrico máximo teórico da Rota A (kg H2 / kg biomassa seca).
 * Fórmula empírica da biomassa: CH_m O_n
 * Reação com WGS total: CH_m O_n + (2 - n) H2O -> CO2 + (2 - n + m/2) H2
 */
export function limiteEstequiometricoRotaA(C_pct: number, H_pct: number, O_pct: number): number {
  if (C_pct <= 0 || H_pct < 0 || O_pct < 0 || isNaN(C_pct) || isNaN(H_pct) || isNaN(O_pct)) {
    return 0;
  }
  const m = (H_pct / CONSTANTES_H2.MASSA_MOLAR_H) / (C_pct / CONSTANTES_H2.MASSA_MOLAR_C);
  const n = (O_pct / CONSTANTES_H2.MASSA_MOLAR_O) / (C_pct / CONSTANTES_H2.MASSA_MOLAR_C);

  const Y_mol = 2 - n + m / 2;
  if (Y_mol <= 0) return 0;

  const M = CONSTANTES_H2.MASSA_MOLAR_C + CONSTANTES_H2.MASSA_MOLAR_H * m + CONSTANTES_H2.MASSA_MOLAR_O * n;
  return (Y_mol * CONSTANTES_H2.MASSA_MOLAR_H2) / M;
}

/**
 * Retorna o limite estequiométrico máximo da Rota B:
 * CH4 + 2 H2O -> CO2 + 4 H2 -> 4.0 mol H2 / mol CH4.
 */
export function limiteEstequiometricoRotaB(): number {
  return 4.0;
}

/**
 * Calcula o potencial de H2 da Rota A (Gaseificação de biomassa sólida).
 */
export function calcRotaA(
  areaHa: number | null | undefined,
  Y_i: number,
  f_i: number,
  u_i: number,
  y_H2: number,
  pci_biomassa: number
): RotaAResult | null {
  if (
    areaHa === null || areaHa === undefined || isNaN(areaHa) || areaHa <= 0 ||
    isNaN(Y_i) || Y_i <= 0 ||
    isNaN(f_i) || f_i <= 0 || f_i > 1 ||
    isNaN(u_i) || u_i < 0 || u_i >= 1 ||
    isNaN(y_H2) || y_H2 <= 0 ||
    isNaN(pci_biomassa) || pci_biomassa <= 0
  ) {
    return null;
  }

  // Massa de biomassa seca disponível (kg/ano)
  const massaBiomassaSeca_kg = areaHa * Y_i * f_i * 1000 * (1 - u_i);

  // Massa de H2 gerada (kg/ano)
  const massa_h2_kg_ano = massaBiomassaSeca_kg * y_H2;

  // Potencial Energético Local em H2 (MWh PCI/ano)
  const pel_h2_mwh_ano = (massa_h2_kg_ano * CONSTANTES_H2.PCI_H2) / CONSTANTES_H2.MJ_POR_MWH;

  // Demanda mínima estequiométrica de água de reação (m³/ano)
  const demanda_agua_m3_ano = (massa_h2_kg_ano * CONSTANTES_H2.RAZAO_H2O_H2) / 1000;

  // Eficiência de conversão térmica (%)
  const eficiencia_conversao_pct = ((y_H2 * CONSTANTES_H2.PCI_H2) / pci_biomassa) * 100;

  return {
    pel_h2_mwh_ano: Number(pel_h2_mwh_ano.toFixed(2)),
    massa_h2_kg_ano: Number(massa_h2_kg_ano.toFixed(1)),
    demanda_agua_m3_ano: Number(demanda_agua_m3_ano.toFixed(2)),
    eficiencia_conversao_pct: Number(eficiencia_conversao_pct.toFixed(2)),
  };
}

/**
 * Calcula o potencial de H2 da Rota B (Reforma a vapor de biogás / metano biogênico).
 */
export function calcRotaB(
  volumeCH4_Nm3: number | null | undefined,
  rendimento_mol: number,
  perda_psa: number
): RotaBResult | null {
  if (
    volumeCH4_Nm3 === null || volumeCH4_Nm3 === undefined || isNaN(volumeCH4_Nm3) || volumeCH4_Nm3 <= 0 ||
    isNaN(rendimento_mol) || rendimento_mol <= 0 || rendimento_mol > limiteEstequiometricoRotaB() ||
    isNaN(perda_psa) || perda_psa < 0 || perda_psa >= 1
  ) {
    return null;
  }

  const massa_ch4_kg = volumeCH4_Nm3 * CONSTANTES_H2.DENSIDADE_CH4_NM3;
  const massa_h2_bruto = massa_ch4_kg * rendimento_mol * (CONSTANTES_H2.MASSA_MOLAR_H2 / CONSTANTES_H2.MASSA_MOLAR_CH4);
  const massa_h2_kg_ano = massa_h2_bruto * (1 - perda_psa);
  const pel_h2_mwh_ano = (massa_h2_kg_ano * CONSTANTES_H2.PCI_H2) / CONSTANTES_H2.MJ_POR_MWH;
  const demanda_agua_m3_ano = (massa_h2_kg_ano * CONSTANTES_H2.RAZAO_H2O_H2) / 1000;
  const eficiencia_conversao_pct = ((massa_h2_kg_ano * CONSTANTES_H2.PCI_H2) / (massa_ch4_kg * CONSTANTES_H2.PCI_CH4)) * 100;

  return {
    pel_h2_mwh_ano: Number(pel_h2_mwh_ano.toFixed(2)),
    massa_h2_kg_ano: Number(massa_h2_kg_ano.toFixed(1)),
    demanda_agua_m3_ano: Number(demanda_agua_m3_ano.toFixed(2)),
    eficiencia_conversao_pct: Number(eficiencia_conversao_pct.toFixed(2)),
  };
}
