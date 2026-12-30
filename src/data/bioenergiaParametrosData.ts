/**
 * CARREGADOR DE PARÂMETROS AUDITADOS DE BIOENERGIA & BIOGÁS — PLATAFORMA PITS
 * Carrega e tipa estritamente data/literature/bioenergia_parametros.csv
 *
 * Regra 1: Proibido inventar dados.
 * Regra 2: Todo parâmetro possui fonte, tipo de estudo, escala e DOI/URL oficial.
 */

import rawCsv from "../../data/literature/bioenergia_parametros.csv?raw";
import { parseCSVLine, type StatusParametro, type TipoEstudo } from "@/data/h2ParametrosData";

export interface BioenergiaParametroItem {
  parametro: string;
  tecnologia: string;
  materia_prima: string;
  minimo: number | null;
  tipico: number | null;
  maximo: number | null;
  unidade: string;
  condicoes: string;
  tipo_estudo: TipoEstudo;
  escala: string;
  referencia: string;
  doi_url: string;
  data_acesso: string;
  status: StatusParametro;
}

export type TecnologiaBiomassaId =
  | "gasificacao_ice"
  | "ciclo_rankine"
  | "chp_biomassa"
  | "termico_eficiente";

export interface TecnologiaBiomassaSolida {
  id: TecnologiaBiomassaId;
  nome: string;
  descricao: string;
  etaEletrica: { min: number; tipico: number; max: number };
  etaTermica: { min: number; tipico: number; max: number };
  fatorCapacidade: { min: number; tipico: number; max: number };
  condicoes: string;
  referencia: string;
  doi_url: string;
}

export type SistemaManejoBaseId = "pasto_seco" | "esterqueira_liquida";

export interface SistemaManejoBase {
  id: SistemaManejoBaseId;
  nome: string;
  mcf: { min: number; tipico: number; max: number };
  descricao: string;
  referencia: string;
  doi_url: string;
}

export interface PresetEscalaLocal {
  id: string;
  nome: string;
  avisoOrigem: string;
  bovino: number;
  suino: number;
  caprino: number;
  ovino: number;
  galinaceos: number;
  incluirGalinaceos: boolean;
  fatorColeta: number;
  codigestaoPalmaHa: number;
  manejoBase: SistemaManejoBaseId;
}

/**
 * Carrega e parseia todos os registros do CSV bioenergia_parametros.csv
 */
export function loadBioenergiaParametros(): BioenergiaParametroItem[] {
  const lines = rawCsv.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length <= 1) return [];

  const items: BioenergiaParametroItem[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCSVLine(lines[i]);
    if (cols.length < 14) continue;

    const [
      parametro,
      tecnologia,
      materia_prima,
      minStr,
      tipStr,
      maxStr,
      unidade,
      condicoes,
      tipo_estudo,
      escala,
      referencia,
      doi_url,
      data_acesso,
      status,
    ] = cols;

    const minimo = minStr !== "" && !isNaN(Number(minStr)) ? Number(minStr) : null;
    const tipico = tipStr !== "" && !isNaN(Number(tipStr)) ? Number(tipStr) : null;
    const maximo = maxStr !== "" && !isNaN(Number(maxStr)) ? Number(maxStr) : null;

    items.push({
      parametro,
      tecnologia,
      materia_prima,
      minimo,
      tipico,
      maximo,
      unidade,
      condicoes,
      tipo_estudo: (tipo_estudo as TipoEstudo) || "REVISAO",
      escala,
      referencia,
      doi_url,
      data_acesso,
      status: (status as StatusParametro) || "CONFIRMADO",
    });
  }

  return items;
}

export const TODOS_PARAMETROS_BIOENERGIA: BioenergiaParametroItem[] = loadBioenergiaParametros();

function getParamByKey(key: string): BioenergiaParametroItem | undefined {
  return TODOS_PARAMETROS_BIOENERGIA.find((p) => p.parametro === key);
}

function getRange(key: string, fallback: { min: number; tipico: number; max: number }) {
  const item = getParamByKey(key);
  if (!item || item.minimo === null || item.tipico === null || item.maximo === null) {
    return fallback;
  }
  return { min: item.minimo, tipico: item.tipico, max: item.maximo };
}

