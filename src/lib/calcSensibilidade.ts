/**
 * MOTOR DE SENSIBILIDADE GLOBAL (OCDE/JRC), SOBOL E FRONTEIRA DE PARETO — PLATAFORMA PITS
 *
 * Princípios científicos implementados:
 * 1. Reprodutibilidade determinística via PRNG Mulberry32 com semente explícita.
 * 2. Robustez de índice composto conforme OCDE/JRC (Handbook on Constructing Composite Indicators, 2008):
 *    amostragem Dirichlet no simplex de pesos do IVS (Σ w_k = 1) + incerteza biofísica nas faixas
 *    auditadas da literatura (Y_i, f_i, PCI, η) + penalidade de seca (δ_seca).
 * 3. Índices de Sobol / Jansen (1ª ordem S_i e ordem total S_Ti) para decomposição de variância.
 * 4. Extração exata de Fronteira de Pareto não-dominada acoplada ao motor físico real calcSimulador.ts.
 * 5. Neutralidade estrita: nenhuma função muta municipiosReais ou altera o IPSE oficial (ΔIPSE = 0).
 */

import type { MunicipioPits } from "@/data/municipiosData";
import {
  calcPEL,
  calcIVS,
  calcIVSStar,
  calcIPSE,
  calcIPSEInclusao,
  calcMediana,
  classificarQuadrante,
  gjToMwh,
  REGIMES_PEL,
  DEFAULT_IVS_WEIGHTS,
  FAIXA_LITERATURA,
  type RegimePEL,
  type LenteAnalitica,
} from "@/lib/calcPits";
import {
  calcProjecaoSimulada,
  DEFAULT_CENARIO_VARS,
  type CenarioVars,
  type SimulacaoContexto,
} from "@/lib/calcSimulador";
import {
  calcSimulacaoBiogas,
  CONSTANTES_BIOENERGIA,
  type BiogasSimulacaoInput,
} from "@/lib/calcBioenergia";
import {
  calcRotaA,
  calcRotaB,
  calcBiogasRebanhoPPM,
  limiteEstequiometricoRotaB,
  type RebanhoPPMInput,
} from "@/lib/calcH2";

/** PRNG determinístico Mulberry32 retornando valores em (0, 1) */
export function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const raw = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return Math.min(1 - 1e-12, Math.max(1e-12, raw));
  };
}

/** Amostra vetor de 4 pesos no simplex via Dirichlet(alpha, alpha, alpha, alpha) (alpha inteiro >= 1) */
export function sampleDirichlet4(rng: () => number, alpha = 1): [number, number, number, number] {
  const kInt = Math.max(1, Math.round(alpha));
  const g = [0, 0, 0, 0];
  for (let i = 0; i < 4; i++) {
    let acc = 0;
    for (let j = 0; j < kInt; j++) {
      acc += -Math.log(rng());
    }
    g[i] = acc;
  }
  const sum = g[0] + g[1] + g[2] + g[3];
  return [g[0] / sum, g[1] / sum, g[2] / sum, g[3] / sum];
}

function percentile(sortedAsc: number[], p: number): number {
  if (sortedAsc.length === 0) return 0;
  const idx = Math.max(0, Math.min(sortedAsc.length - 1, (p / 100) * (sortedAsc.length - 1)));
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sortedAsc[lo];
  const frac = idx - lo;
  return sortedAsc[lo] * (1 - frac) + sortedAsc[hi] * frac;
}

/** Correlação de postos de Spearman entre dois vetores de postos */
export function calcSpearman(x: number[], y: number[]): number {
  const n = x.length;
  if (n < 2 || n !== y.length) return 0;
  const meanX = x.reduce((s, v) => s + v, 0) / n;
  const meanY = y.reduce((s, v) => s + v, 0) / n;
  let num = 0;
  let denX = 0;
  let denY = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i] - meanX;
    const dy = y[i] - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  const den = Math.sqrt(denX * denY);
  return den === 0 ? 0 : num / den;
}

/** Correlação de postos tau-b de Kendall */
export function calcKendallTau(x: number[], y: number[]): number {
  const n = x.length;
  if (n < 2 || n !== y.length) return 0;
  let concordant = 0;
  let discordant = 0;
  let tiesX = 0;
  let tiesY = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const dx = Math.sign(x[i] - x[j]);
      const dy = Math.sign(y[i] - y[j]);
      if (dx === 0 && dy === 0) {
        tiesX++;
        tiesY++;
      } else if (dx === 0) {
        tiesX++;
      } else if (dy === 0) {
        tiesY++;
      } else if (dx === dy) {
        concordant++;
      } else {
        discordant++;
      }
    }
  }
  const den = Math.sqrt((concordant + discordant + tiesX) * (concordant + discordant + tiesY));
  return den === 0 ? 0 : (concordant - discordant) / den;
}

function roundN(val: number, decimals = 3): number {
  return Number(val.toFixed(decimals));
}

export interface MonteCarloOptions {
  iteracoes?: number;
  seed?: number;
  lente?: LenteAnalitica;
  regime?: RegimePEL;
  concentracaoDirichlet?: number;
  incluirIncertezaPEL?: boolean;
  incluirIncertezaSeca?: boolean;
}

export interface MunicipioRobustezMC {
  codigoIBGE: string;
  municipio: string;
  rankBase: number;
  rankMedio: number;
  rankMediano: number;
  rankP5: number;
  rankP95: number;
  amplitudeRank: number;
  probTop3Pct: number;
  estabilidadeQuadrantePct: number;
  quadranteBase: string;
  pelP5MWh: number;
  pelMedianoMWh: number;
  pelP95MWh: number;
  ivsP5: number;
  ivsMediano: number;
  ivsP95: number;
}

export interface RobustezRankingMCResult {
  iteracoes: number;
  seed: number;
  lente: LenteAnalitica;
  regime: RegimePEL;
  spearmanMedio: number;
  spearmanP5: number;
  kendallTauMedio: number;
  estabilidadeMediaQuadrantePct: number;
  municipios: MunicipioRobustezMC[];
}

function computeRankMap(scored: { codigoIBGE: string; score: number }[]): Map<string, number> {
  const sorted = [...scored].sort((a, b) => b.score - a.score || a.codigoIBGE.localeCompare(b.codigoIBGE));
  const map = new Map<string, number>();
  sorted.forEach((item, idx) => map.set(item.codigoIBGE, idx + 1));
  return map;
}

/**
 * Executa análise Monte Carlo OCDE/JRC sobre o ranking IPSE e estabilidade de quadrantes.
 */
