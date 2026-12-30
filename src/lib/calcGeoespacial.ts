/**
 * MOTOR DE INTELIGÊNCIA GEOESPACIAL — PLATAFORMA PITS
 *
 * Implementa sobre as malhas e centróides reais do IBGE (data/processed/malhas_ibge.json):
 * 1. Matriz de distâncias geodésicas (fórmula de Haversine sobre WGS84, R = 6.371,0088 km).
 * 2. Matriz de pesos espaciais padronizada por linha (W): k-vizinhos mais próximos (k-NN)
 *    ou inverso da distância com raio de corte.
 * 3. Índice de Moran Global (I) e Índices Locais LISA (I_i, Anselin 1995) com permutações
 *    determinísticas (Mulberry32) garantindo a identidade exata (1/n) Σ I_i = I.
 * 4. Identificação de Polos e Corredores Bioenergéticos Cooperativos (PEL + Biogás CH4 combinados).
 * 5. Neutralidade estrita no IPSE (ΔIPSE = 0) e declaração explícita de poder amostral (n = 10).
 */

import type { MunicipioPits } from "@/data/municipiosData";
import { getMalhaLocalIBGE } from "@/lib/ibgeApi";
import { gjToMwh } from "@/lib/calcPits";
import { createMulberry32 } from "@/lib/calcSensibilidade";

const EARTH_RADIUS_KM = 6371.0088;

export type VariavelEspacialId =
  | "pel_mwh"
  | "biogas_ch4_nm3"
  | "ivs"
  | "ipse_prontidao"
  | "ipse_inclusao"
  | "densidade_biomassa";

export type LisaQuadranteId = "HH" | "LL" | "HL" | "LH";

export interface VariavelEspacialMeta {
  id: VariavelEspacialId;
  rotulo: string;
  unidade: string;
  descricao: string;
}

export const VARIAVEIS_ESPACIAIS: VariavelEspacialMeta[] = [
  {
    id: "pel_mwh",
    rotulo: "Potencial Energético Local (PEL)",
    unidade: "MWh/ano",
    descricao: "Oferta bioenergética anual sob o regime PMFS ativo.",
  },
  {
    id: "biogas_ch4_nm3",
    rotulo: "Potencial Teórico Biogás (CH₄ PPM)",
    unidade: "Nm³ CH₄/ano",
    descricao: "Metano biogênico recuperável dos rebanhos IBGE PPM (IPCC 2019, coleta 15%).",
  },
  {
    id: "ivs",
    rotulo: "Vulnerabilidade Social (IVS)",
    unidade: "índice (0–1)",
    descricao: "Carências combinadas do Censo 2022 (água, esgoto, lixo, renda).",
  },
  {
    id: "ipse_prontidao",
    rotulo: "IPSE Prontidão (PEL ÷ IVS*)",
    unidade: "GJ/ano eq.",
    descricao: "Excedente bioenergético por unidade de vulnerabilidade social.",
  },
  {
    id: "ipse_inclusao",
    rotulo: "IPSE Inclusão Social (PEL × IVS*)",
    unidade: "índice composto",
    descricao: "Prioridade de investimento socioenergético (alta biomassa + alta vulnerabilidade).",
  },
  {
    id: "densidade_biomassa",
    rotulo: "Densidade de Biomassa (IFN-CE)",
    unidade: "t/ha",
    descricao: "Estoque médio de biomassa aérea na vegetação nativa.",
  },
];

export interface CoordenadaMunicipio {
  codigoIBGE: string;
  municipio: string;
  mesorregiao: string;
  lat: number;
  lon: number;
}

export interface DistanciaPar {
  origemIBGE: string;
  origemNome: string;
  destinoIBGE: string;
  destinoNome: string;
  distanciaKm: number;
}

export interface MunicipioLisaItem {
  codigoIBGE: string;
  municipio: string;
  mesorregiao: string;
  lat: number;
  lon: number;
  valor: number;
  zScoreValor: number;
  lagEspacial: number;
  moranLocalI: number;
  pseudoP: number;
  significativoP10: boolean;
  quadrante: LisaQuadranteId;
  rotuloQuadrante: string;
  corHex: string;
}

export interface AnaliseEspacialResult {
  variavel: VariavelEspacialId;
  rotuloVariavel: string;
  unidade: string;
  n: number;
  kVizinhos: number;
  permutacoes: number;
  seed: number;
  moranGlobalI: number;
  esperadoE_I: number;
  zScorePermutacao: number;
  pseudoPGlobal: number;
  interpretacaoGlobal: string;
  avisoAmostral: string;
  itens: MunicipioLisaItem[];
}