export const TECNOLOGIAS_BIOMASSA_SOLIDA: TecnologiaBiomassaSolida[] = [
  {
    id: "gasificacao_ice",
    nome: "Gaseificação + Motogerador (ICE)",
    descricao: "Gaseificação termoquímica em pequena/média escala acoplada a motor de combustão interna.",
    etaEletrica: getRange("eta_eletrica_gasif_ice", { min: 0.18, tipico: 0.22, max: 0.27 }),
    etaTermica: { min: 0, tipico: 0, max: 0 },
    fatorCapacidade: getRange("fator_capacidade_biomassa", { min: 0.7, tipico: 0.8, max: 0.85 }),
    condicoes: getParamByKey("eta_eletrica_gasif_ice")?.condicoes ?? "",
    referencia: getParamByKey("eta_eletrica_gasif_ice")?.referencia ?? "IEA Bioenergy Task 33; IRENA",
    doi_url: getParamByKey("eta_eletrica_gasif_ice")?.doi_url ?? "https://www.irena.org/",
  },
  {
    id: "ciclo_rankine",
    nome: "Ciclo Rankine a Vapor (Caldeira + Turbina)",
    descricao: "Combustão direta de biomassa lenhosa para geração elétrica em ciclo a vapor.",
    etaEletrica: getRange("eta_eletrica_rankine", { min: 0.2, tipico: 0.24, max: 0.28 }),
    etaTermica: { min: 0, tipico: 0, max: 0 },
    fatorCapacidade: getRange("fator_capacidade_biomassa", { min: 0.7, tipico: 0.8, max: 0.85 }),
    condicoes: getParamByKey("eta_eletrica_rankine")?.condicoes ?? "",
    referencia: getParamByKey("eta_eletrica_rankine")?.referencia ?? "IRENA; IEA Bioenergy",
    doi_url: getParamByKey("eta_eletrica_rankine")?.doi_url ?? "https://www.irena.org/",
  },
  {
    id: "chp_biomassa",
    nome: "Cogeração Biomassa (CHP — Elétrica + Calor)",
    descricao: "Aproveitamento combinado de eletricidade e calor de processo/secagem.",
    etaEletrica: getRange("eta_chp_biomassa_el", { min: 0.18, tipico: 0.21, max: 0.24 }),
    etaTermica: getRange("eta_chp_biomassa_th", { min: 0.45, tipico: 0.5, max: 0.55 }),
    fatorCapacidade: getRange("fator_capacidade_biomassa", { min: 0.7, tipico: 0.8, max: 0.85 }),
    condicoes: getParamByKey("eta_chp_biomassa_th")?.condicoes ?? "",
    referencia: getParamByKey("eta_chp_biomassa_th")?.referencia ?? "IRENA; IEA Bioenergy (2023)",
    doi_url: getParamByKey("eta_chp_biomassa_th")?.doi_url ?? "https://www.irena.org/",
  },
  {
    id: "termico_eficiente",
    nome: "Uso Térmico Direto (Fogões / Fornos Eficientes)",
    descricao: "Substituição de queima aberta por fogões ecológicos e fornos térmicos de alta eficiência.",
    etaEletrica: { min: 0, tipico: 0, max: 0 },
    etaTermica: getRange("eta_termico_fogao_eficiente", { min: 0.3, tipico: 0.45, max: 0.65 }),
    fatorCapacidade: { min: 1.0, tipico: 1.0, max: 1.0 },
    condicoes: getParamByKey("eta_termico_fogao_eficiente")?.condicoes ?? "",
    referencia: getParamByKey("eta_termico_fogao_eficiente")?.referencia ?? "FAO; IEA Bioenergy",
    doi_url: getParamByKey("eta_termico_fogao_eficiente")?.doi_url ?? "https://www.ieabioenergy.com/",
  },
];

export const MANEJO_BASE_IPCC: Record<SistemaManejoBaseId, SistemaManejoBase> = {
  pasto_seco: {
    id: "pasto_seco",
    nome: "Pasto / Campo Aberto (Semiárido Extensivo)",
    mcf: getRange("mcf_pasto_seco", { min: 0.01, tipico: 0.015, max: 0.02 }),
    descricao:
      "Na Caatinga extensiva, o esterco em pasto seco emite muito pouco metano basal (MCF = 1%–2%); a biodigestão gera energia nova, mas com baixo crédito por captura basal de CH₄.",
    referencia: "IPCC (2019) Vol. 4 Ch. 10 Table 10.17 (Pasture/Range/Paddock)",
    doi_url: "https://www.ipcc-nggip.iges.or.jp/public/2019rf/vol4.html",
  },
  esterqueira_liquida: {
    id: "esterqueira_liquida",
    nome: "Esterqueira Líquida / Lagoa Descoberta (>25 °C)",
    mcf: getRange("mcf_lagoa_anaerobia", { min: 0.7, tipico: 0.75, max: 0.8 }),
    descricao:
      "Em confinamento/suinocultura com manejo líquido descoberto em clima quente, ocorre alta emissão espontânea de metano (MCF = 70%–80%), gerando elevada mitigação adicional ao biodigerir.",
    referencia: "IPCC (2019) Vol. 4 Ch. 10 Table 10.17 (Uncovered Anaerobic Lagoon, Warm)",
    doi_url: "https://www.ipcc-nggip.iges.or.jp/public/2019rf/vol4.html",
  },
};

/**
 * Cenários de entrada editáveis pelo usuário para o modo Escala Local / Propriedade-Cooperativa.
 * Não representam inventários municipais oficiais — servem apenas como ponto de partida parametrizável pelo usuário.
 */
export const PRESETS_ESCALA_LOCAL: PresetEscalaLocal[] = [
  {
    id: "propriedade_familiar",
    nome: "Propriedade Familiar (Semiárido)",
    avisoOrigem: "Cenário de entrada editável pelo usuário (não é dado oficial de campo).",
    bovino: 25,
    suino: 10,
    caprino: 40,
    ovino: 30,
    galinaceos: 0,
    incluirGalinaceos: false,
    fatorColeta: 0.45,
    codigestaoPalmaHa: 1,
    manejoBase: "pasto_seco",
  },
  {
    id: "associacao_rural",
    nome: "Associação / Assentamento Rural",
    avisoOrigem: "Cenário de entrada editável pelo usuário (não é dado oficial de campo).",
    bovino: 180,
    suino: 60,
    caprino: 220,
    ovino: 180,
    galinaceos: 0,
    incluirGalinaceos: false,
    fatorColeta: 0.5,
    codigestaoPalmaHa: 5,
    manejoBase: "pasto_seco",
  },
  {
    id: "cooperativa_confinamento",
    nome: "Cooperativa / Granja Confinada",
    avisoOrigem: "Cenário de entrada editável pelo usuário (não é dado oficial de campo).",
    bovino: 500,
    suino: 600,
    caprino: 150,
    ovino: 150,
    galinaceos: 15000,
    incluirGalinaceos: true,
    fatorColeta: 0.75,
    codigestaoPalmaHa: 10,
    manejoBase: "esterqueira_liquida",
  },
];