export function calcRobustezRankingMC(
  municipios: MunicipioPits[],
  options: MonteCarloOptions = {}
): RobustezRankingMCResult {
  const iteracoes = Math.max(50, Math.min(5000, Math.round(options.iteracoes ?? 1000)));
  const seed = options.seed ?? 42;
  const lente: LenteAnalitica = options.lente ?? "prontidao";
  const regime: RegimePEL = options.regime ?? "caatinga_pmfs";
  const alpha = options.concentracaoDirichlet ?? 1;
  const incluirIncertezaPEL = options.incluirIncertezaPEL ?? true;
  const incluirIncertezaSeca = options.incluirIncertezaSeca ?? true;

  const regCfg = REGIMES_PEL[regime];
  const rng = createMulberry32(seed);

  // Linha de base oficial determinística para o regime e lente escolhidos
  const baseEval = municipios.map((m) => {
    const pel = calcPEL(m.area_nativa_ha, {
      Y_i: regCfg.Y_i,
      f_i: regCfg.f_i,
      PCI: regCfg.PCI,
      eta: regCfg.eta,
    }) ?? 0;
    const ivs = calcIVS(m.carencias, DEFAULT_IVS_WEIGHTS) ?? m.IVS;
    const ivsStar = calcIVSStar(ivs, { droughtPenalty: 0 }) ?? m.IVS_star;
    const score =
      lente === "inclusao"
        ? (calcIPSEInclusao(pel, ivsStar) ?? 0)
        : (calcIPSE(pel, ivsStar) ?? 0);
    return { codigoIBGE: m.codigoIBGE, municipio: m.municipio, pel, ivs, score };
  });

  const baseMedPel = calcMediana(baseEval.map((e) => e.pel));
  const baseMedIvs = calcMediana(baseEval.map((e) => e.ivs));
  const baseRankMap = computeRankMap(baseEval);
  const baseQuadranteMap = new Map<string, string>();
  baseEval.forEach((e) => {
    baseQuadranteMap.set(e.codigoIBGE, classificarQuadrante(e.pel, e.ivs, baseMedPel, baseMedIvs).id);
  });
  const baseRankVector = municipios.map((m) => baseRankMap.get(m.codigoIBGE)!);

  const ranksByMun = new Map<string, number[]>();
  const pelByMun = new Map<string, number[]>();
  const ivsByMun = new Map<string, number[]>();
  const quadHitsByMun = new Map<string, number>();

  for (const m of municipios) {
    ranksByMun.set(m.codigoIBGE, []);
    pelByMun.set(m.codigoIBGE, []);
    ivsByMun.set(m.codigoIBGE, []);
    quadHitsByMun.set(m.codigoIBGE, 0);
  }

  const spearmans: number[] = [];
  const kendalls: number[] = [];

  for (let it = 0; it < iteracoes; it++) {
    const weights = sampleDirichlet4(rng, alpha);

    // Parâmetros biofísicos globais sorteados na faixa do regime
    const fGlobal = incluirIncertezaPEL
      ? regCfg.f_i_min + rng() * (regCfg.f_i_max - regCfg.f_i_min)
      : regCfg.f_i;
    const pciGlobal = incluirIncertezaPEL
      ? FAIXA_LITERATURA.PCI.min + rng() * (FAIXA_LITERATURA.PCI.max - FAIXA_LITERATURA.PCI.min)
      : regCfg.PCI;
    const etaGlobal = incluirIncertezaPEL
      ? FAIXA_LITERATURA.eta.min + rng() * (FAIXA_LITERATURA.eta.max - FAIXA_LITERATURA.eta.min)
      : regCfg.eta;
    const droughtGlobal = incluirIncertezaSeca ? rng() * 0.3 : 0;

    const iterEval = municipios.map((m) => {
      // Heterogeneidade local de produtividade Y_i dentro da faixa auditada do regime
      const yLocal = incluirIncertezaPEL
        ? regCfg.Y_i_min + rng() * (regCfg.Y_i_max - regCfg.Y_i_min)
        : regCfg.Y_i;
      const pel = calcPEL(m.area_nativa_ha, {
        Y_i: yLocal,
        f_i: fGlobal,
        PCI: pciGlobal,
        eta: etaGlobal,
      }) ?? 0;
      const ivs = calcIVS(m.carencias, weights) ?? m.IVS;
      // Modulação local de estresse hídrico quando a normal climática é baixa
      const fatorClima = m.clima_normal_mm !== null && m.clima_normal_mm < 750 ? 1.15 : 1.0;
      const ivsStar = calcIVSStar(ivs, { droughtPenalty: Math.min(0.35, droughtGlobal * fatorClima) }) ?? ivs;
      const score =
        lente === "inclusao"
          ? (calcIPSEInclusao(pel, ivsStar) ?? 0)
          : (calcIPSE(pel, ivsStar) ?? 0);
      return { codigoIBGE: m.codigoIBGE, pel, ivs, score };
    });

    const iterRankMap = computeRankMap(iterEval);
    const iterMedPel = calcMediana(iterEval.map((e) => e.pel));
    const iterMedIvs = calcMediana(iterEval.map((e) => e.ivs));

    const iterRankVector = municipios.map((m) => iterRankMap.get(m.codigoIBGE)!);
    spearmans.push(calcSpearman(baseRankVector, iterRankVector));
    kendalls.push(calcKendallTau(baseRankVector, iterRankVector));

    for (const e of iterEval) {
      const r = iterRankMap.get(e.codigoIBGE)!;
      ranksByMun.get(e.codigoIBGE)!.push(r);
      pelByMun.get(e.codigoIBGE)!.push(gjToMwh(e.pel));
      ivsByMun.get(e.codigoIBGE)!.push(e.ivs);
      const qId = classificarQuadrante(e.pel, e.ivs, iterMedPel, iterMedIvs).id;
      if (qId === baseQuadranteMap.get(e.codigoIBGE)) {
        quadHitsByMun.set(e.codigoIBGE, (quadHitsByMun.get(e.codigoIBGE) ?? 0) + 1);
      }
    }
  }

  const spearmansSorted = [...spearmans].sort((a, b) => a - b);
  const spearmanMedio = spearmans.reduce((s, v) => s + v, 0) / spearmans.length;
  const kendallTauMedio = kendalls.reduce((s, v) => s + v, 0) / kendalls.length;

  const resumoMunicipios: MunicipioRobustezMC[] = municipios
    .map((m) => {
      const ranks = [...ranksByMun.get(m.codigoIBGE)!].sort((a, b) => a - b);
      const pels = [...pelByMun.get(m.codigoIBGE)!].sort((a, b) => a - b);
      const ivss = [...ivsByMun.get(m.codigoIBGE)!].sort((a, b) => a - b);
      const rankMedio = ranks.reduce((s, v) => s + v, 0) / ranks.length;
      const rankP5 = Math.round(percentile(ranks, 5));
      const rankP95 = Math.round(percentile(ranks, 95));
      const rankMediano = roundN(percentile(ranks, 50), 1);
      const probTop3 = (ranks.filter((r) => r <= 3).length / ranks.length) * 100;
      const estQuad = ((quadHitsByMun.get(m.codigoIBGE) ?? 0) / iteracoes) * 100;

      const baseItem = baseEval.find((b) => b.codigoIBGE === m.codigoIBGE)!;
      const qTitulo = classificarQuadrante(baseItem.pel, baseItem.ivs, baseMedPel, baseMedIvs).titulo;

      return {
        codigoIBGE: m.codigoIBGE,
        municipio: m.municipio,
        rankBase: baseRankMap.get(m.codigoIBGE)!,
        rankMedio: roundN(rankMedio, 2),
        rankMediano,
        rankP5,
        rankP95,
        amplitudeRank: rankP95 - rankP5,
        probTop3Pct: roundN(probTop3, 1),
        estabilidadeQuadrantePct: roundN(estQuad, 1),
        quadranteBase: qTitulo,
        pelP5MWh: roundN(percentile(pels, 5), 0),
        pelMedianoMWh: roundN(percentile(pels, 50), 0),
        pelP95MWh: roundN(percentile(pels, 95), 0),
        ivsP5: roundN(percentile(ivss, 5), 4),
        ivsMediano: roundN(percentile(ivss, 50), 4),
        ivsP95: roundN(percentile(ivss, 95), 4),
      };
    })
    .sort((a, b) => a.rankBase - b.rankBase);

  const estabilidadeMediaQuadrantePct =
    resumoMunicipios.reduce((s, m) => s + m.estabilidadeQuadrantePct, 0) /
    Math.max(1, resumoMunicipios.length);

  return {
    iteracoes,
    seed,
    lente,
    regime,
    spearmanMedio: roundN(spearmanMedio, 4),
    spearmanP5: roundN(percentile(spearmansSorted, 5), 4),
    kendallTauMedio: roundN(kendallTauMedio, 4),
    estabilidadeMediaQuadrantePct: roundN(estabilidadeMediaQuadrantePct, 1),
    municipios: resumoMunicipios,
  };
}

