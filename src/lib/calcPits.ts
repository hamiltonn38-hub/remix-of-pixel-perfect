/**
 * MÓDULO ÚNICO DE CÁLCULO — PLATAFORMA PITS
 * Especificação matemática oficial baseada no artigo e na auditoria técnico-científica:
 *
 * Eq. 1/2 (PEL): PEL = A_i · f_i · Y_i · PCI · η  [GJ/ano; 1 MWh = 3,6 GJ]
 * Eq. 4   (IVS): IVS = 1 - Σ w_k·X_k = Σ w_k·C_k  (IVS alto = mais vulnerável)
 * Eq. 5   (IVS*): IVS* = max(IVS · (1 + δ_seca), ε_floor)
 * Eq. 6   (IPSE Prontidão): IPSE = PEL / IVS*
 * Lente 2 (IPSE Inclusão Social): IPSE_inclusao = PEL · IVS*
 * Eq. 7   (Min-Max): IPSE_norm = (IPSE - min) / (max - min) [relativo ao grupo de municípios]
 *
 * Indicadores de apoio (IB, IIE, IGL) NÃO compõem o IPSE.
 */

export type RegimePEL = "caatinga_pmfs" | "floresta_energetica";
export type LenteAnalitica = "prontidao" | "inclusao";
export type QuadranteId =
  | "prioridade_inclusao"
  | "pronto_escala"
  | "urgencia_social"
  | "conservacao_eficiencia";

export interface LiteraturaParams {
  /** Produtividade sustentável de biomassa Y_i (t·ha⁻¹·ano⁻¹, base seca) */
  Y_i: number;
  /** Fração útil/manejável da área nativa f_i (adimensional, 0 a 1) */
  f_i: number;
  /** Poder Calorífico Inferior PCI (MJ·kg⁻¹ = GJ·t⁻¹), faixa [15, 18] */
  PCI: number;
  /** Eficiência global de conversão energética η (adimensional), faixa [0.20, 0.30] */
  eta: number;
}

export interface RegimePELConfig {
  id: RegimePEL;
  label: string;
  shortLabel: string;
  Y_i: number;
  Y_i_min: number;
  Y_i_max: number;
  f_i: number;
  f_i_min: number;
  f_i_max: number;
  PCI: number;
  eta: number;
  descricao: string;
  fonte: string;
}

export const REGIMES_PEL: Record<RegimePEL, RegimePELConfig> = {
  caatinga_pmfs: {
    id: "caatinga_pmfs",
    label: "Caatinga Nativa sob PMFS (Realista)",
    shortLabel: "Caatinga PMFS",
    Y_i: 2.1,
    Y_i_min: 1.5,
    Y_i_max: 4.0,
    f_i: 0.20,
    f_i_min: 0.05,
    f_i_max: 0.30,
    PCI: 16.5,
    eta: 0.25,
    descricao:
      "Incremento médio anual sustentável da Caatinga nativa sob Plano de Manejo Florestal Sustentável (talhões rotativos de 15–20 anos) e fração manejável de 20%.",
    fonte: "Gariglio et al. (2010) / Rede de Manejo Florestal da Caatinga (SFB/APNE)",
  },
  floresta_energetica: {
    id: "floresta_energetica",
    label: "Floresta Energética / Teto do Artigo",
    shortLabel: "Teto Artigo",
    Y_i: 10.0,
    Y_i_min: 8.0,
    Y_i_max: 15.0,
    f_i: 1.0,
    f_i_min: 0.05,
    f_i_max: 1.0,
    PCI: 16.5,
    eta: 0.25,
    descricao:
      "Premissa teórica da Seção 4 do artigo (plantios energéticos adensados de sabiá, 8–15 t/ha/ano) aplicada sobre a área elegível sem corte fracionado (f_i = 1,0).",
    fonte: "Drumond (2013, EMBRAPA Semiárido) / Artigo Modelo (Seção 4)",
  },
};

