/**
 * DADOS REAIS MUNICIPAIS — PLATAFORMA PITS
 * Carrega exclusivamente de data/processed/municipios_processed.json
 * Fontes oficiais auditadas:
 * - IBGE Censo Demográfico 2022 (População, Área, Água, Esgoto, Lixo, Rendimento)
 * - IBGE PIB Municipal (Tabela 5938) e PPM Rebanhos (Tabela 3939)
 * - IBGE PEVS 2025 (Extração de Lenha) e Censo Agropecuário 2017
 * - MapBiomas Coleção 11 (1985–2025) e MapBiomas Alerta (SAD-Caatinga)
 * - SFB / IFN-CE e Gariglio et al. (2010) / Sampaio & Silva (2005)
 * - IPECE IQM 2026 e INMET BDMEP 2024 + Normais Climatológicas 1991–2020
 */

import rawProcessed from "../../data/processed/municipios_processed.json";
import {
  calcPEL,
  calcIVS,
  calcIVSStar,
  calcIPSE,
  calcIPSEInclusao,
  normalizeMinMax,
  calcMediana,
  classificarQuadrante,
  calcIIETransparenteGrupo,
  calcIGLTransparente,
  DEFAULT_LITERATURA_PARAMS,
  DEFAULT_IVS_WEIGHTS,
  type CarenciasIVS,
  type LiteraturaParams,
  type QuadranteInfo,
  type IIEDetalhe,
  type IGLDetalhe,
} from "@/lib/calcPits";
import { calcRotaA, calcBiogasRebanhoPPM, type BiogasRebanhoResult } from "@/lib/calcH2";

export interface H2PotencialMunicipio {
  rotaA_gasificacao: {
    min_mwh_ano: number;
    tipico_mwh_ano: number;
    max_mwh_ano: number;
    massa_h2_tipico_t_ano: number;
    demanda_agua_tipico_m3_ano: number;
  };
  /** Sempre null enquanto não houver biodigestores reais cadastrados no campo (Regra 2c) */
  rotaB_biogas: {
    min_mwh_ano: number | null;
    tipico_mwh_ano: number | null;
    max_mwh_ano: number | null;
    massa_h2_tipico_t_ano: number | null;
    demanda_agua_tipico_m3_ano: number | null;
  } | null;
  /** Potencial teórico derivado de rebanhos reais do IBGE PPM (IPCC 2019), distinto de biodigestores instalados */
  rotaB_biogas_rebanho_ppm: BiogasRebanhoResult | null;
}

export interface EstacaoInmetInfo {
  codigo: string;
  nome: string;
  uf: string;
  tipo: string;
  lat: number;
  lon: number;
  distanciaKm: number;
}

export interface EconomiaIBGEInfo {
  pib_ano: number;
  pib_mil_reais: number;
  pib_per_capita_reais: number | null;
  vab_agropecuaria_mil_reais: number;
  vab_industria_mil_reais: number;
  rendimento_medio_mensal_2022_brl: number;
  rendimento_mediano_mensal_2022_brl: number;
  salario_minimo_ref_2022_brl: number;
}

export interface PecuariaPPMInfo {
  ano: number;
  bovino: number;
  suino: number;
  caprino: number;
  ovino: number;
  galinaceos: number;
}

export interface EnergiaReferenciaInfo {
  ceara_pnadc_com_energia_pct: number | null;
  ceara_pnadc_ano: number;
  censo2010_sem_energia_pct: number;
}

export interface UtilizacaoTerrasInfo {
  pastagens_naturais: number;
  pastagens_plantadas: number;
  matas_naturais: number;
  lavouras: number;
}

export interface ClimaNormalInfo {
  codigo_wmo: string;
  estacao: string;
  uf: string;
  distanciaKm: number;
  anual_mm: number;
  mensal_mm: number[];
}

export interface MunicipioPits {
  codigoIBGE: string;
  municipio: string;
  estado: string;
  area_km2: number;
  populacao: number;
  densidade_hab_km2: number;