export interface SobolFatorResult {
  fator: string;
  rotulo: string;
  s1: number;
  sT: number;
  participacaoSTPct: number;
}

export interface SensibilidadeSobolResult {
  municipio: string;
  amostrasBase: number;
  seed: number;
  lente: LenteAnalitica;
  regime: RegimePEL;
  fatores: SobolFatorResult[];
}

/**
 * Calcula índices de sensibilidade de variância (Saltelli S1 e Jansen ST) para o IPSE de um município
 * frente a 6 fatores ortogonais: Y_i, f_i, PCI, η, δ_seca e vetor de pesos do IVS.
 */
export function calcSensibilidadeSobolIPSE(
  m: MunicipioPits,
  options: { amostrasBase?: number; seed?: number; lente?: LenteAnalitica; regime?: RegimePEL } = {}
): SensibilidadeSobolResult {
  const N = Math.max(128, Math.min(2048, Math.round(options.amostrasBase ?? 512)));
  const seed = options.seed ?? 101;
  const lente: LenteAnalitica = options.lente ?? "prontidao";
  const regime: RegimePEL = options.regime ?? "caatinga_pmfs";
  const regCfg = REGIMES_PEL[regime];
  const rng = createMulberry32(seed);

  // 6 fatores: [0: Y_i, 1: f_i, 2: PCI, 3: eta, 4: seca, 5: pesosIVS]
  interface SampleRow {
    y: number;
    f: number;
    pci: number;
    eta: number;
    seca: number;
    weights: [number, number, number, number];
  }

  const drawRow = (): SampleRow => ({
    y: regCfg.Y_i_min + rng() * (regCfg.Y_i_max - regCfg.Y_i_min),
    f: regCfg.f_i_min + rng() * (regCfg.f_i_max - regCfg.f_i_min),
    pci: FAIXA_LITERATURA.PCI.min + rng() * (FAIXA_LITERATURA.PCI.max - FAIXA_LITERATURA.PCI.min),
    eta: FAIXA_LITERATURA.eta.min + rng() * (FAIXA_LITERATURA.eta.max - FAIXA_LITERATURA.eta.min),
    seca: rng() * 0.3,
    weights: sampleDirichlet4(rng, 1),
  });

  const evalRow = (row: SampleRow): number => {
    const pel = calcPEL(m.area_nativa_ha, {
      Y_i: row.y,
      f_i: row.f,
      PCI: row.pci,
      eta: row.eta,
    }) ?? 0;
    const ivs = calcIVS(m.carencias, row.weights) ?? m.IVS;
    const ivsStar = calcIVSStar(ivs, { droughtPenalty: row.seca }) ?? ivs;
    return lente === "inclusao"
      ? (calcIPSEInclusao(pel, ivsStar) ?? 0)
      : (calcIPSE(pel, ivsStar) ?? 0);
  };

  const A: SampleRow[] = [];
  const B: SampleRow[] = [];
  const fA: number[] = [];
  const fB: number[] = [];

  for (let i = 0; i < N; i++) {
    const ra = drawRow();
    const rb = drawRow();
    A.push(ra);
    B.push(rb);
    fA.push(evalRow(ra));
    fB.push(evalRow(rb));
  }

  const allY = [...fA, ...fB];
  const meanY = allY.reduce((s, v) => s + v, 0) / allY.length;
  const varY = allY.reduce((s, v) => s + (v - meanY) ** 2, 0) / allY.length;

  const specs: { key: keyof SampleRow; fator: string; rotulo: string }[] = [
    { key: "y", fator: "Y_i", rotulo: "Produtividade Biomassa (Y_i)" },
    { key: "f", fator: "f_i", rotulo: "Fração Manejável (f_i)" },
    { key: "pci", fator: "PCI", rotulo: "Poder Calorífico (PCI)" },
    { key: "eta", fator: "eta", rotulo: "Eficiência Conversão (η)" },
    { key: "seca", fator: "delta_seca", rotulo: "Estresse Hídrico (δ_seca)" },
    { key: "weights", fator: "pesos_IVS", rotulo: "Pesos do IVS (Simplex)" },
  ];

  const rawFactors = specs.map((spec) => {
    let sumS1 = 0;
    let sumST = 0;
    for (let i = 0; i < N; i++) {
      const ab: SampleRow = { ...A[i], [spec.key]: B[i][spec.key] };
      const fAB = evalRow(ab);
      sumS1 += fB[i] * (fAB - fA[i]);
      sumST += (fA[i] - fAB) ** 2;
    }
    const s1 = varY > 0 ? Math.max(0, sumS1 / (N * varY)) : 0;
    const sT = varY > 0 ? Math.max(0, sumST / (2 * N * varY)) : 0;
    return { fator: spec.fator, rotulo: spec.rotulo, s1, sT };
  });

  const sumSTTotal = rawFactors.reduce((s, r) => s + r.sT, 0);
  const fatores: SobolFatorResult[] = rawFactors
    .map((r) => ({
      fator: r.fator,
      rotulo: r.rotulo,
      s1: roundN(r.s1, 4),
      sT: roundN(r.sT, 4),
      participacaoSTPct: sumSTTotal > 0 ? roundN((r.sT / sumSTTotal) * 100, 1) : 0,
    }))
    .sort((a, b) => b.sT - a.sT);

  return {
    municipio: m.municipio,
    amostrasBase: N,
    seed,
    lente,
    regime,
    fatores,
  };
}