export const FAIXA_LITERATURA = {
  Y_i: {
    min: 1.5,
    max: 15.0,
    default: REGIMES_PEL.caatinga_pmfs.Y_i,
    unit: "t·ha⁻¹·ano⁻¹",
    label: "Produtividade de biomassa seca (Y_i)",
    fonte: "Caatinga PMFS: 1,5–4,0 (Gariglio et al., 2010) | Plantio: 8–15 (Drumond, 2013)",
  },
  f_i: {
    min: 0.05,
    max: 1.0,
    default: REGIMES_PEL.caatinga_pmfs.f_i,
    unit: "fração",
    label: "Fração útil sob manejo sustentável (f_i)",
    fonte: "Eq. 2 do artigo; padrão PMFS rotativo = 20% (0,20)",
  },
  PCI: {
    min: 15,
    max: 18,
    default: 16.5,
    unit: "MJ·kg⁻¹",
    label: "Poder calorífico inferior (PCI)",
    fonte: "Faixa da literatura para lenha da Caatinga (15–18 MJ·kg⁻¹ = GJ·t⁻¹)",
  },
  eta: {
    min: 0.20,
    max: 0.30,
    default: 0.25,
    unit: "adimensional",
    label: "Eficiência de conversão termodinâmica (η)",
    fonte: "Faixa da literatura do artigo (0,20–0,30)",
  },
} as const;

export const DEFAULT_LITERATURA_PARAMS: LiteraturaParams = {
  Y_i: REGIMES_PEL.caatinga_pmfs.Y_i,
  f_i: REGIMES_PEL.caatinga_pmfs.f_i,
  PCI: REGIMES_PEL.caatinga_pmfs.PCI,
  eta: REGIMES_PEL.caatinga_pmfs.eta,
};

export const ARTIGO_LITERATURA_PARAMS: LiteraturaParams = {
  Y_i: REGIMES_PEL.floresta_energetica.Y_i,
  f_i: REGIMES_PEL.floresta_energetica.f_i,
  PCI: REGIMES_PEL.floresta_energetica.PCI,
  eta: REGIMES_PEL.floresta_energetica.eta,
};

/** Piso paramétrico do IVS para evitar divisão por zero quando IVS ≈ 0 */
export const IVS_PARAMETRIC_FLOOR = 0.05;

/** Pesos padrão equiponderados para as 4 carências reais do IVS (Eq. 4, Censo 2022) */
export const DEFAULT_IVS_WEIGHTS = [0.25, 0.25, 0.25, 0.25];

/** Referências físicas e estatísticas oficiais usadas para contextualizar escalas */
export const EPE_CONSUMO_RESIDENCIAL_CE_KWH_MES = 132.46;
export const EPE_CONSUMO_RESIDENCIAL_CE_MWH_ANO = 1.58952;
export const DENSIDADE_MADEIRA_CAATINGA_T_M3 = 0.73; // Gariglio et al. / RMFC (~710–740 kg/m³)
export const BIOMASSA_MEDIA_IFN_CE_THA = 34.5; // SFB / IFN-CE
export const SALARIO_MINIMO_2022 = 1212.0; // Lei nº 14.358/2022

export interface CarenciasIVS {
  /** Proporção de domicílios sem ligação à rede geral de água (0–1, Censo 2022 T6803) */
  agua: number;
  /** Proporção de domicílios sem rede coletora ou fossa séptica adequada (0–1, Censo 2022 T6806) */
  esgoto: number;
  /** Proporção de domicílios sem coleta direta de lixo (0–1, Censo 2022 T6892) */
  lixo: number;
  /** Déficit do rendimento nominal mediano mensal (14+ anos) vs. salário mínimo 2022 (0–1, Censo 2022 T10299) */
  renda: number;
}

/**
 * Converte Gigajoules (GJ) para Megawatts-hora (MWh). 1 MWh = 3,6 GJ.
 */
export function gjToMwh(gj: number): number {
  return Number((gj / 3.6).toFixed(2));
}

/**
 * Normaliza vetor de pesos para garantir soma exatamente igual a 1.
 */
export function normalizeWeights(weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (sum <= 0) {
    const eq = 1 / weights.length;
    return weights.map(() => eq);
  }
  return weights.map((w) => w / sum);
}