  // Variáveis do Modelo Oficial
  area_nativa_ha: number;
  cobertura_nativa_pct: number;
  carencias: CarenciasIVS;
  IVS: number;
  IVS_star: number;
  PEL: number;
  IPSE: number;
  IPSE_norm: number;
  IPSE_inclusao: number;
  IPSE_inclusao_norm: number;
  quadrante: QuadranteInfo;

  // Indicadores de Apoio Setoriais (NÃO compõem o IPSE)
  IB: number;
  IIE: number;
  IGL: number;
  iie_detalhe: IIEDetalhe;
  igl_detalhe: IGLDetalhe;

  // Variáveis Operacionais e Fontes Oficiais
  estoque_biomassa_t_ha: number;
  estoque_biomassa_total_t: number;
  lenha_pevs_m3_ano: number;
  safs_pct: number;
  total_estabelecimentos: number;
  area_saf_ha: number;
  utilizacao_terras_ha: UtilizacaoTerrasInfo;
  orientacao_tecnica_pct: number;

  // Clima INMET (BDMEP 2024 + Normal 1991-2020)
  precipitacao_anual_mm: number | null;
  precipitacao_2024_parcial_mm: number | null;
  precipitacao_registros_horarios: number;
  clima_2024_completude_pct: number;
  clima_2024_valida: boolean;
  deficit_pluviometrico_2024: number | null;
  estacao_inmet: EstacaoInmetInfo | null;
  clima_normal_mm: number | null;
  clima_normal_estacao: ClimaNormalInfo | null;

  // Alertas e Governança
  alertas_desmatamento: number;
  area_desmatamento_alertas_ha: number;
  iqm_residuos: number;
  iqm_coeficiente_icms: number;

  // Economia, Pecuária e Energia
  economia_ibge: EconomiaIBGEInfo;
  pecuaria_ppm: PecuariaPPMInfo;
  energia_referencia: EnergiaReferenciaInfo;

  // Práticas agropecuárias auditadas (IBGE Censo Agro 2017)
  adubacao_organica_pct: number;
  agricultura_organica_pct: number;
  associativismo_pct: number;
  energia_solar_estab_pct: number;
  rotacao_culturas_estab: number;
  manejo_florestal_estab: number;

  // Variáveis de coleta de campo participativa (Regra 2c: null = "Dados indisponíveis")
  acordos_manejo_ativos: number | null;
  monitoramento_participativo_pontos: number | null;
  biodigestores_instalados: number | null;
  recursos_psa_anuais: number | null;

  // Campos de compatibilidade
  cobertura_arborea_pct: number;
  area_sistemas_integrados_pct: number;
  demanda_lenha_sem_manejo_m3_ano: number;
  taxa_regeneracao_pct_ano: number | null;
  eficiencia_conversao_energetica_pct: number;

  // Potencial independente de H2 de Biomassa (não afeta IPSE)
  h2_potencial: H2PotencialMunicipio;
}

export interface RawProcessedMunicipio {
  codigoIBGE: string;
  nome: string;
  demografia_censo2022?: {
    populacao_hab?: number;
    area_territorial_km2?: number;
    densidade_demografica_hab_km2?: number;
  };
  economia_ibge: EconomiaIBGEInfo;
  extrativismo_pevs_2025?: { lenha_extraida_m3?: number };
  pecuaria_ppm?: PecuariaPPMInfo;
  ivs_proprio_censo2022?: {
    ivs?: number;
    indicadores?: {
      prop_domicilios_sem_rede_agua?: number;
      prop_domicilios_esgotamento_inadequado?: number;
      prop_domicilios_lixo_nao_coletado?: number;
      prop_carencia_renda?: number;
    };
  };
  energia_referencia: EnergiaReferenciaInfo;
  agropecuaria_censoagro2017?: {
    total_estabelecimentos?: number;
    safs?: {
      estabelecimentos?: number;
      estabelecimentos_pct?: number;
      area_saf_ha?: number;
    };
    utilizacao_terras_ha?: UtilizacaoTerrasInfo;
    praticas_sustentaveis?: {
      manejo_florestal_estab?: number;
      rotacao_culturas_estab?: number;
      adubacao_organica_pct?: number;
      agricultura_organica_pct?: number;
      associativismo_sindicato_pct?: number;
      orientacao_tecnica_pct?: number;
      energia_solar_estab_pct?: number;
    };
  };
  cobertura_mapbiomas_col11?: {
    ano_recente?: number;
    vegetacao_nativa_recente_pct?: number;
    vegetacao_nativa_recente_ha?: number;
    pastagem_recente_ha?: number;
    agricultura_recente_ha?: number;
    serie_historica_1985_2025?: Record<string, { nativa_pct?: number; nativa_ha?: number }>;
  };
  clima_inmet?: {
    estacao_mais_proxima?: EstacaoInmetInfo;
    precipitacao_2024?: { registros_horarios?: number; precipitacao_total_mm?: number | null };
    completude_2024_pct?: number;
    serie_2024_valida?: boolean;
    deficit_pluviometrico_2024?: number | null;
    precipitacao_normal_referencia_mm?: number | null;
    normal_climatologica_1991_2020?: ClimaNormalInfo;
  };
  iqm_icms_socioambiental_ipece?: {
    iqm_2026?: { iqm_somatorio?: number };
    coeficiente_rateio_icms_2026?: number;
  };
  alertas_desmatamento_mapbiomas?: {
    territoryId?: number;
    total_alertas?: number;
    area_total_desmatada_ha?: number;
  };
  biomassa_florestal_ifn?: {
    biomassa_densidade_territorial_t_ha?: number;
    estoque_biomassa_total_t?: number;
  };
}