/**
 * Inversão analítica exata da Distribuição Triangular Truncada sobre [min, mode, max].
 * Garante suporte compacto estrito (min <= X <= max), impedindo violações de tetos
 * termodinâmicos ou estequiométricos em realizações Monte Carlo (EVO-002).
 */
export function sampleTriangular(
  rng: () => number,
  min: number,
  mode: number,
  max: number
): number {
  const a = Math.min(min, max);
  const b = Math.max(min, max);
  if (b - a <= 1e-12) return a;
  const c = Math.max(a, Math.min(b, mode));
  const u = rng();
  const fc = (c - a) / (b - a);
  if (u < fc) {
    return a + Math.sqrt(u * (b - a) * (c - a));
  }
  return b - Math.sqrt((1 - u) * (b - a) * (b - c));
}

export interface IntervaloProbabilistico {
  p5: number;
  p50: number;
  p95: number;
  media: number;
  detMin: number;
  detTipico: number;
  detMax: number;
}

export interface IncertezaBiogasMCResult {
  amostrasBase: number;
  totalAvaliacoes: number;
  seed: number;
  eletricaMWh: IntervaloProbabilistico;
  ch4RecuperavelNm3: IntervaloProbabilistico;
  fatoresSobol: SobolFatorResult[];
}

export interface IncertezaBiogasMCOptions {
  amostrasBase?: number;
  seed?: number;
}

/**
 * Propagação de incerteza Monte Carlo (Triangular Truncada) e Decomposição de Variância
 * Sobol/Jansen (S1, ST) para o Simulador de Biogás (EVO-002).
 * Neutralidade absoluta: ΔIPSE = 0. Retorna null quando os dados de entrada são inválidos/ausentes.
 */
export function calcIncertezaBiogasMC(
  input: BiogasSimulacaoInput | null | undefined,
  options: IncertezaBiogasMCOptions = {}
): IncertezaBiogasMCResult | null {
  const base = calcSimulacaoBiogas(input);
  if (!base || !input) return null;

  const N = Math.max(128, Math.min(2048, Math.round(options.amostrasBase ?? 512)));
  const seed = options.seed ?? 42;
  const rng = createMulberry32(seed);

  const fMode = input.fatorColeta;
  const fMin = fMode > 0 ? Math.min(fMode, Math.max(0.05, Number((fMode * 0.8).toFixed(4)))) : 0;
  const fMax = fMode > 0 ? Math.max(fMode, Math.min(1.0, Number((fMode * 1.2).toFixed(4)))) : 0;

  const etaBioMode = input.eficienciaBiodigestor;
  const etaBioMin = Math.min(etaBioMode, Math.max(0.4, Number((etaBioMode - 0.1).toFixed(4))));
  const etaBioMax = Math.max(etaBioMode, Math.min(0.85, Number((etaBioMode + 0.1).toFixed(4))));

  const etaEl = CONSTANTES_BIOENERGIA.ETA_ELETRICA_OTTO_BIOGAS;
  const bmpPalma = CONSTANTES_BIOENERGIA.PALMA_CODIGESTAO.bmp_nm3_ch4_kg_vs;
  const temPalma = (input.codigestaoPalmaHa ?? 0) > 0;

  // Pré-calcula CH4 bruto do rebanho (independente dos fatores operacionais sorteados)
  const ch4BrutoRebanho =
    base.detalhePorEspecie.reduce((s, d) => s + d.ch4_bruto_nm3_ano, 0);
  const vsPalmaKgAno = temPalma
    ? (input.codigestaoPalmaHa ?? 0) *
      CONSTANTES_BIOENERGIA.PALMA_CODIGESTAO.produtividade_ms_t_ha_ano *
      1000 *
      CONSTANTES_BIOENERGIA.PALMA_CODIGESTAO.vs_frac_ms
    : 0;

  interface BiogasRow {
    fColeta: number;
    etaBio: number;
    etaEl: number;
    bmpPalma: number;
  }

  const drawRow = (): BiogasRow => ({
    fColeta: sampleTriangular(rng, fMin, fMode, fMax),
    etaBio: sampleTriangular(rng, etaBioMin, etaBioMode, etaBioMax),
    etaEl: sampleTriangular(rng, etaEl.min, etaEl.tipico, etaEl.max),
    bmpPalma: temPalma
      ? sampleTriangular(rng, bmpPalma.min, bmpPalma.tipico, bmpPalma.max)
      : bmpPalma.tipico,
  });

  const evalCh4 = (r: BiogasRow): number => {
    const ch4Rebanho = ch4BrutoRebanho * r.fColeta * r.etaBio;
    const ch4Palma = temPalma ? vsPalmaKgAno * r.bmpPalma * r.etaBio : 0;
    return ch4Rebanho + ch4Palma;
  };

  const evalEletricaMWh = (r: BiogasRow): number => {
    const ch4 = evalCh4(r);
    const energiaQuimMWh = (ch4 * CONSTANTES_BIOENERGIA.PCI_CH4_MJ_NM3) / 3600;
    return energiaQuimMWh * r.etaEl;
  };

  const A: BiogasRow[] = [];
  const B: BiogasRow[] = [];
  const fA: number[] = [];
  const fB: number[] = [];
  const ch4Samples: number[] = [];

  for (let i = 0; i < N; i++) {
    const ra = drawRow();
    const rb = drawRow();
    A.push(ra);
    B.push(rb);
    fA.push(evalEletricaMWh(ra));
    fB.push(evalEletricaMWh(rb));
    ch4Samples.push(evalCh4(ra), evalCh4(rb));
  }

  const allEl = [...fA, ...fB];
  const elSorted = [...allEl].sort((a, b) => a - b);
  const ch4Sorted = [...ch4Samples].sort((a, b) => a - b);

  const meanEl = allEl.reduce((s, v) => s + v, 0) / allEl.length;
  const varEl = allEl.reduce((s, v) => s + (v - meanEl) ** 2, 0) / allEl.length;
  const meanCh4 = ch4Samples.reduce((s, v) => s + v, 0) / ch4Samples.length;

  const specs: { key: keyof BiogasRow; fator: string; rotulo: string }[] = [
    ...(fMax > fMin
      ? [{ key: "fColeta" as const, fator: "f_coleta", rotulo: "Fator de Coleta (f_coleta)" }]
      : []),
    { key: "etaBio", fator: "eta_bio", rotulo: "Eficiência Biodigestão (η_bio)" },
    { key: "etaEl", fator: "eta_el_otto", rotulo: "Eficiência Elétrica Otto (η_e)" },
    ...(temPalma
      ? [{ key: "bmpPalma" as const, fator: "bmp_palma", rotulo: "BMP Palma Forrageira" }]
      : []),
  ];

  const rawFactors = specs.map((spec) => {
    let sumS1 = 0;
    let sumST = 0;
    for (let i = 0; i < N; i++) {
      const ab: BiogasRow = { ...A[i], [spec.key]: B[i][spec.key] };
      const fAB = evalEletricaMWh(ab);
      sumS1 += fB[i] * (fAB - fA[i]);
      sumST += (fA[i] - fAB) ** 2;
    }
    const s1 = varEl > 0 ? Math.max(0, sumS1 / (N * varEl)) : 0;
    const sT = varEl > 0 ? Math.max(0, sumST / (2 * N * varEl)) : 0;
    return { fator: spec.fator, rotulo: spec.rotulo, s1, sT };
  });

  const sumSTTotal = rawFactors.reduce((s, r) => s + r.sT, 0);
  const fatoresSobol: SobolFatorResult[] = rawFactors
    .map((r) => ({
      fator: r.fator,
      rotulo: r.rotulo,
      s1: roundN(r.s1, 4),
      sT: roundN(r.sT, 4),
      participacaoSTPct: sumSTTotal > 0 ? roundN((r.sT / sumSTTotal) * 100, 1) : 0,
    }))
    .sort((a, b) => b.sT - a.sT);

  const detMinEl = evalEletricaMWh({
    fColeta: fMin,
    etaBio: etaBioMin,
    etaEl: etaEl.min,
    bmpPalma: bmpPalma.min,
  });
  const detMaxEl = evalEletricaMWh({
    fColeta: fMax,
    etaBio: etaBioMax,
    etaEl: etaEl.max,
    bmpPalma: bmpPalma.max,
  });
  const detMinCh4 = evalCh4({
    fColeta: fMin,
    etaBio: etaBioMin,
    etaEl: etaEl.min,
    bmpPalma: bmpPalma.min,
  });
  const detMaxCh4 = evalCh4({
    fColeta: fMax,
    etaBio: etaBioMax,
    etaEl: etaEl.max,
    bmpPalma: bmpPalma.max,
  });

  return {
    amostrasBase: N,
    totalAvaliacoes: N * (specs.length + 2),
    seed,
    eletricaMWh: {
      p5: roundN(percentile(elSorted, 5), 2),
      p50: roundN(percentile(elSorted, 50), 2),
      p95: roundN(percentile(elSorted, 95), 2),
      media: roundN(meanEl, 2),
      detMin: roundN(detMinEl, 2),
      detTipico: base.rotasUsoFinal.eletrica.geracao_mwh_ano.tipico,
      detMax: roundN(detMaxEl, 2),
    },
    ch4RecuperavelNm3: {
      p5: roundN(percentile(ch4Sorted, 5), 0),
      p50: roundN(percentile(ch4Sorted, 50), 0),
      p95: roundN(percentile(ch4Sorted, 95), 0),
      media: roundN(meanCh4, 0),
      detMin: roundN(detMinCh4, 0),
      detTipico: base.ch4_recuperavel_nm3_ano.tipico,
      detMax: roundN(detMaxCh4, 0),
    },
    fatoresSobol,
  };
}

