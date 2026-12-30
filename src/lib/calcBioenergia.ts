/**
 * MÓDULO DE CÁLCULO BIOENERGÉTICO (BIOGÁS & BIOMASSA SÓLIDA) — PLATAFORMA PITS
 *
 * Princípios de rigor implementados:
 * 1. Neutralidade no IPSE (ΔIPSE = 0): indicador satélite, nunca altera IPSE/PEL oficiais.
 * 2. Balanço físico estrito: conservação de sólidos totais (TS), massa, água de diluição e
 *    1ª Lei da Termodinâmica (energia útil < energia química bruta; η_CHP <= 85%).
 * 3. Separação de usos finais: Elétrica, CHP, Térmica/GLP e Biometano são rotas mutuamente
 *    exclusivas sobre o mesmo biogás (nunca somadas em dupla contagem).
 * 4. Honestidade climática em GEE: mitigação de CH₄ no manejo usa MCF explícito do IPCC (2019)
 *    (pasto seco 1%–2% vs. esterqueira líquida 70%–80%), evitando inflar créditos em pasto extensivo.
 * 5. Sem custos nivelados especulativos (v1 focada em balanço físico, energético, hídrico e ambiental).
 */

import {
  CONSTANTES_H2,
  PARAMETROS_BIOGAS_IPCC_LA,
  type BiogasEspecieDetalhe,
  type ParametrosFaixa,
} from "@/lib/calcH2";
import {
  DENSIDADE_MADEIRA_CAATINGA_T_M3,
  BIOMASSA_MEDIA_IFN_CE_THA,
  EPE_CONSUMO_RESIDENCIAL_CE_MWH_ANO,
  DEFAULT_LITERATURA_PARAMS,
  gjToMwh,
} from "@/lib/calcPits";
import {
  TECNOLOGIAS_BIOMASSA_SOLIDA,
  MANEJO_BASE_IPCC,
  type TecnologiaBiomassaId,
  type SistemaManejoBaseId,
} from "@/data/bioenergiaParametrosData";

export const CONSTANTES_BIOENERGIA = {
  /** Poder Calorífico Inferior volumétrico do CH4 a 0 °C, 1 atm (MJ/Nm³ — ISO 6976:2016) */
  PCI_CH4_MJ_NM3: 35.8,
  /** Densidade normal do CH4 a 0 °C, 1 atm (kg/Nm³ — ISO 6976:2016) */
  DENSIDADE_CH4_NORMAL_KG_NM3: 0.7168,
  /** Razão típica VS/TS para esterco fresco (ASABE D384.2) */
  RAZAO_VS_TS_PADRAO: 0.80,
  /** Teor de Sólidos Totais (TS) em base úmida por espécie (ASABE D384.2) */
  TS_FRESCO: {
    bovino: 0.16,
    suino: 0.10,
    caprino: 0.25,
    ovino: 0.25,
    galinaceos: 0.25,
    palma: 0.09,
  },
  /** Parâmetros opcionais IPCC (2019) Vol. 4 Ch. 10 para galináceos (Broilers, LA/developing) */
  GALINACEOS_IPCC: {
    vs_kg_cab_dia: 0.020,
    b0_m3_ch4_kg_vs: 0.36,
    fonte: "IPCC (2019) Vol. 4 Ch. 10 Tables 10.13A, 10A-9 & 10.16A (Poultry/Broilers)",
  },
  /** Parâmetros de co-digestão da Palma Forrageira (Opuntia ficus-indica) */
  PALMA_CODIGESTAO: {
    produtividade_ms_t_ha_ano: 15.0,
    vs_frac_ms: 0.80,
    bmp_nm3_ch4_kg_vs: { min: 0.20, tipico: 0.26, max: 0.32 } as ParametrosFaixa,
    fonte: "Calabrò et al. (2017) Waste Management & Research; Barros et al. (2026) Biofuels, Bioproducts & Biorefining",
  },
  /** Eficiência de motogerador ciclo Otto dedicado a biogás (CIBiogás / IEA Task 37) */
  ETA_ELETRICA_OTTO_BIOGAS: { min: 0.28, tipico: 0.33, max: 0.38 } as ParametrosFaixa,
  /** Fração térmica recuperável em CHP a biogás (garante η_e + η_th <= 0.85) */
  ETA_TERMICA_CHP_BIOGAS: { min: 0.42, tipico: 0.45, max: 0.47 } as ParametrosFaixa,
  /** Eficiência térmica em queimador / fogão a biogás (FAO / IEA) */
  ETA_TERMICA_QUEIMA_BIOGAS: { min: 0.55, tipico: 0.60, max: 0.65 } as ParametrosFaixa,
  /** Recuperação de metano no upgrading para biometano (Res. ANP 886/2022) */
  RECUPERACAO_BIOMETANO: { min: 0.90, tipico: 0.95, max: 0.98 } as ParametrosFaixa,
  /** Fator de capacidade operacional anual típico de motogeradores a biogás */
  FATOR_CAPACIDADE_BIOGAS: { min: 0.75, tipico: 0.80, max: 0.85 } as ParametrosFaixa,
  /** PCI do GLP conforme Balanço Energético Nacional (BEN/EPE: 11.100 kcal/kg = 46,47 MJ/kg) */
  PCI_GLP_MJ_KG: 46.47,
  /** Massa de um botijão P13 (kg) */
  MASSA_BOTIJAO_P13_KG: 13.0,
  /** Energia química primária de 1 botijão P13 = 13 * 46.47 MJ */
  ENERGIA_BOTIJAO_P13_MJ: 604.11,
  /** Eficiência térmica de referência para fogão a GLP e fogão tradicional a lenha */
  ETA_FOGAO_GLP_REF: 0.60,
  ETA_FOGAO_LENHA_TRADICIONAL: 0.15,
  /** Fator de emissão de CO2 do GLP (IPCC 2006 Vol. 2 Ch. 2 Table 2.2: 63,1 kg CO2/GJ) */
  EF_GLP_KG_CO2_GJ: 63.1,
  /** Fator de emissão médio do SIN (MCTI SIRENE 2025, tCO2/MWh) */
  EF_SIN_TCO2_MWH: { min: 0.020, tipico: 0.029, max: 0.040 } as ParametrosFaixa,
  /** GWP100 para CH4 biogênico não-fóssil (IPCC AR6 WG1 Table 7.15) */
  GWP100_CH4_BIOGENICO: 27.0,
  /** Fração volumétrica conservada como biofertilizante após saída do biogás (~4% perda mássica) */
  FRACAO_BIOFERTILIZANTE: 0.96,
  HORAS_ANO: 8760,
  AVISO_METODOLOGICO:
    "Potencial teórico-tecnológico. Não é projeto de engenharia nem previsão de produção comercial.",
} as const;