/**
 * Eq. 1 / Eq. 2: Potencial Energético Local (PEL)
 * PEL = A_i · f_i · Y_i · PCI · η
 *
 * Unidade resultante: GJ·ano⁻¹ (Gigajoules por ano).
 */
export function calcPEL(
  areaHa: number | null | undefined,
  params: Partial<LiteraturaParams> = {}
): number | null {
  if (areaHa === null || areaHa === undefined || isNaN(areaHa) || areaHa < 0) {
    return null;
  }

  const f_i = params.f_i ?? DEFAULT_LITERATURA_PARAMS.f_i;
  const Y_i = params.Y_i ?? DEFAULT_LITERATURA_PARAMS.Y_i;
  const PCI = params.PCI ?? DEFAULT_LITERATURA_PARAMS.PCI;
  const eta = params.eta ?? DEFAULT_LITERATURA_PARAMS.eta;

  if (f_i < 0 || f_i > 1 || Y_i < 0 || PCI < 0 || eta < 0 || eta > 1) {
    return null;
  }

  const pel = areaHa * f_i * Y_i * PCI * eta;
  return Number(pel.toFixed(2));
}

/**
 * Eq. 4: Índice de Vulnerabilidade Social (IVS)
 * IVS = 1 - Σ w_k·X_k = Σ w_k·C_k
 * DIREÇÃO: IVS alto = MAIS vulnerável (maior carência socioeconômica).
 */
export function calcIVS(
  carencias: CarenciasIVS | null | undefined,
  weights: number[] = DEFAULT_IVS_WEIGHTS
): number | null {
  if (!carencias) return null;

  const { agua, esgoto, lixo, renda } = carencias;
  if (
    agua === undefined || agua === null || isNaN(agua) ||
    esgoto === undefined || esgoto === null || isNaN(esgoto) ||
    lixo === undefined || lixo === null || isNaN(lixo) ||
    renda === undefined || renda === null || isNaN(renda)
  ) {
    return null;
  }

  const w = normalizeWeights(weights);
  const rawIvs = w[0] * agua + w[1] * esgoto + w[2] * lixo + w[3] * renda;
  const clamped = Math.max(0, Math.min(1, rawIvs));
  return Number(clamped.toFixed(4));
}

export interface IVSStarOptions {
  /** Fator de penalidade por seca δ_seca ≥ 0 (padrão 0) */
  droughtPenalty?: number;
  /** Piso paramétrico documentado (padrão 0.05) */
  floor?: number;
}

/**
 * Eq. 5: IVS* com penalidade de seca opcional e piso paramétrico
 * IVS* = max(IVS · (1 + δ_seca), ε_floor)
 */
export function calcIVSStar(
  ivs: number | null | undefined,
  options: IVSStarOptions = {}
): number | null {
  if (ivs === null || ivs === undefined || isNaN(ivs)) {
    return null;
  }

  const droughtPenalty = Math.max(0, options.droughtPenalty ?? 0);
  const floor = options.floor ?? IVS_PARAMETRIC_FLOOR;

  const penalizado = ivs * (1 + droughtPenalty);
  const finalVal = Math.max(penalizado, floor);
  return Number(finalVal.toFixed(4));
}

/**
 * Eq. 6 (Lente 1 — Prontidão Bioenergética): IPSE = PEL / IVS*
 */
export function calcIPSE(
  pel: number | null | undefined,
  ivsStar: number | null | undefined
): number | null {
  if (
    pel === null || pel === undefined || isNaN(pel) ||
    ivsStar === null || ivsStar === undefined || isNaN(ivsStar) ||
    ivsStar <= 0
  ) {
    return null;
  }

  return Number((pel / ivsStar).toFixed(2));
}

/**
 * Lente 2 (Prioridade de Inclusão Social): IPSE_inclusao = PEL · IVS*
 * Combina alto estoque de biomassa elegível com alta carência social para priorizar investimento público.
 */