export type IncertezaH2MCInput =
  | {
      rota: "ROTA_A";
      areaHa: number | null | undefined;
      produtividadeBase: number;
      fracaoManejo: number;
      isCultivoAgricola: boolean;
      rendimento: { min: number; tipico: number; max: number };
      tetoEstequiometricoKgKg: number;
      pciBiomassa: number;
    }
  | {
      rota: "ROTA_B";
      modoBiogas: "ppm" | "manual";
      rebanho?: RebanhoPPMInput | null;
      fatorColeta?: number;
      volumeCH4Manual?: number;
      rendimentoMol?: { min: number; tipico: number; max: number };
      perdaPsa?: { min: number; tipico: number; max: number };
    };

export interface IncertezaH2MCResult {
  rota: "ROTA_A" | "ROTA_B";
  amostrasBase: number;
  totalAvaliacoes: number;
  seed: number;
  pelH2MWh: IntervaloProbabilistico;
  massaH2Toneladas: IntervaloProbabilistico;
  demandaAguaM3: IntervaloProbabilistico;
  fatoresSobol: SobolFatorResult[];
}

/**
 * Propagação de incerteza Monte Carlo (Triangular Truncada) e Sensibilidade Sobol/Jansen (S1, ST)
 * para as Rotas A e B do Simulador de Hidrogênio Renovável (EVO-002).
 * Respeita estritamente os tetos estequiométricos e ΔIPSE = 0.
 */