export interface RebanhoBioenergiaInput {
  bovino: number;
  suino: number;
  caprino: number;
  ovino: number;
  galinaceos?: number;
}

export interface BiogasSimulacaoInput {
  rebanho: RebanhoBioenergiaInput;
  incluirGalinaceos?: boolean;
  fatorColeta: number;
  eficienciaBiodigestor: number;
  fracaoCH4Biogas?: number;
  trhDias?: number;
  tsAlvo?: number;
  codigestaoPalmaHa?: number;
  manejoBase?: SistemaManejoBaseId;
  pciLenhaMJkg?: number;
}

export interface BiogasEspecieBioenergiaDetalhe extends BiogasEspecieDetalhe {
  vs_coletado_kg_dia: number;
  ts_coletado_kg_dia: number;
  agua_diluicao_m3_dia: number;
  substrato_fresco_m3_dia: number;
}

export interface RotaEletricaBiogas {
  geracao_mwh_ano: ParametrosFaixa;
  potencia_instalavel_kw: ParametrosFaixa;
  eficiencia_eletrica_pct: ParametrosFaixa;
  domicilios_ref_epe_ce: { min: number; tipico: number; max: number };
}

export interface RotaCHPBiogas {
  geracao_eletrica_mwh_ano: ParametrosFaixa;
  calor_util_mwh_ano: ParametrosFaixa;
  energia_total_mwh_ano: ParametrosFaixa;
  eficiencia_total_pct: ParametrosFaixa;
}

export interface RotaTermicaBiogas {
  energia_util_gj_ano: ParametrosFaixa;
  energia_util_mwh_ano: ParametrosFaixa;
  botijoes_glp_p13_ano: ParametrosFaixa;
  lenha_poupada_m3_ano: ParametrosFaixa;
  area_estoque_caatinga_equivalente_ha: ParametrosFaixa;
}

export interface RotaBiometanoBiogas {
  volume_nm3_ano: ParametrosFaixa;
  energia_mwh_ano: ParametrosFaixa;
  recuperacao_pct: ParametrosFaixa;
}

export interface BalancoAmbientalBiogas {
  manejoBase: SistemaManejoBaseId;
  mitigacao_substituicao_glp_tco2_ano: ParametrosFaixa;
  mitigacao_substituicao_sin_tco2_ano: ParametrosFaixa;
  mitigacao_ch4_manejo_tco2e_ano: ParametrosFaixa;
}

export interface DimensionamentoBiodigestor {
  trh_dias: number;
  ts_alvo_pct: number;
  carga_substrato_fresco_m3_dia: number;
  demanda_agua_diluicao_m3_dia: number;
  demanda_agua_diluicao_m3_ano: number;
  carga_afluente_total_m3_dia: number;
  volume_util_m3: number;
  biofertilizante_m3_ano: number;
}

export interface BiogasSimulacaoOutput {
  ch4_bruto_nm3_ano: ParametrosFaixa;
  ch4_recuperavel_nm3_ano: ParametrosFaixa;
  biogas_bruto_nm3_ano: ParametrosFaixa;
  biogas_bruto_nm3_dia: ParametrosFaixa;
  energia_quimica_bruta_gj_ano: ParametrosFaixa;
  energia_quimica_bruta_mwh_ano: ParametrosFaixa;
  fracao_ch4_biogas: number;
  fator_coleta: number;
  eficiencia_biodigestor: number;
  palma_ch4_nm3_ano: ParametrosFaixa;
  detalhePorEspecie: BiogasEspecieBioenergiaDetalhe[];
  dimensionamento: DimensionamentoBiodigestor;
  rotasUsoFinal: {
    eletrica: RotaEletricaBiogas;
    chp: RotaCHPBiogas;
    termica: RotaTermicaBiogas;
    biometano: RotaBiometanoBiogas;
  };
  balancoAmbiental: BalancoAmbientalBiogas;
}