export interface CorredorBioenergetico {
  id: string;
  origemIBGE: string;
  origemNome: string;
  origemLat: number;
  origemLon: number;
  destinoIBGE: string;
  destinoNome: string;
  destinoLat: number;
  destinoLon: number;
  distanciaKm: number;
  pelCombinadoMWh: number;
  ch4CombinadoNm3Ano: number;
  lenhaPevsCombinadaM3: number;
  ivsMedio: number;
  perfilSinergia: string;
}

export interface AnaliseCorredoresResult {
  raioMaxKm: number;
  totalParesAvaliados: number;
  corredores: CorredorBioenergetico[];
  vizinhosPorMunicipio: Record<string, { codigoIBGE: string; municipio: string; distanciaKm: number }[]>;
}

function roundN(val: number, decimals = 4): number {
  return Number(val.toFixed(decimals));
}

/** Distância geodésica em km entre dois pontos WGS84 pela fórmula de Haversine */
export function calcDistanciaHaversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  return roundN(EARTH_RADIUS_KM * c, 2);
}

/** Extrai coordenadas reais dos centróides oficiais do IBGE (malhas_ibge.json) */
export function getCoordenadasMunicipios(municipios: MunicipioPits[]): CoordenadaMunicipio[] {
  return municipios.map((m) => {
    const malha = getMalhaLocalIBGE(m.codigoIBGE);
    return {
      codigoIBGE: m.codigoIBGE,
      municipio: m.municipio,
      mesorregiao: malha?.mesorregiao ?? "Ceará",
      lat: malha?.latitude ?? -5.5,
      lon: malha?.longitude ?? -39.0,
    };
  });
}

/** Matriz simétrica de distâncias geodésicas (km) entre todos os municípios */
export function calcMatrizDistanciasKm(coords: CoordenadaMunicipio[]): number[][] {
  const n = coords.length;
  const mat: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const d = calcDistanciaHaversineKm(
        coords[i].lat,
        coords[i].lon,
        coords[j].lat,
        coords[j].lon
      );
      mat[i][j] = d;
      mat[j][i] = d;
    }
  }
  return mat;
}

/** Constrói matriz de pesos espaciais k-NN com ponderação inversa da distância, padronizada por linha (Σ_j w_ij = 1) */
export function buildPesosEspaciaisKNN(distMatrix: number[][], k = 3): number[][] {
  const n = distMatrix.length;
  const kEff = Math.max(1, Math.min(n - 1, Math.round(k)));
  const W: number[][] = Array.from({ length: n }, () => Array(n).fill(0));

  for (let i = 0; i < n; i++) {
    const neighbors = distMatrix[i]
      .map((d, j) => ({ j, d }))
      .filter((item) => item.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, kEff);

    const rawWeights = neighbors.map((nb) => ({
      j: nb.j,
      w: 1 / Math.max(1, nb.d),
    }));
    const sumW = rawWeights.reduce((s, r) => s + r.w, 0);
    for (const rw of rawWeights) {
      W[i][rw.j] = sumW > 0 ? rw.w / sumW : 0;
    }
  }

  return W;
}

export function extractVariavelEspacial(m: MunicipioPits, variavel: VariavelEspacialId): number {
  switch (variavel) {
    case "pel_mwh":
      return gjToMwh(m.PEL);
    case "biogas_ch4_nm3":
      return m.h2_potencial.rotaB_biogas_rebanho_ppm?.ch4_recuperavel_nm3_ano ?? 0;
    case "ivs":
      return m.IVS;
    case "ipse_prontidao":
      return m.IPSE;
    case "ipse_inclusao":
      return m.IPSE_inclusao;
    case "densidade_biomassa":
      return m.estoque_biomassa_t_ha;
  }
}

const LISA_STYLE: Record<LisaQuadranteId, { rotulo: string; corHex: string }> = {
  HH: { rotulo: "Alto–Alto (Polo / Cluster)", corHex: "#2E7D32" },
  LL: { rotulo: "Baixo–Baixo (Baixa Densidade)", corHex: "#2E6B8A" },
  HL: { rotulo: "Alto–Baixo (Polo Isolado)", corHex: "#D4A843" },
  LH: { rotulo: "Baixo–Alto (Enclave / Transição)", corHex: "#C0392B" },
};

function shuffleInPlace<T>(arr: T[], rng: () => number): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
}

/**
 * Calcula Índice de Moran Global (I) e Índices Locais LISA (I_i, Anselin 1995)
 * com teste de permutação determinístico (999 permutações padrão).
 */