export function calcIncertezaH2MC(
  input: IncertezaH2MCInput | null | undefined,
  options: IncertezaBiogasMCOptions = {}
): IncertezaH2MCResult | null {
  if (!input) return null;
  const N = Math.max(128, Math.min(2048, Math.round(options.amostrasBase ?? 512)));
  const seed = options.seed ?? 42;
  const rng = createMulberry32(seed);

  if (input.rota === "ROTA_A") {
    if (
      input.areaHa === null ||
      input.areaHa === undefined ||
      isNaN(input.areaHa) ||
      input.areaHa <= 0 ||
      input.tetoEstequiometricoKgKg <= 0
    ) {
      return null;
    }

    const teto = Math.min(0.18, input.tetoEstequiometricoKgKg);
    const yH2Min = Math.min(input.rendimento.min, teto);
    const yH2Mode = Math.min(input.rendimento.tipico, teto);
    const yH2Max = Math.min(input.rendimento.max, teto);
    if (yH2Min <= 0 || yH2Mode <= 0 || yH2Max <= 0) return null;

    const regPmfs = REGIMES_PEL.caatinga_pmfs;
    const prodMin = input.isCultivoAgricola
      ? Number((input.produtividadeBase * 0.85).toFixed(3))
      : Math.min(input.produtividadeBase, regPmfs.Y_i_min);
    const prodMode = input.produtividadeBase;
    const prodMax = input.isCultivoAgricola
      ? Number((input.produtividadeBase * 1.15).toFixed(3))
      : Math.max(input.produtividadeBase, regPmfs.Y_i_max);

    const fMode = input.isCultivoAgricola ? 1.0 : input.fracaoManejo;
    const fMin = input.isCultivoAgricola
      ? 1.0
      : Math.min(fMode, Math.max(0.05, Number((fMode * 0.75).toFixed(4))));
    const fMax = input.isCultivoAgricola
      ? 1.0
      : Math.max(fMode, Math.min(0.3, Number((fMode * 1.25).toFixed(4))));

    const baseRes = calcRotaA(input.areaHa, prodMode, fMode, 0, yH2Mode, input.pciBiomassa);
    if (!baseRes) return null;

    interface RowA {
      yH2: number;
      prod: number;
      f: number;
    }

    const drawRow = (): RowA => ({
      yH2: sampleTriangular(rng, yH2Min, yH2Mode, yH2Max),
      prod: sampleTriangular(rng, prodMin, prodMode, prodMax),
      f: sampleTriangular(rng, fMin, fMode, fMax),
    });

    const evalRow = (r: RowA) =>
      calcRotaA(input.areaHa, r.prod, r.f, 0, r.yH2, input.pciBiomassa)!;

    const A: RowA[] = [];
    const B: RowA[] = [];
    const fA: number[] = [];
    const fB: number[] = [];
    const massaSamples: number[] = [];
    const aguaSamples: number[] = [];

    for (let i = 0; i < N; i++) {
      const ra = drawRow();
      const rb = drawRow();
      A.push(ra);
      B.push(rb);
      const resA = evalRow(ra);
      const resB = evalRow(rb);
      fA.push(resA.pel_h2_mwh_ano);
      fB.push(resB.pel_h2_mwh_ano);
      massaSamples.push(resA.massa_h2_kg_ano / 1000, resB.massa_h2_kg_ano / 1000);
      aguaSamples.push(resA.demanda_agua_m3_ano, resB.demanda_agua_m3_ano);
    }

    const allPel = [...fA, ...fB];
    const pelSorted = [...allPel].sort((a, b) => a - b);
    const massaSorted = [...massaSamples].sort((a, b) => a - b);
    const aguaSorted = [...aguaSamples].sort((a, b) => a - b);

    const meanPel = allPel.reduce((s, v) => s + v, 0) / allPel.length;
    const varPel = allPel.reduce((s, v) => s + (v - meanPel) ** 2, 0) / allPel.length;
    const meanMassa = massaSamples.reduce((s, v) => s + v, 0) / massaSamples.length;
    const meanAgua = aguaSamples.reduce((s, v) => s + v, 0) / aguaSamples.length;

    const specs: { key: keyof RowA; fator: string; rotulo: string }[] = [
      { key: "yH2", fator: "y_H2", rotulo: "Rendimento Termoquímico (y_H2)" },
      { key: "prod", fator: "Y_i", rotulo: "Produtividade Biomassa (Y_i)" },
      ...(!input.isCultivoAgricola && fMax > fMin
        ? [{ key: "f" as const, fator: "f_i", rotulo: "Fração Manejável PMFS (f_i)" }]
        : []),
    ];

    const rawFactors = specs.map((spec) => {
      let sumS1 = 0;
      let sumST = 0;
      for (let i = 0; i < N; i++) {
        const ab: RowA = { ...A[i], [spec.key]: B[i][spec.key] };
        const fAB = evalRow(ab).pel_h2_mwh_ano;
        sumS1 += fB[i] * (fAB - fA[i]);
        sumST += (fA[i] - fAB) ** 2;
      }
      const s1 = varPel > 0 ? Math.max(0, sumS1 / (N * varPel)) : 0;
      const sT = varPel > 0 ? Math.max(0, sumST / (2 * N * varPel)) : 0;
      return { fator: spec.fator, rotulo: spec.rotulo, s1, sT };
    });

    const sumSTTotal = rawFactors.reduce((s, r) => s + r.sT, 0);
    const fatoresSobol: SobolFatorResult[] = rawFactors
      .map((r) => ({
        fator: r.fator,
        rotulo: r.rotulo,
        s1: roundN(r.s1, 4),
        sT: roundN(r.sT, 4),
        participacaoSTPct: sumSTTotal > 0 ? roundN((r.sT / sumSTTotal) * 100, 1) : 0,
      }))
      .sort((a, b) => b.sT - a.sT);

    const detMin = evalRow({ yH2: yH2Min, prod: prodMin, f: fMin });
    const detMax = evalRow({ yH2: yH2Max, prod: prodMax, f: fMax });

    return {
      rota: "ROTA_A",
      amostrasBase: N,
      totalAvaliacoes: N * (specs.length + 2),
      seed,
      pelH2MWh: {
        p5: roundN(percentile(pelSorted, 5), 2),
        p50: roundN(percentile(pelSorted, 50), 2),
        p95: roundN(percentile(pelSorted, 95), 2),
        media: roundN(meanPel, 2),
        detMin: detMin.pel_h2_mwh_ano,
        detTipico: baseRes.pel_h2_mwh_ano,
        detMax: detMax.pel_h2_mwh_ano,
      },
      massaH2Toneladas: {
        p5: roundN(percentile(massaSorted, 5), 2),
        p50: roundN(percentile(massaSorted, 50), 2),
        p95: roundN(percentile(massaSorted, 95), 2),
        media: roundN(meanMassa, 2),
        detMin: roundN(detMin.massa_h2_kg_ano / 1000, 2),
        detTipico: roundN(baseRes.massa_h2_kg_ano / 1000, 2),
        detMax: roundN(detMax.massa_h2_kg_ano / 1000, 2),
      },
      demandaAguaM3: {
        p5: roundN(percentile(aguaSorted, 5), 2),
        p50: roundN(percentile(aguaSorted, 50), 2),
        p95: roundN(percentile(aguaSorted, 95), 2),
        media: roundN(meanAgua, 2),
        detMin: detMin.demanda_agua_m3_ano,
        detTipico: baseRes.demanda_agua_m3_ano,
        detMax: detMax.demanda_agua_m3_ano,
      },
      fatoresSobol,
    };
  }

  // ROTA_B: Reforma a Vapor de Biogás (BSR) + PSA
  const tetoMol = limiteEstequiometricoRotaB();
  const rendMol = input.rendimentoMol ?? { min: 2.4, tipico: 2.75, max: 2.95 };
  const rMin = Math.min(rendMol.min, tetoMol);
  const rMode = Math.min(rendMol.tipico, tetoMol);
  const rMax = Math.min(rendMol.max, tetoMol);

  const perda = input.perdaPsa ?? { min: 0.1, tipico: 0.18, max: 0.25 };

  let ch4BrutoBase = 0;
  let fMin = 1;
  let fMode = 1;
  let fMax = 1;
  const usaColeta = input.modoBiogas === "ppm";

  if (usaColeta) {
    const fc = input.fatorColeta ?? 0.15;
    const bioBase = calcBiogasRebanhoPPM(input.rebanho, fc, 0.65);
    if (!bioBase || bioBase.ch4_bruto_nm3_ano <= 0) return null;
    ch4BrutoBase = bioBase.ch4_bruto_nm3_ano * 0.65; // CH4 recuperável para f_coleta = 1
    fMode = fc;
    fMin = Math.min(fc, Math.max(0.05, Number((fc * 0.75).toFixed(4))));
    fMax = Math.max(fc, Math.min(0.5, Number((fc * 1.25).toFixed(4))));
  } else {
    const vol = input.volumeCH4Manual ?? 0;
    if (isNaN(vol) || vol <= 0) return null;
    ch4BrutoBase = vol;
  }

  const baseResB = calcRotaB(ch4BrutoBase * fMode, rMode, perda.tipico);
  if (!baseResB) return null;

  interface RowB {
    rendMol: number;
    perdaPsa: number;
    fColeta: number;
  }

  const drawRowB = (): RowB => ({
    rendMol: sampleTriangular(rng, rMin, rMode, rMax),
    perdaPsa: sampleTriangular(rng, perda.min, perda.tipico, perda.max),
    fColeta: usaColeta ? sampleTriangular(rng, fMin, fMode, fMax) : 1,
  });

  const evalRowB = (r: RowB) =>
    calcRotaB(ch4BrutoBase * r.fColeta, r.rendMol, r.perdaPsa)!;

  const A: RowB[] = [];
  const B: RowB[] = [];
  const fA: number[] = [];
  const fB: number[] = [];
  const massaSamples: number[] = [];
  const aguaSamples: number[] = [];

  for (let i = 0; i < N; i++) {
    const ra = drawRowB();
    const rb = drawRowB();
    A.push(ra);
    B.push(rb);
    const resA = evalRowB(ra);
    const resB = evalRowB(rb);
    fA.push(resA.pel_h2_mwh_ano);
    fB.push(resB.pel_h2_mwh_ano);
    massaSamples.push(resA.massa_h2_kg_ano / 1000, resB.massa_h2_kg_ano / 1000);
    aguaSamples.push(resA.demanda_agua_m3_ano, resB.demanda_agua_m3_ano);
  }

  const allPel = [...fA, ...fB];
  const pelSorted = [...allPel].sort((a, b) => a - b);
  const massaSorted = [...massaSamples].sort((a, b) => a - b);
  const aguaSorted = [...aguaSamples].sort((a, b) => a - b);

  const meanPel = allPel.reduce((s, v) => s + v, 0) / allPel.length;
  const varPel = allPel.reduce((s, v) => s + (v - meanPel) ** 2, 0) / allPel.length;
  const meanMassa = massaSamples.reduce((s, v) => s + v, 0) / massaSamples.length;
  const meanAgua = aguaSamples.reduce((s, v) => s + v, 0) / aguaSamples.length;

  const specsB: { key: keyof RowB; fator: string; rotulo: string }[] = [
    ...(usaColeta && fMax > fMin
      ? [{ key: "fColeta" as const, fator: "f_coleta", rotulo: "Fator de Coleta de Dejetos (f_coleta)" }]
      : []),
    { key: "rendMol", fator: "y_mol_bsr", rotulo: "Rendimento BSR (mol H₂/mol CH₄)" },
    { key: "perdaPsa", fator: "perda_psa", rotulo: "Perda de Purificação PSA" },
  ];

  const rawFactorsB = specsB.map((spec) => {
    let sumS1 = 0;
    let sumST = 0;
    for (let i = 0; i < N; i++) {
      const ab: RowB = { ...A[i], [spec.key]: B[i][spec.key] };
      const fAB = evalRowB(ab).pel_h2_mwh_ano;
      sumS1 += fB[i] * (fAB - fA[i]);
      sumST += (fA[i] - fAB) ** 2;
    }
    const s1 = varPel > 0 ? Math.max(0, sumS1 / (N * varPel)) : 0;
    const sT = varPel > 0 ? Math.max(0, sumST / (2 * N * varPel)) : 0;
    return { fator: spec.fator, rotulo: spec.rotulo, s1, sT };
  });

  const sumSTTotalB = rawFactorsB.reduce((s, r) => s + r.sT, 0);
  const fatoresSobolB: SobolFatorResult[] = rawFactorsB
    .map((r) => ({
      fator: r.fator,
      rotulo: r.rotulo,
      s1: roundN(r.s1, 4),
      sT: roundN(r.sT, 4),
      participacaoSTPct: sumSTTotalB > 0 ? roundN((r.sT / sumSTTotalB) * 100, 1) : 0,
    }))
    .sort((a, b) => b.sT - a.sT);

  const detMinB = evalRowB({ rendMol: rMin, perdaPsa: perda.max, fColeta: fMin });
  const detMaxB = evalRowB({ rendMol: rMax, perdaPsa: perda.min, fColeta: fMax });

  return {
    rota: "ROTA_B",
    amostrasBase: N,
    totalAvaliacoes: N * (specsB.length + 2),
    seed,
    pelH2MWh: {
      p5: roundN(percentile(pelSorted, 5), 2),
      p50: roundN(percentile(pelSorted, 50), 2),
      p95: roundN(percentile(pelSorted, 95), 2),
      media: roundN(meanPel, 2),
      detMin: detMinB.pel_h2_mwh_ano,
      detTipico: baseResB.pel_h2_mwh_ano,
      detMax: detMaxB.pel_h2_mwh_ano,
    },
    massaH2Toneladas: {
      p5: roundN(percentile(massaSorted, 5), 2),
      p50: roundN(percentile(massaSorted, 50), 2),
      p95: roundN(percentile(massaSorted, 95), 2),
      media: roundN(meanMassa, 2),
      detMin: roundN(detMinB.massa_h2_kg_ano / 1000, 2),
      detTipico: roundN(baseResB.massa_h2_kg_ano / 1000, 2),
      detMax: roundN(detMaxB.massa_h2_kg_ano / 1000, 2),
    },
    demandaAguaM3: {
      p5: roundN(percentile(aguaSorted, 5), 2),
      p50: roundN(percentile(aguaSorted, 50), 2),
      p95: roundN(percentile(aguaSorted, 95), 2),
      media: roundN(meanAgua, 2),
      detMin: detMinB.demanda_agua_m3_ano,
      detTipico: baseResB.demanda_agua_m3_ano,
      detMax: detMaxB.demanda_agua_m3_ano,
    },
    fatoresSobol: fatoresSobolB,
  };
}