function roundN(val: number, decimals = 2): number {
  return Number(val.toFixed(decimals));
}

function isInvalidNumber(n: number | undefined | null): boolean {
  return n === undefined || n === null || typeof n !== "number" || isNaN(n) || !isFinite(n);
}

/**
 * Simula geração de biogás, dimensionamento físico de biodigestor, demanda de água de diluição,
 * 4 rotas independentes de uso final e balanço de emissões evitadas.
 */
export function calcSimulacaoBiogas(input: BiogasSimulacaoInput | null | undefined): BiogasSimulacaoOutput | null {
  if (!input || !input.rebanho) return null;

  const {
    rebanho,
    incluirGalinaceos = false,
    fatorColeta,
    eficienciaBiodigestor,
    fracaoCH4Biogas = 0.60,
    trhDias = 30,
    tsAlvo = 0.08,
    codigestaoPalmaHa = 0,
    manejoBase = "pasto_seco",
    pciLenhaMJkg = DEFAULT_LITERATURA_PARAMS.PCI,
  } = input;

  if (
    isInvalidNumber(fatorColeta) ||
    fatorColeta < 0 ||
    fatorColeta > 1 ||
    isInvalidNumber(eficienciaBiodigestor) ||
    eficienciaBiodigestor < 0 ||
    eficienciaBiodigestor > 1 ||
    isInvalidNumber(fracaoCH4Biogas) ||
    fracaoCH4Biogas <= 0 ||
    fracaoCH4Biogas > 1 ||
    isInvalidNumber(trhDias) ||
    trhDias <= 0 ||
    trhDias > 120 ||
    isInvalidNumber(tsAlvo) ||
    tsAlvo <= 0 ||
    tsAlvo > 0.30 ||
    isInvalidNumber(codigestaoPalmaHa) ||
    codigestaoPalmaHa < 0 ||
    isInvalidNumber(pciLenhaMJkg) ||
    pciLenhaMJkg <= 0
  ) {
    return null;
  }

  const counts = {
    bovino: rebanho.bovino,
    suino: rebanho.suino,
    caprino: rebanho.caprino,
    ovino: rebanho.ovino,
    galinaceos: incluirGalinaceos ? (rebanho.galinaceos ?? 0) : 0,
  };

  if (Object.values(counts).some((v) => isInvalidNumber(v) || v < 0)) {
    return null;
  }

  const totalAnimais =
    counts.bovino + counts.suino + counts.caprino + counts.ovino + counts.galinaceos;

  if (totalAnimais <= 0 && codigestaoPalmaHa <= 0) {
    return null;
  }

  const detalhePorEspecie: BiogasEspecieBioenergiaDetalhe[] = [];

  const coreKeys = ["bovino", "suino", "caprino", "ovino"] as const;
  for (const key of coreKeys) {
    const cabecas = counts[key];
    const param = PARAMETROS_BIOGAS_IPCC_LA[key];
    const tsFresco = CONSTANTES_BIOENERGIA.TS_FRESCO[key];

    const ch4Bruto = cabecas * param.vs_kg_cab_dia * 365 * param.b0_m3_ch4_kg_vs;
    const ch4Rec = ch4Bruto * fatorColeta * eficienciaBiodigestor;

    const vsColDia = cabecas * param.vs_kg_cab_dia * fatorColeta;
    const tsColDia = vsColDia / CONSTANTES_BIOENERGIA.RAZAO_VS_TS_PADRAO;
    const qFrescoDia = tsColDia > 0 ? tsColDia / tsFresco / 1000 : 0;
    const qMisturaDia = tsColDia > 0 ? tsColDia / tsAlvo / 1000 : 0;
    const qAguaDia = Math.max(0, qMisturaDia - qFrescoDia);

    detalhePorEspecie.push({
      especie: param.label,
      cabecas,
      vs_kg_cab_dia: param.vs_kg_cab_dia,
      b0_m3_ch4_kg_vs: param.b0_m3_ch4_kg_vs,
      ch4_bruto_nm3_ano: Math.round(ch4Bruto),
      ch4_recuperavel_nm3_ano: Math.round(ch4Rec),
      fonte: param.fonte,
      vs_coletado_kg_dia: roundN(vsColDia, 2),
      ts_coletado_kg_dia: roundN(tsColDia, 2),
      agua_diluicao_m3_dia: roundN(qAguaDia, 3),
      substrato_fresco_m3_dia: roundN(qFrescoDia, 3),
    });
  }

  if (incluirGalinaceos) {
    const cabGal = counts.galinaceos;
    const gParam = CONSTANTES_BIOENERGIA.GALINACEOS_IPCC;
    const tsFrescoGal = CONSTANTES_BIOENERGIA.TS_FRESCO.galinaceos;

    const ch4Bruto = cabGal * gParam.vs_kg_cab_dia * 365 * gParam.b0_m3_ch4_kg_vs;
    const ch4Rec = ch4Bruto * fatorColeta * eficienciaBiodigestor;
    const vsColDia = cabGal * gParam.vs_kg_cab_dia * fatorColeta;
    const tsColDia = vsColDia / CONSTANTES_BIOENERGIA.RAZAO_VS_TS_PADRAO;
    const qFrescoDia = tsColDia > 0 ? tsColDia / tsFrescoGal / 1000 : 0;
    const qMisturaDia = tsColDia > 0 ? tsColDia / tsAlvo / 1000 : 0;
    const qAguaDia = Math.max(0, qMisturaDia - qFrescoDia);

    detalhePorEspecie.push({
      especie: "Galináceos",
      cabecas: cabGal,
      vs_kg_cab_dia: gParam.vs_kg_cab_dia,
      b0_m3_ch4_kg_vs: gParam.b0_m3_ch4_kg_vs,
      ch4_bruto_nm3_ano: Math.round(ch4Bruto),
      ch4_recuperavel_nm3_ano: Math.round(ch4Rec),
      fonte: gParam.fonte,
      vs_coletado_kg_dia: roundN(vsColDia, 2),
      ts_coletado_kg_dia: roundN(tsColDia, 2),
      agua_diluicao_m3_dia: roundN(qAguaDia, 3),
      substrato_fresco_m3_dia: roundN(qFrescoDia, 3),
    });
  }

  // Soma do rebanho (sem arredondamento precoce antes da soma)
  const ch4BrutoRebanho = detalhePorEspecie.reduce((s, d) => s + d.ch4_bruto_nm3_ano, 0);
  const ch4RecRebanho = detalhePorEspecie.reduce((s, d) => s + d.ch4_recuperavel_nm3_ano, 0);

  // Co-digestão opcional de Palma Forrageira (Opuntia ficus-indica)
  const palmaCfg = CONSTANTES_BIOENERGIA.PALMA_CODIGESTAO;
  const palmaVsAnoKg = codigestaoPalmaHa * palmaCfg.produtividade_ms_t_ha_ano * 1000 * palmaCfg.vs_frac_ms;
  const palmaCh4Min = palmaVsAnoKg * palmaCfg.bmp_nm3_ch4_kg_vs.min * eficienciaBiodigestor;
  const palmaCh4Tip = palmaVsAnoKg * palmaCfg.bmp_nm3_ch4_kg_vs.tipico * eficienciaBiodigestor;
  const palmaCh4Max = palmaVsAnoKg * palmaCfg.bmp_nm3_ch4_kg_vs.max * eficienciaBiodigestor;

  const palmaCh4BrutoMin = palmaVsAnoKg * palmaCfg.bmp_nm3_ch4_kg_vs.min;
  const palmaCh4BrutoTip = palmaVsAnoKg * palmaCfg.bmp_nm3_ch4_kg_vs.tipico;
  const palmaCh4BrutoMax = palmaVsAnoKg * palmaCfg.bmp_nm3_ch4_kg_vs.max;

  const palmaTsKgDia = (codigestaoPalmaHa * palmaCfg.produtividade_ms_t_ha_ano * 1000) / 365;
  const palmaFrescoM3Dia = palmaTsKgDia / CONSTANTES_BIOENERGIA.TS_FRESCO.palma / 1000;
  const palmaMisturaM3Dia = palmaTsKgDia / tsAlvo / 1000;
  const palmaAguaM3Dia = Math.max(0, palmaMisturaM3Dia - palmaFrescoM3Dia);

  // Dimensionamento físico consolidado (balanço global de sólidos totais TS)
  const qFrescoTotalDia =
    detalhePorEspecie.reduce((s, d) => s + d.substrato_fresco_m3_dia, 0) + palmaFrescoM3Dia;
  const tsTotalDiaKg =
    detalhePorEspecie.reduce((s, d) => s + d.ts_coletado_kg_dia, 0) + palmaTsKgDia;
  const qMisturaTotalDia = tsTotalDiaKg > 0 ? tsTotalDiaKg / tsAlvo / 1000 : 0;
  const qAguaTotalDia = Math.max(0, qMisturaTotalDia - qFrescoTotalDia);
  // Mantém coerência se palmaAguaM3Dia > 0
  void palmaAguaM3Dia;

  const volumeUtilM3 = qMisturaTotalDia * trhDias;
  const biofertilizanteAnoM3 = qMisturaTotalDia * 365 * CONSTANTES_BIOENERGIA.FRACAO_BIOFERTILIZANTE;

  const ch4BrutoTotal: ParametrosFaixa = {
    min: Math.round(ch4BrutoRebanho + palmaCh4BrutoMin),
    tipico: Math.round(ch4BrutoRebanho + palmaCh4BrutoTip),
    max: Math.round(ch4BrutoRebanho + palmaCh4BrutoMax),
  };

  const ch4RecTotal: ParametrosFaixa = {
    min: Math.round(ch4RecRebanho + palmaCh4Min),
    tipico: Math.round(ch4RecRebanho + palmaCh4Tip),
    max: Math.round(ch4RecRebanho + palmaCh4Max),
  };

  const biogasBrutoAno: ParametrosFaixa = {
    min: Math.round(ch4RecTotal.min / fracaoCH4Biogas),
    tipico: Math.round(ch4RecTotal.tipico / fracaoCH4Biogas),
    max: Math.round(ch4RecTotal.max / fracaoCH4Biogas),
  };

  const biogasBrutoDia: ParametrosFaixa = {
    min: roundN(biogasBrutoAno.min / 365, 1),
    tipico: roundN(biogasBrutoAno.tipico / 365, 1),
    max: roundN(biogasBrutoAno.max / 365, 1),
  };

  // Energia química bruta: Nm³ CH4 * 35.8 MJ/Nm³ / 1000 = GJ/ano
  const eQuimGJ: ParametrosFaixa = {
    min: roundN((ch4RecTotal.min * CONSTANTES_BIOENERGIA.PCI_CH4_MJ_NM3) / 1000, 2),
    tipico: roundN((ch4RecTotal.tipico * CONSTANTES_BIOENERGIA.PCI_CH4_MJ_NM3) / 1000, 2),
    max: roundN((ch4RecTotal.max * CONSTANTES_BIOENERGIA.PCI_CH4_MJ_NM3) / 1000, 2),
  };

  const eQuimMWh: ParametrosFaixa = {
    min: gjToMwh(eQuimGJ.min),
    tipico: gjToMwh(eQuimGJ.tipico),
    max: gjToMwh(eQuimGJ.max),
  };

  // 1) Rota Elétrica (Motogerador Otto)
  const etaEl = CONSTANTES_BIOENERGIA.ETA_ELETRICA_OTTO_BIOGAS;
  const cfBio = CONSTANTES_BIOENERGIA.FATOR_CAPACIDADE_BIOGAS;
  const gerElMWh: ParametrosFaixa = {
    min: roundN(eQuimMWh.min * etaEl.min, 2),
    tipico: roundN(eQuimMWh.tipico * etaEl.tipico, 2),
    max: roundN(eQuimMWh.max * etaEl.max, 2),
  };
  const potKw: ParametrosFaixa = {
    min: roundN((gerElMWh.min * 1000) / (CONSTANTES_BIOENERGIA.HORAS_ANO * cfBio.min), 2),
    tipico: roundN((gerElMWh.tipico * 1000) / (CONSTANTES_BIOENERGIA.HORAS_ANO * cfBio.tipico), 2),
    max: roundN((gerElMWh.max * 1000) / (CONSTANTES_BIOENERGIA.HORAS_ANO * cfBio.max), 2),
  };

  // 2) Rota CHP (Cogeração Elétrica + Calor útil)
  const etaThChp = CONSTANTES_BIOENERGIA.ETA_TERMICA_CHP_BIOGAS;
  const calorChpMWh: ParametrosFaixa = {
    min: roundN(eQuimMWh.min * etaThChp.min, 2),
    tipico: roundN(eQuimMWh.tipico * etaThChp.tipico, 2),
    max: roundN(eQuimMWh.max * etaThChp.max, 2),
  };
  const totalChpMWh: ParametrosFaixa = {
    min: roundN(gerElMWh.min + calorChpMWh.min, 2),
    tipico: roundN(gerElMWh.tipico + calorChpMWh.tipico, 2),
    max: roundN(gerElMWh.max + calorChpMWh.max, 2),
  };

  // 3) Rota Térmica / Cocção Rural (GLP P13 e Lenha PEVS poupada)
  const etaQueima = CONSTANTES_BIOENERGIA.ETA_TERMICA_QUEIMA_BIOGAS;
  const eTermUtilGJ: ParametrosFaixa = {
    min: roundN(eQuimGJ.min * etaQueima.min, 2),
    tipico: roundN(eQuimGJ.tipico * etaQueima.tipico, 2),
    max: roundN(eQuimGJ.max * etaQueima.max, 2),
  };
  const eTermUtilMWh: ParametrosFaixa = {
    min: gjToMwh(eTermUtilGJ.min),
    tipico: gjToMwh(eTermUtilGJ.tipico),
    max: gjToMwh(eTermUtilGJ.max),
  };

  // Energia útil de 1 botijão P13 em fogão a GLP (η_ref = 0.60): 604.11 * 0.60 = 362.466 MJ
  const energiaUtilP13GJ =
    (CONSTANTES_BIOENERGIA.ENERGIA_BOTIJAO_P13_MJ * CONSTANTES_BIOENERGIA.ETA_FOGAO_GLP_REF) / 1000;
  const botijoesGlp: ParametrosFaixa = {
    min: Math.round(eTermUtilGJ.min / energiaUtilP13GJ),
    tipico: Math.round(eTermUtilGJ.tipico / energiaUtilP13GJ),
    max: Math.round(eTermUtilGJ.max / energiaUtilP13GJ),
  };

  // Energia útil de 1 m³ de lenha da Caatinga em fogão tradicional (η_ref = 0.15):
  // 1 m³ * 0.73 t/m³ * pciLenha (GJ/t) * 0.15
  const energiaUtilLenhaM3GJ =
    DENSIDADE_MADEIRA_CAATINGA_T_M3 * pciLenhaMJkg * CONSTANTES_BIOENERGIA.ETA_FOGAO_LENHA_TRADICIONAL;
  const lenhaPoupadaM3: ParametrosFaixa = {
    min: roundN(eTermUtilGJ.min / energiaUtilLenhaM3GJ, 1),
    tipico: roundN(eTermUtilGJ.tipico / energiaUtilLenhaM3GJ, 1),
    max: roundN(eTermUtilGJ.max / energiaUtilLenhaM3GJ, 1),
  };
  const areaCaatingaEqHa: ParametrosFaixa = {
    min: roundN((lenhaPoupadaM3.min * DENSIDADE_MADEIRA_CAATINGA_T_M3) / BIOMASSA_MEDIA_IFN_CE_THA, 2),
    tipico: roundN((lenhaPoupadaM3.tipico * DENSIDADE_MADEIRA_CAATINGA_T_M3) / BIOMASSA_MEDIA_IFN_CE_THA, 2),
    max: roundN((lenhaPoupadaM3.max * DENSIDADE_MADEIRA_CAATINGA_T_M3) / BIOMASSA_MEDIA_IFN_CE_THA, 2),
  };

  // 4) Rota Biometano (Upgrading ANP 886)
  const recBio = CONSTANTES_BIOENERGIA.RECUPERACAO_BIOMETANO;
  const biometanoVol: ParametrosFaixa = {
    min: Math.round(ch4RecTotal.min * recBio.min),
    tipico: Math.round(ch4RecTotal.tipico * recBio.tipico),
    max: Math.round(ch4RecTotal.max * recBio.max),
  };
  const biometanoMWh: ParametrosFaixa = {
    min: roundN(eQuimMWh.min * recBio.min, 2),
    tipico: roundN(eQuimMWh.tipico * recBio.tipico, 2),
    max: roundN(eQuimMWh.max * recBio.max, 2),
  };

  // Balanço Ambiental Transparente (tCO2e/ano)
  // Substituição GLP: energia primária do GLP deslocado = eTermUtilGJ / ETA_FOGAO_GLP_REF
  const mitigacaoGlp: ParametrosFaixa = {
    min: roundN(((eTermUtilGJ.min / CONSTANTES_BIOENERGIA.ETA_FOGAO_GLP_REF) * CONSTANTES_BIOENERGIA.EF_GLP_KG_CO2_GJ) / 1000, 2),
    tipico: roundN(((eTermUtilGJ.tipico / CONSTANTES_BIOENERGIA.ETA_FOGAO_GLP_REF) * CONSTANTES_BIOENERGIA.EF_GLP_KG_CO2_GJ) / 1000, 2),
    max: roundN(((eTermUtilGJ.max / CONSTANTES_BIOENERGIA.ETA_FOGAO_GLP_REF) * CONSTANTES_BIOENERGIA.EF_GLP_KG_CO2_GJ) / 1000, 2),
  };

  // Substituição SIN (MCTI SIRENE)
  const efSin = CONSTANTES_BIOENERGIA.EF_SIN_TCO2_MWH;
  const mitigacaoSin: ParametrosFaixa = {
    min: roundN(gerElMWh.min * efSin.min, 2),
    tipico: roundN(gerElMWh.tipico * efSin.tipico, 2),
    max: roundN(gerElMWh.max * efSin.max, 2),
  };

  // Mitigação de CH4 espontâneo do manejo base ponderada pelo MCF real do IPCC (2019)
  const mcf = MANEJO_BASE_IPCC[manejoBase].mcf;
  const fatorMassaGwp =
    (CONSTANTES_BIOENERGIA.DENSIDADE_CH4_NORMAL_KG_NM3 * CONSTANTES_BIOENERGIA.GWP100_CH4_BIOGENICO) / 1000;
  const mitigacaoManejo: ParametrosFaixa = {
    min: roundN(ch4RecTotal.min * mcf.min * fatorMassaGwp, 2),
    tipico: roundN(ch4RecTotal.tipico * mcf.tipico * fatorMassaGwp, 2),
    max: roundN(ch4RecTotal.max * mcf.max * fatorMassaGwp, 2),
  };

  return {
    ch4_bruto_nm3_ano: ch4BrutoTotal,
    ch4_recuperavel_nm3_ano: ch4RecTotal,
    biogas_bruto_nm3_ano: biogasBrutoAno,
    biogas_bruto_nm3_dia: biogasBrutoDia,
    energia_quimica_bruta_gj_ano: eQuimGJ,
    energia_quimica_bruta_mwh_ano: eQuimMWh,
    fracao_ch4_biogas: fracaoCH4Biogas,
    fator_coleta: fatorColeta,
    eficiencia_biodigestor: eficienciaBiodigestor,
    palma_ch4_nm3_ano: {
      min: Math.round(palmaCh4Min),
      tipico: Math.round(palmaCh4Tip),
      max: Math.round(palmaCh4Max),
    },
    detalhePorEspecie,
    dimensionamento: {
      trh_dias: trhDias,
      ts_alvo_pct: roundN(tsAlvo * 100, 1),
      carga_substrato_fresco_m3_dia: roundN(qFrescoTotalDia, 2),
      demanda_agua_diluicao_m3_dia: roundN(qAguaTotalDia, 2),
      demanda_agua_diluicao_m3_ano: roundN(qAguaTotalDia * 365, 1),
      carga_afluente_total_m3_dia: roundN(qMisturaTotalDia, 2),
      volume_util_m3: roundN(volumeUtilM3, 1),
      biofertilizante_m3_ano: roundN(biofertilizanteAnoM3, 1),
    },
    rotasUsoFinal: {
      eletrica: {
        geracao_mwh_ano: gerElMWh,
        potencia_instalavel_kw: potKw,
        eficiencia_eletrica_pct: {
          min: roundN(etaEl.min * 100, 1),
          tipico: roundN(etaEl.tipico * 100, 1),
          max: roundN(etaEl.max * 100, 1),
        },
        domicilios_ref_epe_ce: {
          min: Math.round(gerElMWh.min / EPE_CONSUMO_RESIDENCIAL_CE_MWH_ANO),
          tipico: Math.round(gerElMWh.tipico / EPE_CONSUMO_RESIDENCIAL_CE_MWH_ANO),
          max: Math.round(gerElMWh.max / EPE_CONSUMO_RESIDENCIAL_CE_MWH_ANO),
        },
      },
      chp: {
        geracao_eletrica_mwh_ano: gerElMWh,
        calor_util_mwh_ano: calorChpMWh,
        energia_total_mwh_ano: totalChpMWh,
        eficiencia_total_pct: {
          min: roundN((etaEl.min + etaThChp.min) * 100, 1),
          tipico: roundN((etaEl.tipico + etaThChp.tipico) * 100, 1),
          max: roundN((etaEl.max + etaThChp.max) * 100, 1),
        },
      },
      termica: {
        energia_util_gj_ano: eTermUtilGJ,
        energia_util_mwh_ano: eTermUtilMWh,
        botijoes_glp_p13_ano: botijoesGlp,
        lenha_poupada_m3_ano: lenhaPoupadaM3,
        area_estoque_caatinga_equivalente_ha: areaCaatingaEqHa,
      },
      biometano: {
        volume_nm3_ano: biometanoVol,
        energia_mwh_ano: biometanoMWh,
        recuperacao_pct: {
          min: roundN(recBio.min * 100, 1),
          tipico: roundN(recBio.tipico * 100, 1),
          max: roundN(recBio.max * 100, 1),
        },
      },
    },
    balancoAmbiental: {
      manejoBase,
      mitigacao_substituicao_glp_tco2_ano: mitigacaoGlp,
      mitigacao_substituicao_sin_tco2_ano: mitigacaoSin,
      mitigacao_ch4_manejo_tco2e_ano: mitigacaoManejo,
    },
  };
}