export function calcAnaliseEspacialMoranLISA(
  municipios: MunicipioPits[],
  options: {
    variavel?: VariavelEspacialId;
    kVizinhos?: number;
    permutacoes?: number;
    seed?: number;
  } = {}
): AnaliseEspacialResult {
  const variavel: VariavelEspacialId = options.variavel ?? "pel_mwh";
  const kVizinhos = Math.max(1, Math.min(Math.max(1, municipios.length - 1), options.kVizinhos ?? 3));
  const permutacoes = Math.max(99, Math.min(2999, Math.round(options.permutacoes ?? 999)));
  const seed = options.seed ?? 42;

  const meta = VARIAVEIS_ESPACIAIS.find((v) => v.id === variavel) ?? VARIAVEIS_ESPACIAIS[0];
  const coords = getCoordenadasMunicipios(municipios);
  const distMat = calcMatrizDistanciasKm(coords);
  const W = buildPesosEspaciaisKNN(distMat, kVizinhos);
  const n = municipios.length;

  const vals = municipios.map((m) => extractVariavelEspacial(m, variavel));
  const mean = vals.reduce((s, v) => s + v, 0) / Math.max(1, n);
  const m2 = vals.reduce((s, v) => s + (v - mean) ** 2, 0) / Math.max(1, n);
  const std = Math.sqrt(m2);
  const z = std > 0 ? vals.map((v) => (v - mean) / std) : vals.map(() => 0);

  // Lag espacial e Moran Local I_i (exatamente (1/n) Σ I_i = I_global sob W padronizada por linha)
  const lags: number[] = Array(n).fill(0);
  const localI: number[] = Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    let lag = 0;
    for (let j = 0; j < n; j++) {
      lag += W[i][j] * z[j];
    }
    lags[i] = lag;
    localI[i] = z[i] * lag;
  }

  const moranGlobalI = n > 0 ? localI.reduce((s, v) => s + v, 0) / n : 0;
  const esperadoE_I = n > 1 ? -1 / (n - 1) : 0;

  // Teste de permutação global determinístico
  const rng = createMulberry32(seed);
  const simGlobals: number[] = [];
  const idxPool = Array.from({ length: n }, (_, i) => i);
  let extremeGlobal = 0;
  const obsDist = Math.abs(moranGlobalI - esperadoE_I);

  for (let p = 0; p < permutacoes; p++) {
    const perm = [...idxPool];
    shuffleInPlace(perm, rng);
    let acc = 0;
    for (let i = 0; i < n; i++) {
      const zi = z[perm[i]];
      let lagSim = 0;
      for (let j = 0; j < n; j++) {
        if (W[i][j] > 0) lagSim += W[i][j] * z[perm[j]];
      }
      acc += zi * lagSim;
    }
    const iSim = n > 0 ? acc / n : 0;
    simGlobals.push(iSim);
    if (Math.abs(iSim - esperadoE_I) >= obsDist - 1e-12) {
      extremeGlobal++;
    }
  }

  const meanSim = simGlobals.reduce((s, v) => s + v, 0) / simGlobals.length;
  const varSim = simGlobals.reduce((s, v) => s + (v - meanSim) ** 2, 0) / simGlobals.length;
  const stdSim = Math.sqrt(varSim);
  const zScorePermutacao = stdSim > 0 ? (moranGlobalI - meanSim) / stdSim : 0;
  const pseudoPGlobal = (extremeGlobal + 1) / (permutacoes + 1);

  // Permutação condicional LISA (mantém z_i fixo, permuta demais n-1 valores)
  const itens: MunicipioLisaItem[] = [];
  for (let i = 0; i < n; i++) {
    const others = z.filter((_, idx) => idx !== i);
    const activeNeighbors = W[i]
      .map((w, j) => ({ j, w }))
      .filter((nb) => nb.w > 0);
    let extremeLocal = 0;
    const obsLocalAbs = Math.abs(localI[i]);

    for (let p = 0; p < permutacoes; p++) {
      const pool = [...others];
      shuffleInPlace(pool, rng);
      let lagSim = 0;
      for (let mIdx = 0; mIdx < activeNeighbors.length; mIdx++) {
        lagSim += activeNeighbors[mIdx].w * pool[mIdx];
      }
      const localSim = z[i] * lagSim;
      if (Math.abs(localSim) >= obsLocalAbs - 1e-12) {
        extremeLocal++;
      }
    }

    const pseudoP = (extremeLocal + 1) / (permutacoes + 1);
    const quadrante: LisaQuadranteId =
      z[i] >= 0 && lags[i] >= 0
        ? "HH"
        : z[i] < 0 && lags[i] < 0
          ? "LL"
          : z[i] >= 0 && lags[i] < 0
            ? "HL"
            : "LH";

    itens.push({
      codigoIBGE: coords[i].codigoIBGE,
      municipio: coords[i].municipio,
      mesorregiao: coords[i].mesorregiao,
      lat: coords[i].lat,
      lon: coords[i].lon,
      valor: roundN(vals[i], 2),
      zScoreValor: roundN(z[i], 3),
      lagEspacial: roundN(lags[i], 3),
      moranLocalI: roundN(localI[i], 4),
      pseudoP: roundN(pseudoP, 4),
      significativoP10: pseudoP <= 0.1,
      quadrante,
      rotuloQuadrante: LISA_STYLE[quadrante].rotulo,
      corHex: LISA_STYLE[quadrante].corHex,
    });
  }

  let interpretacaoGlobal = "Padrão espacial aleatório / disperso na amostra piloto.";
  if (pseudoPGlobal <= 0.1 && moranGlobalI > esperadoE_I) {
    interpretacaoGlobal =
      "Autocorrelação espacial positiva (tendência de agrupamento regional de valores semelhantes).";
  } else if (pseudoPGlobal <= 0.1 && moranGlobalI < esperadoE_I) {
    interpretacaoGlobal =
      "Autocorrelação espacial negativa (contraste territorial entre municípios vizinhos).";
  }

  return {
    variavel,
    rotuloVariavel: meta.rotulo,
    unidade: meta.unidade,
    n,
    kVizinhos,
    permutacoes,
    seed,
    moranGlobalI: roundN(moranGlobalI, 4),
    esperadoE_I: roundN(esperadoE_I, 4),
    zScorePermutacao: roundN(zScorePermutacao, 3),
    pseudoPGlobal: roundN(pseudoPGlobal, 4),
    interpretacaoGlobal,
    avisoAmostral: `Análise exploratória sobre os ${n} municípios-piloto (k=${kVizinhos} vizinhos inverso-distância). Para inferência estadual completa, expandir para os 184 municípios do Ceará.`,
    itens,
  };
}