export function calcIPSEInclusao(
  pel: number | null | undefined,
  ivsStar: number | null | undefined
): number | null {
  if (
    pel === null || pel === undefined || isNaN(pel) ||
    ivsStar === null || ivsStar === undefined || isNaN(ivsStar) ||
    ivsStar < 0
  ) {
    return null;
  }

  return Number((pel * ivsStar).toFixed(2));
}

/**
 * Eq. 7: Normalização Min-Max entre os municípios avaliados (0–1)
 */
export function normalizeMinMax(
  values: (number | null | undefined)[]
): (number | null)[] {
  const validVals = values.filter((v): v is number => v !== null && v !== undefined && !isNaN(v));
  if (validVals.length === 0) {
    return values.map(() => null);
  }

  const min = Math.min(...validVals);
  const max = Math.max(...validVals);

  return values.map((v) => {
    if (v === null || v === undefined || isNaN(v)) return null;
    if (max === min) return 1.0;
    const norm = (v - min) / (max - min);
    return Number(Math.max(0, Math.min(1, norm)).toFixed(3));
  });
}

export function calcMediana(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return sorted[mid];
}

export interface QuadranteInfo {
  id: QuadranteId;
  titulo: string;
  resumo: string;
  acaoPlanejamento: string;
  badgeClass: string;
}

export function classificarQuadrante(
  pel: number,
  ivs: number,
  medianaPel: number,
  medianaIvs: number
): QuadranteInfo {
  const altoPel = pel >= medianaPel;
  const altoIvs = ivs >= medianaIvs;

  if (altoPel && altoIvs) {
    return {
      id: "prioridade_inclusao",
      titulo: "Prioridade de Inclusão Socioenergética",
      resumo: "Alta oferta de biomassa + alta vulnerabilidade social",
      acaoPlanejamento:
        "Priorizar saneamento básico, fogões ecoeficientes/biodigestores e manejo comunitário (PMFS + PSA) para que a bioenergia reduza carências locais.",
      badgeClass: "bg-primary/15 text-primary border-primary/30",
    };
  }
  if (altoPel && !altoIvs) {
    return {
      id: "pronto_escala",
      titulo: "Pronto para Escala Bioenergética",
      resumo: "Alta oferta de biomassa + menor vulnerabilidade relativa",
      acaoPlanejamento:
        "Estruturar cadeias produtivas certificadas (PMFS, SAFs comerciais, bioindústria e rotas avançadas) com menor risco de déficit básico.",
      badgeClass: "bg-success/15 text-success border-success/30",
    };
  }
  if (!altoPel && altoIvs) {
    return {
      id: "urgencia_social",
      titulo: "Urgência Social e Restauração",
      resumo: "Menor estoque relativo de biomassa + alta vulnerabilidade",
      acaoPlanejamento:
        "Foco prioritário em infraestrutura essencial (água, esgoto, resíduos, renda) e recuperação ecológica/SAFs antes de qualquer exploração lenhosa.",
      badgeClass: "bg-destructive/15 text-destructive border-destructive/30",
    };
  }
  return {
    id: "conservacao_eficiencia",
    titulo: "Conservação e Eficiência Urbana/Rural",
    resumo: "Menor área de biomassa + menor vulnerabilidade relativa",
    acaoPlanejamento:
      "Priorizar eficiência energética, solar distribuída, aproveitamento de resíduos/biogás e proteção rigorosa dos remanescentes nativos.",
    badgeClass: "bg-hydro/15 text-hydro border-hydro/30",
  };
}

export interface IIEComponente {
  chave: string;
  nome: string;
  valorBruto: number;
  unidade: string;
  normalizado: number;
  peso: number;
}

export interface IIEDetalhe {
  valor: number;
  componentes: IIEComponente[];
}

/**
 * Calcula o Índice de Práticas Agroecológicas e Energia Rural (IIE) de forma transparente:
 * média equiponderada (25% cada) das 4 variáveis reais do Censo Agropecuário 2017
 * normalizadas por Min-Max entre os municípios da amostra.
 */