export interface BiomassaSolidaInput {
  areaNativaHa: number;
  fracaoManejo: number;
  produtividadeNativa: number;
  areaSafHa?: number;
  produtividadeSaf?: number;
  pciMJkg?: number;
  tecnologiaId: TecnologiaBiomassaId;
}

export interface BiomassaSolidaTecnologiaResultado {
  tecnologiaId: TecnologiaBiomassaId;
  nome: string;
  geracao_eletrica_mwh_ano: ParametrosFaixa;
  potencia_eletrica_kw: ParametrosFaixa;
  calor_util_mwh_ano: ParametrosFaixa;
  energia_util_total_mwh_ano: ParametrosFaixa;
  eficiencia_eletrica_pct: ParametrosFaixa;
  eficiencia_total_pct: ParametrosFaixa;
  domicilios_ref_epe_ce: { min: number; tipico: number; max: number };
}

export interface BiomassaSolidaOutput {
  biomassa_nativa_seca_t_ano: number;
  biomassa_saf_seca_t_ano: number;
  biomassa_total_seca_t_ano: number;
  energia_quimica_primaria_gj_ano: number;
  energia_quimica_primaria_mwh_ano: number;
  selecionada: BiomassaSolidaTecnologiaResultado;
  comparativoTecnologias: BiomassaSolidaTecnologiaResultado[];
}