/**
 * Identifica Corredores Bioenergéticos Cooperativos entre municípios-piloto dentro de um raio
 * geodésico máximo (ex.: 100 km), combinando PEL e potencial de biogás CH4 (IBGE PPM).
 */
export function calcCorredoresBioenergeticos(
  municipios: MunicipioPits[],
  raioMaxKm = 120
): AnaliseCorredoresResult {
  const coords = getCoordenadasMunicipios(municipios);
  const distMat = calcMatrizDistanciasKm(coords);
  const n = municipios.length;
  const corredores: CorredorBioenergetico[] = [];
  const vizinhosPorMunicipio: Record<
    string,
    { codigoIBGE: string; municipio: string; distanciaKm: number }[]
  > = {};

  for (let i = 0; i < n; i++) {
    vizinhosPorMunicipio[coords[i].codigoIBGE] = coords
      .map((c, j) => ({
        codigoIBGE: c.codigoIBGE,
        municipio: c.municipio,
        distanciaKm: distMat[i][j],
      }))
      .filter((_, j) => j !== i)
      .sort((a, b) => a.distanciaKm - b.distanciaKm);
  }

  let totalParesAvaliados = 0;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      totalParesAvaliados++;
      const d = distMat[i][j];
      if (d <= raioMaxKm) {
        const m1 = municipios[i];
        const m2 = municipios[j];
        const pelComb = roundN(gjToMwh(m1.PEL) + gjToMwh(m2.PEL), 0);
        const ch4Comb =
          (m1.h2_potencial.rotaB_biogas_rebanho_ppm?.ch4_recuperavel_nm3_ano ?? 0) +
          (m2.h2_potencial.rotaB_biogas_rebanho_ppm?.ch4_recuperavel_nm3_ano ?? 0);
        const lenhaComb = m1.lenha_pevs_m3_ano + m2.lenha_pevs_m3_ano;
        const ivsMedio = roundN((m1.IVS + m2.IVS) / 2, 4);

        let perfilSinergia = "Corredor Bioenergético Regional";
        if (d <= 25) {
          perfilSinergia = "Conurbação / Central Cooperativa de Curta Distância";
        } else if (ch4Comb >= 1_500_000) {
          perfilSinergia = "Corredor Agropecuário de Biogás (Alta Escala CH₄)";
        } else if (pelComb >= 200_000) {
          perfilSinergia = "Corredor Florestal PMFS (Alta Oferta de Biomassa)";
        }

        corredores.push({
          id: `${m1.codigoIBGE}_${m2.codigoIBGE}`,
          origemIBGE: m1.codigoIBGE,
          origemNome: m1.municipio,
          origemLat: coords[i].lat,
          origemLon: coords[i].lon,
          destinoIBGE: m2.codigoIBGE,
          destinoNome: m2.municipio,
          destinoLat: coords[j].lat,
          destinoLon: coords[j].lon,
          distanciaKm: d,
          pelCombinadoMWh: pelComb,
          ch4CombinadoNm3Ano: ch4Comb,
          lenhaPevsCombinadaM3: lenhaComb,
          ivsMedio,
          perfilSinergia,
        });
      }
    }
  }

  corredores.sort((a, b) => a.distanciaKm - b.distanciaKm);

  return {
    raioMaxKm,
    totalParesAvaliados,
    corredores,
    vizinhosPorMunicipio,
  };
}