export function calcIIETransparenteGrupo(
  items: Array<{
    safs_pct: number;
    adubacao_organica_pct: number;
    orientacao_tecnica_pct: number;
    energia_solar_estab_pct: number;
  }>
): IIEDetalhe[] {
  const safsNorm = normalizeMinMax(items.map((x) => x.safs_pct));
  const adubNorm = normalizeMinMax(items.map((x) => x.adubacao_organica_pct));
  const assistNorm = normalizeMinMax(items.map((x) => x.orientacao_tecnica_pct));
  const solarNorm = normalizeMinMax(items.map((x) => x.energia_solar_estab_pct));

  return items.map((item, idx) => {
    const s = safsNorm[idx] ?? 0;
    const a = adubNorm[idx] ?? 0;
    const t = assistNorm[idx] ?? 0;
    const sol = solarNorm[idx] ?? 0;
    const media = Number(((s + a + t + sol) / 4).toFixed(2));
    return {
      valor: media,
      componentes: [
        { chave: "safs", nome: "Sistemas Agroflorestais (SAFs)", valorBruto: item.safs_pct, unidade: "% estab.", normalizado: s, peso: 0.25 },
        { chave: "adubacao", nome: "Adubação Orgânica", valorBruto: item.adubacao_organica_pct, unidade: "% estab.", normalizado: a, peso: 0.25 },
        { chave: "assistencia", nome: "Orientação Técnica Rural", valorBruto: item.orientacao_tecnica_pct, unidade: "% estab.", normalizado: t, peso: 0.25 },
        { chave: "solar", nome: "Energia Solar Rural", valorBruto: item.energia_solar_estab_pct, unidade: "% estab.", normalizado: sol, peso: 0.25 },
      ],
    };
  });
}

export interface IGLDetalhe {
  valor: number;
  iqm: number;
  associativismo_norm: number;
}

/**
 * Calcula o Índice de Gestão de Resíduos e Associativismo (IGL) de forma transparente:
 * média equiponderada (50% IQM IPECE 2026 [0–1] + 50% Associativismo Rural Censo Agro 2017 [0–1]).
 */
export function calcIGLTransparente(iqm: number, associativismoPct: number): IGLDetalhe {
  const iqmClamped = Math.max(0, Math.min(1, iqm));
  const assocNorm = Math.max(0, Math.min(1, associativismoPct / 100));
  const valor = Number(((iqmClamped * 0.5) + (assocNorm * 0.5)).toFixed(2));
  return {
    valor,
    iqm: Number(iqmClamped.toFixed(2)),
    associativismo_norm: Number(assocNorm.toFixed(2)),
  };
}

/**
 * Classificação textual e semântica do IVS (alto = mais vulnerável).
 */
export function classifyIVS(ivs: number | null | undefined): {
  label: string;
  variant: "success" | "warning" | "destructive" | "muted";
  colorClass: string;
} {
  if (ivs === null || ivs === undefined || isNaN(ivs)) {
    return { label: "Dados indisponíveis", variant: "muted", colorClass: "text-muted-foreground" };
  }
  if (ivs < 0.25) {
    return { label: "Baixa vulnerabilidade", variant: "success", colorClass: "text-success" };
  }
  if (ivs <= 0.45) {
    return { label: "Vulnerabilidade moderada", variant: "warning", colorClass: "text-accent-readable" };
  }
  return { label: "Alta vulnerabilidade", variant: "destructive", colorClass: "text-destructive" };
}

export function getIVSBarColor(ivs: number): string {
  if (ivs < 0.25) return "bg-success";
  if (ivs <= 0.45) return "bg-accent";
  return "bg-destructive";
}

export function classifyIPSENorm(norm: number | null | undefined): {
  label: string;
  variant: "destructive" | "warning" | "success" | "muted";
} {
  if (norm === null || norm === undefined || isNaN(norm)) {
    return { label: "Não calculável", variant: "muted" };
  }
  if (norm < 0.3) return { label: "Baixo (relativo)", variant: "destructive" };
  if (norm < 0.6) return { label: "Moderado (relativo)", variant: "warning" };
  return { label: "Alto (relativo)", variant: "success" };
}