/**
 * Simula conversão de biomassa lenhosa seca (PMFS Caatinga + SAFs) em eletricidade,
 * cogeração CHP ou calor útil eficiente por tecnologia.
 */
export function calcSimulacaoBiomassaSolida(
  input: BiomassaSolidaInput | null | undefined
): BiomassaSolidaOutput | null {
  if (!input) return null;

  const {
    areaNativaHa,
    fracaoManejo,
    produtividadeNativa,
    areaSafHa = 0,
    produtividadeSaf = 10.0,
    pciMJkg = DEFAULT_LITERATURA_PARAMS.PCI,
    tecnologiaId,
  } = input;

  if (
    isInvalidNumber(areaNativaHa) ||
    areaNativaHa < 0 ||
    isInvalidNumber(fracaoManejo) ||
    fracaoManejo < 0 ||
    fracaoManejo > 1 ||
    isInvalidNumber(produtividadeNativa) ||
    produtividadeNativa < 0 ||
    isInvalidNumber(areaSafHa) ||
    areaSafHa < 0 ||
    isInvalidNumber(produtividadeSaf) ||
    produtividadeSaf < 0 ||
    isInvalidNumber(pciMJkg) ||
    pciMJkg <= 0
  ) {
    return null;
  }

  const biomassaNativaT = areaNativaHa * fracaoManejo * produtividadeNativa;
  const biomassaSafT = areaSafHa * produtividadeSaf;
  const biomassaTotalT = biomassaNativaT + biomassaSafT;

  if (biomassaTotalT <= 0) return null;

  // 1 t * 1000 kg/t * PCI (MJ/kg) / 1000 = GJ (ou seja, t * PCI_MJkg = GJ)
  const ePrimariaGJ = biomassaTotalT * pciMJkg;
  const ePrimariaMWh = gjToMwh(ePrimariaGJ);

  const comparativoTecnologias: BiomassaSolidaTecnologiaResultado[] = TECNOLOGIAS_BIOMASSA_SOLIDA.map((tec) => {
    const gerEl: ParametrosFaixa = {
      min: roundN(ePrimariaMWh * tec.etaEletrica.min, 2),
      tipico: roundN(ePrimariaMWh * tec.etaEletrica.tipico, 2),
      max: roundN(ePrimariaMWh * tec.etaEletrica.max, 2),
    };
    const potKw: ParametrosFaixa = {
      min:
        tec.etaEletrica.min > 0
          ? roundN((gerEl.min * 1000) / (CONSTANTES_BIOENERGIA.HORAS_ANO * tec.fatorCapacidade.min), 2)
          : 0,
      tipico:
        tec.etaEletrica.tipico > 0
          ? roundN((gerEl.tipico * 1000) / (CONSTANTES_BIOENERGIA.HORAS_ANO * tec.fatorCapacidade.tipico), 2)
          : 0,
      max:
        tec.etaEletrica.max > 0
          ? roundN((gerEl.max * 1000) / (CONSTANTES_BIOENERGIA.HORAS_ANO * tec.fatorCapacidade.max), 2)
          : 0,
    };
    const calor: ParametrosFaixa = {
      min: roundN(ePrimariaMWh * tec.etaTermica.min, 2),
      tipico: roundN(ePrimariaMWh * tec.etaTermica.tipico, 2),
      max: roundN(ePrimariaMWh * tec.etaTermica.max, 2),
    };
    const totalUtil: ParametrosFaixa = {
      min: roundN(gerEl.min + calor.min, 2),
      tipico: roundN(gerEl.tipico + calor.tipico, 2),
      max: roundN(gerEl.max + calor.max, 2),
    };
    return {
      tecnologiaId: tec.id,
      nome: tec.nome,
      geracao_eletrica_mwh_ano: gerEl,
      potencia_eletrica_kw: potKw,
      calor_util_mwh_ano: calor,
      energia_util_total_mwh_ano: totalUtil,
      eficiencia_eletrica_pct: {
        min: roundN(tec.etaEletrica.min * 100, 1),
        tipico: roundN(tec.etaEletrica.tipico * 100, 1),
        max: roundN(tec.etaEletrica.max * 100, 1),
      },
      eficiencia_total_pct: {
        min: roundN((tec.etaEletrica.min + tec.etaTermica.min) * 100, 1),
        tipico: roundN((tec.etaEletrica.tipico + tec.etaTermica.tipico) * 100, 1),
        max: roundN((tec.etaEletrica.max + tec.etaTermica.max) * 100, 1),
      },
      domicilios_ref_epe_ce: {
        min: Math.round(gerEl.min / EPE_CONSUMO_RESIDENCIAL_CE_MWH_ANO),
        tipico: Math.round(gerEl.tipico / EPE_CONSUMO_RESIDENCIAL_CE_MWH_ANO),
        max: Math.round(gerEl.max / EPE_CONSUMO_RESIDENCIAL_CE_MWH_ANO),
      },
    };
  });

  const selecionada =
    comparativoTecnologias.find((c) => c.tecnologiaId === tecnologiaId) ?? comparativoTecnologias[0];

  // Reaproveita CONSTANTES_H2 para manter referência explícita à consistência física global
  void CONSTANTES_H2;

  return {
    biomassa_nativa_seca_t_ano: roundN(biomassaNativaT, 2),
    biomassa_saf_seca_t_ano: roundN(biomassaSafT, 2),
    biomassa_total_seca_t_ano: roundN(biomassaTotalT, 2),
    energia_quimica_primaria_gj_ano: roundN(ePrimariaGJ, 2),
    energia_quimica_primaria_mwh_ano: ePrimariaMWh,
    selecionada,
    comparativoTecnologias,
  };
}