export interface ParetoConfig {
  horizonte: number;
  anoInicial: number;
  /** Limite combinado de esforço anual: 100% dividido entre frente ambiental (ha/ano + PSA + lenha) e social (redução p.p. IVS) */
  esforcoTotalPct?: number;
  maxHaAno?: number;
  maxSocialPP?: number;
  orcamentoPsaMax?: number;
  psaCustoHaAno?: number;
  passos?: number;
}

export interface ParetoPortfolioPonto {
  id: string;
  perfil: "max_energia" | "equilibrado" | "max_inclusao" | "intermediario";
  alocacaoBioenergiaPct: number;
  alocacaoSocialPct: number;
  deltaPelMWh: number;
  reducaoIVS: number;
  ipseNormFinal: number;
  lenhaPoupadaM3Ano: number;
  quadranteFinal: string;
  vars: CenarioVars;
}

export interface FronteiraParetoResult {
  municipio: string;
  horizonte: number;
  candidatosAvaliados: number;
  fronteira: ParetoPortfolioPonto[];
  destaques: {
    maxEnergia: ParetoPortfolioPonto;
    equilibrado: ParetoPortfolioPonto;
    maxInclusao: ParetoPortfolioPonto;
  };
}

/**
 * Extrai a Fronteira de Pareto exata (não-dominada) maximizando ganho energético (ΔPEL em MWh/ano)
 * e redução de vulnerabilidade social (-ΔIVS) sobre o motor físico calcSimulador.ts.
 */