export function buildMunicipiosList(
  litParams: Partial<LiteraturaParams> = {},
  droughtPenalty = 0,
  ivsWeights: number[] = DEFAULT_IVS_WEIGHTS
): MunicipioPits[] {
  const rawList = Object.values(rawProcessed) as unknown as RawProcessedMunicipio[];

  const mergedLit: LiteraturaParams = {
    Y_i: litParams.Y_i ?? DEFAULT_LITERATURA_PARAMS.Y_i,
    f_i: litParams.f_i ?? DEFAULT_LITERATURA_PARAMS.f_i,
    PCI: litParams.PCI ?? DEFAULT_LITERATURA_PARAMS.PCI,
    eta: litParams.eta ?? DEFAULT_LITERATURA_PARAMS.eta,
  };

  // Calcular IIE transparente sobre o grupo dos 10 municípios
  const iieGrupo = calcIIETransparenteGrupo(
    rawList.map((m) => ({
      safs_pct: m.agropecuaria_censoagro2017?.safs?.estabelecimentos_pct ?? 0,
      adubacao_organica_pct: m.agropecuaria_censoagro2017?.praticas_sustentaveis?.adubacao_organica_pct ?? 0,
      orientacao_tecnica_pct: m.agropecuaria_censoagro2017?.praticas_sustentaveis?.orientacao_tecnica_pct ?? 0,
      energia_solar_estab_pct: m.agropecuaria_censoagro2017?.praticas_sustentaveis?.energia_solar_estab_pct ?? 0,
    }))
  );

  // 1. Primeira passada: extrair variáveis reais e calcular PEL, IVS, IVS*, IPSE bruto e Lente Inclusão
  const preCalculados = rawList.map((m, idx) => {
    const code = m.codigoIBGE;
    const nome = m.nome;
    const pop = m.demografia_censo2022?.populacao_hab ?? 0;
    const areaKm2 = m.demografia_censo2022?.area_territorial_km2 ?? 0;
    const densidade = m.demografia_censo2022?.densidade_demografica_hab_km2 ?? 0;
    const nativaHa = m.cobertura_mapbiomas_col11?.vegetacao_nativa_recente_ha ?? 0;
    const nativaPct = m.cobertura_mapbiomas_col11?.vegetacao_nativa_recente_pct ?? 0;

    const indIVS = m.ivs_proprio_censo2022?.indicadores;
    const carencias: CarenciasIVS = {
      agua: indIVS?.prop_domicilios_sem_rede_agua ?? 0,
      esgoto: indIVS?.prop_domicilios_esgotamento_inadequado ?? 0,
      lixo: indIVS?.prop_domicilios_lixo_nao_coletado ?? 0,
      renda: indIVS?.prop_carencia_renda ?? 0,
    };

    const ivsCalc = calcIVS(carencias, ivsWeights) ?? m.ivs_proprio_censo2022?.ivs ?? 0.25;
    const ivsStar = calcIVSStar(ivsCalc, { droughtPenalty }) ?? 0.25;
    const pel = calcPEL(nativaHa, mergedLit) ?? 0;
    const ipse = calcIPSE(pel, ivsStar) ?? 0;
    const ipseInclusao = calcIPSEInclusao(pel, ivsStar) ?? 0;

    const ib = Number((nativaPct / 100).toFixed(2));
    const safPct = m.agropecuaria_censoagro2017?.safs?.estabelecimentos_pct ?? 0;
    const adubOrgPct = m.agropecuaria_censoagro2017?.praticas_sustentaveis?.adubacao_organica_pct ?? 0;
    const agricOrgPct = m.agropecuaria_censoagro2017?.praticas_sustentaveis?.agricultura_organica_pct ?? 0;
    const solarPct = m.agropecuaria_censoagro2017?.praticas_sustentaveis?.energia_solar_estab_pct ?? 0;
    const assocPct = m.agropecuaria_censoagro2017?.praticas_sustentaveis?.associativismo_sindicato_pct ?? 0;
    const orientacaoPct = m.agropecuaria_censoagro2017?.praticas_sustentaveis?.orientacao_tecnica_pct ?? 0;
    const rotCulturas = m.agropecuaria_censoagro2017?.praticas_sustentaveis?.rotacao_culturas_estab ?? 0;
    const manejoFlor = m.agropecuaria_censoagro2017?.praticas_sustentaveis?.manejo_florestal_estab ?? 0;

    const iieDetalhe = iieGrupo[idx];
    const iqm = m.iqm_icms_socioambiental_ipece?.iqm_2026?.iqm_somatorio ?? 1.0;
    const coefIcms = m.iqm_icms_socioambiental_ipece?.coeficiente_rateio_icms_2026 ?? 0.01;
    const iglDetalhe = calcIGLTransparente(iqm, assocPct);

    const bioDens = m.biomassa_florestal_ifn?.biomassa_densidade_territorial_t_ha ?? 0;
    const bioTotal = m.biomassa_florestal_ifn?.estoque_biomassa_total_t ?? 0;
    const lenha = m.extrativismo_pevs_2025?.lenha_extraida_m3 ?? 0;

    // Clima INMET: somente exibe precipitação anual de 2024 quando completude WMO >= 80%
    const registrosHorarios = m.clima_inmet?.precipitacao_2024?.registros_horarios ?? 0;
    const precipBruta = m.clima_inmet?.precipitacao_2024?.precipitacao_total_mm ?? null;
    const completude2024 = m.clima_inmet?.completude_2024_pct ?? 0;
    const serie2024Valida = Boolean(m.clima_inmet?.serie_2024_valida);
    const precipitacao_anual_mm = serie2024Valida ? precipBruta : null;
    const precipitacao_2024_parcial_mm = registrosHorarios > 0 ? precipBruta : null;

    const estacaoInmet: EstacaoInmetInfo | null = m.clima_inmet?.estacao_mais_proxima
      ? { ...m.clima_inmet.estacao_mais_proxima }
      : null;

    const climaNormalEstacao: ClimaNormalInfo | null = m.clima_inmet?.normal_climatologica_1991_2020 ?? null;
    const climaNormalMm = climaNormalEstacao?.anual_mm ?? m.clima_inmet?.precipitacao_normal_referencia_mm ?? null;

    const pecuariaPPM: PecuariaPPMInfo = m.pecuaria_ppm ?? {
      ano: 2025,
      bovino: 0,
      suino: 0,
      caprino: 0,
      ovino: 0,
      galinaceos: 0,
    };

    const alertas = m.alertas_desmatamento_mapbiomas?.total_alertas ?? 0;
    const desmatHa = m.alertas_desmatamento_mapbiomas?.area_total_desmatada_ha ?? 0;

    return {
      codigoIBGE: code,
      municipio: nome,
      estado: "CE",
      area_km2: areaKm2,
      populacao: pop,
      densidade_hab_km2: densidade,
      area_nativa_ha: nativaHa,
      cobertura_nativa_pct: nativaPct,
      carencias,
      IVS: ivsCalc,
      IVS_star: ivsStar,
      PEL: pel,
      IPSE: ipse,
      IPSE_inclusao: ipseInclusao,
      IB: ib,
      IIE: iieDetalhe.valor,
      IGL: iglDetalhe.valor,
      iie_detalhe: iieDetalhe,
      igl_detalhe: iglDetalhe,
      estoque_biomassa_t_ha: bioDens,
      estoque_biomassa_total_t: bioTotal,
      lenha_pevs_m3_ano: lenha,
      safs_pct: safPct,
      total_estabelecimentos: m.agropecuaria_censoagro2017?.total_estabelecimentos ?? 0,
      area_saf_ha: m.agropecuaria_censoagro2017?.safs?.area_saf_ha ?? 0,
      utilizacao_terras_ha: m.agropecuaria_censoagro2017?.utilizacao_terras_ha ?? {
        pastagens_naturais: 0,
        pastagens_plantadas: 0,
        matas_naturais: 0,
        lavouras: 0,
      },
      orientacao_tecnica_pct: orientacaoPct,
      precipitacao_anual_mm,
      precipitacao_2024_parcial_mm,
      precipitacao_registros_horarios: registrosHorarios,
      clima_2024_completude_pct: completude2024,
      clima_2024_valida: serie2024Valida,
      deficit_pluviometrico_2024: m.clima_inmet?.deficit_pluviometrico_2024 ?? null,
      estacao_inmet: estacaoInmet,
      clima_normal_mm: climaNormalMm,
      clima_normal_estacao: climaNormalEstacao,
      alertas_desmatamento: alertas,
      area_desmatamento_alertas_ha: desmatHa,
      iqm_residuos: iqm,
      iqm_coeficiente_icms: coefIcms,
      economia_ibge: m.economia_ibge,
      pecuaria_ppm: pecuariaPPM,
      energia_referencia: m.energia_referencia,
      adubacao_organica_pct: adubOrgPct,
      agricultura_organica_pct: agricOrgPct,
      associativismo_pct: assocPct,
      energia_solar_estab_pct: solarPct,
      rotacao_culturas_estab: rotCulturas,
      manejo_florestal_estab: manejoFlor,
      acordos_manejo_ativos: null,
      monitoramento_participativo_pontos: null,
      biodigestores_instalados: null,
      recursos_psa_anuais: null,
      cobertura_arborea_pct: nativaPct,
      area_sistemas_integrados_pct: safPct,
      demanda_lenha_sem_manejo_m3_ano: lenha,
      taxa_regeneracao_pct_ano: null,
      eficiencia_conversao_energetica_pct: Math.round(mergedLit.eta * 100),
      h2_potencial: {
        rotaA_gasificacao: {
          min_mwh_ano: calcRotaA(nativaHa, mergedLit.Y_i, mergedLit.f_i, 0, 0.050, mergedLit.PCI)?.pel_h2_mwh_ano ?? 0,
          tipico_mwh_ano: calcRotaA(nativaHa, mergedLit.Y_i, mergedLit.f_i, 0, 0.085, mergedLit.PCI)?.pel_h2_mwh_ano ?? 0,
          max_mwh_ano: calcRotaA(nativaHa, mergedLit.Y_i, mergedLit.f_i, 0, 0.140, mergedLit.PCI)?.pel_h2_mwh_ano ?? 0,
          massa_h2_tipico_t_ano: (() => {
            const tip = calcRotaA(nativaHa, mergedLit.Y_i, mergedLit.f_i, 0, 0.085, mergedLit.PCI);
            return tip ? Number((tip.massa_h2_kg_ano / 1000).toFixed(1)) : 0;
          })(),
          demanda_agua_tipico_m3_ano: calcRotaA(nativaHa, mergedLit.Y_i, mergedLit.f_i, 0, 0.085, mergedLit.PCI)?.demanda_agua_m3_ano ?? 0,
        },
        rotaB_biogas: null,
        rotaB_biogas_rebanho_ppm: calcBiogasRebanhoPPM(pecuariaPPM),
      },
    };
  });

  // 2. Segunda passada: normalização Min-Max das duas lentes e classificação em quadrantes
  const normalizedIpses = normalizeMinMax(preCalculados.map((m) => m.IPSE));
  const normalizedInclusao = normalizeMinMax(preCalculados.map((m) => m.IPSE_inclusao));
  const medPel = calcMediana(preCalculados.map((m) => m.PEL));
  const medIvs = calcMediana(preCalculados.map((m) => m.IVS));

  return preCalculados.map((m, idx) => ({
    ...m,
    IPSE_norm: normalizedIpses[idx] ?? 0,
    IPSE_inclusao_norm: normalizedInclusao[idx] ?? 0,
    quadrante: classificarQuadrante(m.PEL, m.IVS, medPel, medIvs),
  }));
}

export const municipiosReais: MunicipioPits[] = buildMunicipiosList();

/**
 * Alertas territoriais resumidos em string (compatibilidade) — usa os limiares oficiais.
 */
export function getAlertasOficiais(m: MunicipioPits): string[] {
  const alerts: string[] = [];

  if (m.IVS >= 0.30) {
    alerts.push(
      `Vulnerabilidade socioeconômica elevada (IVS: ${m.IVS.toFixed(2)}). Priorizar universalização de saneamento, água tratada e melhoria da renda rural.`
    );
  }
  if (m.cobertura_nativa_pct < 60) {
    alerts.push(
      `Cobertura vegetal nativa em ${m.cobertura_nativa_pct}% do território. Estimular regeneração natural assistida e conformidade com a Reserva Legal (20% por imóvel, Lei 12.651/2012).`
    );
  }
  if (m.alertas_desmatamento > 0 && m.area_desmatamento_alertas_ha > 200) {
    alerts.push(
      `Pressão de desmatamento registrada pelo MapBiomas Alerta: ${m.area_desmatamento_alertas_ha.toFixed(1)} ha em ${m.alertas_desmatamento} alertas validados.`
    );
  }
  if (m.safs_pct < 5.0 || m.orientacao_tecnica_pct < 10.0) {
    alerts.push(
      `Baixa cobertura de ATER (${m.orientacao_tecnica_pct}%) e/ou SAFs (${m.safs_pct}%). Fomentar assistência técnica e transição agroecológica.`
    );
  }
  if (m.lenha_pevs_m3_ano > 30000) {
    alerts.push(
      `Volume expressivo de extração de lenha (${m.lenha_pevs_m3_ano.toLocaleString("pt-BR")} m³/ano no PEVS/IBGE). Apoiar certificação e PMFS.`
    );
  }

  return alerts;
}