export function calcFronteiraParetoSimulador(
  m: MunicipioPits,
  ctx: SimulacaoContexto,
  config: ParetoConfig
): FronteiraParetoResult {
  const horizonte = Math.max(1, config.horizonte);
  const anoInicial = config.anoInicial;
  const maxHaAno = Math.max(20, config.maxHaAno ?? 350);
  const maxSocialPP = Math.max(4, config.maxSocialPP ?? 40);
  const orcamentoPsaMax = Math.max(0, config.orcamentoPsaMax ?? 300_000);
  const psaCusto = Math.max(50, config.psaCustoHaAno ?? DEFAULT_CENARIO_VARS.psa_custo_ha_ano);
  const passos = Math.max(10, Math.min(40, Math.round(config.passos ?? 20)));

  interface RawCandidate {
    alocBio: number;
    deltaPelMWh: number;
    reducaoIVS: number;
    ipseNormFinal: number;
    lenhaPoupadaM3Ano: number;
    quadranteFinal: string;
    vars: CenarioVars;
  }

  const candidates: RawCandidate[] = [];
  // Explora trade-off entre alocação bioenergética (alpha) e alocação social (1 - alpha),
  // e internamente varia mix restauração vs. SAF (beta)
  const betas = [0.25, 0.5, 0.75];

  for (let i = 0; i <= passos; i++) {
    const alpha = i / passos; // 0 = 100% social, 1 = 100% bioenergia
    const socialShare = 1 - alpha;

    for (const beta of betas) {
      const totalHa = maxHaAno * alpha;
      const safsHa = Math.round(Math.min(300, totalHa * beta));
      const reflorHa = Math.round(Math.min(500, totalHa * (1 - beta)));
      const redLenha = Math.round(Math.min(80, 10 + 70 * alpha));
      const psaRec = Math.round(Math.min(500_000, orcamentoPsaMax * alpha));

      // Aloca redução social proporcionalmente às maiores carências reais do município
      const somaCar = Math.max(
        0.01,
        m.carencias.agua + m.carencias.esgoto + m.carencias.lixo + m.carencias.renda
      );
      const budgetPP = maxSocialPP * socialShare;
      const redAgua = Math.min(25, roundN(budgetPP * (m.carencias.agua / somaCar), 1));
      const redEsgoto = Math.min(25, roundN(budgetPP * (m.carencias.esgoto / somaCar), 1));
      const redLixo = Math.min(25, roundN(budgetPP * (m.carencias.lixo / somaCar), 1));
      const redRenda = Math.min(25, roundN(budgetPP * (m.carencias.renda / somaCar), 1));

      const vars: CenarioVars = {
        reflorestamento_ha_ano: reflorHa,
        safs_ha_ano: safsHa,
        reducaoLenha_pct: redLenha,
        psa_recursos_ano: psaRec,
        psa_custo_ha_ano: psaCusto,
        reducao_agua_pp: redAgua,
        reducao_esgoto_pp: redEsgoto,
        reducao_lixo_pp: redLixo,
        reducao_renda_pp: redRenda,
      };

      const proj = calcProjecaoSimulada(m, vars, horizonte, anoInicial, ctx);
      const fim = proj[proj.length - 1];
      const deltaPelMWh = roundN(fim.pelSimuladoMWh - gjToMwh(fim.pelBaseGJ), 1);
      const reducaoIVS = roundN(Math.max(0, fim.ivsBase - fim.ivsSimulado), 4);

      candidates.push({
        alocBio: Math.round(alpha * 100),
        deltaPelMWh,
        reducaoIVS,
        ipseNormFinal: fim.simulado,
        lenhaPoupadaM3Ano: fim.lenhaPoupadaM3Ano,
        quadranteFinal: fim.quadrante.titulo,
        vars,
      });
    }
  }

  // Filtragem exata de não-dominância de Pareto (maximizar deltaPelMWh e reducaoIVS)
  const nonDominated = candidates.filter((p, idxP) => {
    for (let idxQ = 0; idxQ < candidates.length; idxQ++) {
      if (idxP === idxQ) continue;
      const q = candidates[idxQ];
      const geBoth = q.deltaPelMWh >= p.deltaPelMWh && q.reducaoIVS >= p.reducaoIVS;
      const gtOne = q.deltaPelMWh > p.deltaPelMWh || q.reducaoIVS > p.reducaoIVS;
      if (geBoth && gtOne) return false;
      // Desempate determinístico para pontos exatamente idênticos nos 2 objetivos
      if (
        q.deltaPelMWh === p.deltaPelMWh &&
        q.reducaoIVS === p.reducaoIVS &&
        idxQ < idxP
      ) {
        return false;
      }
    }
    return true;
  });

  nonDominated.sort((a, b) => a.deltaPelMWh - b.deltaPelMWh || b.reducaoIVS - a.reducaoIVS);

  const minPel = Math.min(...nonDominated.map((p) => p.deltaPelMWh));
  const maxPel = Math.max(...nonDominated.map((p) => p.deltaPelMWh));
  const minIvs = Math.min(...nonDominated.map((p) => p.reducaoIVS));
  const maxIvs = Math.max(...nonDominated.map((p) => p.reducaoIVS));
  const spanPel = Math.max(1e-6, maxPel - minPel);
  const spanIvs = Math.max(1e-6, maxIvs - minIvs);

  // Ponto joelho (mais próximo ao Ponto Utopia (1, 1) normalizado)
  let bestKneeIdx = 0;
  let bestDist = Infinity;
  nonDominated.forEach((p, idx) => {
    const nPel = (p.deltaPelMWh - minPel) / spanPel;
    const nIvs = (p.reducaoIVS - minIvs) / spanIvs;
    const dist = Math.hypot(1 - nPel, 1 - nIvs);
    if (dist < bestDist) {
      bestDist = dist;
      bestKneeIdx = idx;
    }
  });

  const maxInclusaoIdx = 0;
  const maxEnergiaIdx = nonDominated.length - 1;

  const fronteira: ParetoPortfolioPonto[] = nonDominated.map((p, idx) => {
    let perfil: ParetoPortfolioPonto["perfil"] = "intermediario";
    if (idx === maxEnergiaIdx) perfil = "max_energia";
    else if (idx === maxInclusaoIdx) perfil = "max_inclusao";
    else if (idx === bestKneeIdx) perfil = "equilibrado";

    return {
      id: `pareto_${idx}`,
      perfil,
      alocacaoBioenergiaPct: p.alocBio,
      alocacaoSocialPct: 100 - p.alocBio,
      deltaPelMWh: p.deltaPelMWh,
      reducaoIVS: p.reducaoIVS,
      ipseNormFinal: p.ipseNormFinal,
      lenhaPoupadaM3Ano: p.lenhaPoupadaM3Ano,
      quadranteFinal: p.quadranteFinal,
      vars: p.vars,
    };
  });

  return {
    municipio: m.municipio,
    horizonte,
    candidatosAvaliados: candidates.length,
    fronteira,
    destaques: {
      maxEnergia: fronteira[maxEnergiaIdx],
      equilibrado: fronteira[bestKneeIdx],
      maxInclusao: fronteira[maxInclusaoIdx],
    },
  };
}