export const especiesNativasCaatinga = [
  {
    especie: "Sabiá",
    nomeCientifico: "Mimosa caesalpiniifolia",
    familia: "Fabaceae",
    origem: "Nativa da Caatinga",
    statusEcologico: "Nativa",
    uso: "Manejo florestal sustentável, estacas e forragem rica em proteína",
  },
  {
    especie: "Catingueira",
    nomeCientifico: "Cenostigma pyramidale",
    familia: "Fabaceae",
    origem: "Nativa endêmica da Caatinga",
    statusEcologico: "Nativa",
    uso: "Regeneração natural pioneira e lenha sob plano de manejo",
  },
  {
    especie: "Juazeiro",
    nomeCientifico: "Sarcomphalus joazeiro",
    familia: "Rhamnaceae",
    origem: "Nativa da Caatinga",
    statusEcologico: "Nativa",
    uso: "Sombra perene, forragem no auge da estiagem e conservação hídrica",
  },
  {
    especie: "Angico",
    nomeCientifico: "Anadenanthera colubrina",
    familia: "Fabaceae",
    origem: "Nativa da Caatinga",
    statusEcologico: "Nativa",
    uso: "Manejo florestal madeireiro, tanino e apicultura",
  },
  {
    especie: "Jurema-preta",
    nomeCientifico: "Mimosa tenuiflora",
    familia: "Fabaceae",
    origem: "Nativa da Caatinga",
    statusEcologico: "Nativa",
    uso: "Biomassa energética de alto poder calorífico e proteção de solos degradados",
  },
];

export type Municipio = MunicipioPits;
