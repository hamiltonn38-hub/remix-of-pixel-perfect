import type { GeoJsonObject } from "geojson";
import malhasIbgeRaw from "../../data/processed/malhas_ibge.json";
import municipiosProcessedRaw from "../../data/processed/municipios_processed.json";

export interface IBGEMunicipio {
  id: number;
  nome: string;
  microrregiao: {
    id: number;
    nome: string;
    mesorregiao: {
      id: number;
      nome: string;
      UF: { id: number; sigla: string; nome: string };
    };
  };
}

export interface IBGEPopulacao {
  id: string;
  variavel: string;
  resultados: Array<{
    series: Array<{
      localidade: { id: string; nome: string };
      serie: Record<string, string>;
    }>;
  }>;
}

interface IBGEMalhaMetadado {
  area?: { dimensao?: string | number };
  centroide?: { latitude?: number; longitude?: number };
}

interface MalhaLocalEntry {
  codigoIBGE: string;
  municipio: string;
  mesorregiao: string | null;
  latitude: number | null;
  longitude: number | null;
  area_km2: number | null;
  geojson: GeoJsonObject;
}

interface MalhasIbgeFile {
  data_consulta?: string;
  municipios: Record<string, MalhaLocalEntry>;
}

interface ProcessedMunBasic {
  codigoIBGE: string;
  nome: string;
  demografia_censo2022?: {
    populacao_hab?: number;
    area_territorial_km2?: number;
  };
}

export interface IBGEMunicipioResultado {
  ibgeId: number;
  nome: string;
  mesorregiao: string;
  populacao: number | null;
  area_km2: number | null;
  latitude: number | null;
  longitude: number | null;
  origem: "api_ao_vivo" | "base_auditada";
  dataConsulta: string;
}

const malhasFile = malhasIbgeRaw as MalhasIbgeFile;
const processedMap = municipiosProcessedRaw as Record<string, ProcessedMunBasic>;

const IBGE_BASE = "https://servicodados.ibge.gov.br/api";

// ---- Cache with TTL and max size (LRU-style eviction) ----
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour
const CACHE_MAX_ENTRIES = 200;

interface CacheEntry<T = unknown> {
  data: T;
  ts: number;
}

const cache = new Map<string, CacheEntry>();

function cacheGet<T>(key: string): T | undefined {
  const entry = cache.get(key);
  if (!entry) return undefined;
  if (Date.now() - entry.ts > CACHE_TTL_MS) {
    cache.delete(key);
    return undefined;
  }
  return entry.data as T;
}

function cacheSet<T>(key: string, data: T): void {
  // Evict oldest entries if at capacity
  if (cache.size >= CACHE_MAX_ENTRIES) {
    const firstKey = cache.keys().next().value;
    if (firstKey !== undefined) cache.delete(firstKey);
  }
  cache.set(key, { data, ts: Date.now() });
}

async function fetchWithCache<T>(url: string): Promise<T> {
  const cached = cacheGet<T>(url);
  if (cached !== undefined) return cached;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`IBGE API error: ${res.status}`);
  const data = await res.json();
  cacheSet(url, data);
  return data;
}

export async function searchMunicipios(uf: string): Promise<IBGEMunicipio[]> {
  const ufs = await fetchWithCache<Array<{ id: number; sigla: string }>>(`${IBGE_BASE}/v1/localidades/estados`);
  const ufObj = ufs.find((u) => u.sigla === uf);
  if (!ufObj) return [];
  return fetchWithCache<IBGEMunicipio[]>(`${IBGE_BASE}/v1/localidades/estados/${ufObj.id}/municipios`);
}

export async function getMunicipioPopulacao(municipioId: number): Promise<number | null> {
  try {
    // Agregados: Populacao estimada (tabela 6579)
    const data = await fetchWithCache<IBGEPopulacao[]>(
      `${IBGE_BASE}/v3/agregados/6579/periodos/-1/variaveis/9324?localidades=N6[${municipioId}]`
    );
    const series = data?.[0]?.resultados?.[0]?.series?.[0]?.serie;
    if (!series) return null;
    const lastYear = Object.keys(series).sort().pop();
    return lastYear ? parseInt(series[lastYear]) : null;
  } catch {
    return null;
  }
}

export async function getMunicipioMetadados(municipioId: number): Promise<{ area: number | null; lat: number | null; lng: number | null }> {
  try {
    const data = await fetchWithCache<IBGEMalhaMetadado[]>(
      `${IBGE_BASE}/v3/malhas/municipios/${municipioId}/metadados`
    );
    if (!data || data.length === 0) return { area: null, lat: null, lng: null };

    const meta = data[0];
    const area = meta.area?.dimensao ? parseFloat(String(meta.area.dimensao)) : null;
    const lat = meta.centroide?.latitude ?? null;
    const lng = meta.centroide?.longitude ?? null;

    return { area, lat, lng };
  } catch {
    return { area: null, lat: null, lng: null };
  }
}

export function getMalhaLocalIBGE(codigoIBGE: string): MalhaLocalEntry | null {
  return malhasFile.municipios?.[codigoIBGE] ?? null;
}

function getLocalMunicipioFallback(nome: string): IBGEMunicipioResultado | null {
  const norm = nome.trim().toLowerCase();
  const proc = Object.values(processedMap).find(
    (item) => item.nome.toLowerCase() === norm
  );
  const malha = proc ? getMalhaLocalIBGE(proc.codigoIBGE) : null;
  if (!proc && !malha) return null;

  const codeStr = proc?.codigoIBGE ?? malha!.codigoIBGE;
  return {
    ibgeId: Number(codeStr),
    nome: proc?.nome ?? malha!.municipio,
    mesorregiao: malha?.mesorregiao ?? "Ceará",
    populacao: proc?.demografia_censo2022?.populacao_hab ?? null,
    area_km2: malha?.area_km2 ?? proc?.demografia_censo2022?.area_territorial_km2 ?? null,
    latitude: malha?.latitude ?? null,
    longitude: malha?.longitude ?? null,
    origem: "base_auditada",
    dataConsulta: malhasFile.data_consulta ?? "13/12/2026",
  };
}

export async function getMunicipioIBGE(nome: string, uf: string): Promise<IBGEMunicipioResultado | null> {
  const local = getLocalMunicipioFallback(nome);

  // Offline-first para os 10 municípios auditados em dev/offline ou quando o navegador está offline
  const preferLocal =
    typeof navigator !== "undefined" &&
    (!navigator.onLine || (import.meta.env.DEV && import.meta.env.VITE_ENABLE_LIVE_IBGE !== "true"));

  if (local && preferLocal) {
    return local;
  }

  try {
    const municipios = await searchMunicipios(uf);
    const found = municipios.find(
      (m) => m.nome.toLowerCase() === nome.toLowerCase()
    );
    if (!found) return local;

    const [populacao, metadados] = await Promise.all([
      getMunicipioPopulacao(found.id),
      getMunicipioMetadados(found.id),
    ]);

    return {
      ibgeId: found.id,
      nome: found.nome,
      mesorregiao: found.microrregiao.mesorregiao.nome,
      populacao: populacao ?? local?.populacao ?? null,
      area_km2: metadados.area ?? local?.area_km2 ?? null,
      latitude: metadados.lat ?? local?.latitude ?? null,
      longitude: metadados.lng ?? local?.longitude ?? null,
      origem: "api_ao_vivo",
      dataConsulta: new Date().toLocaleDateString("pt-BR"),
    };
  } catch {
    if (local) return local;
    return null;
  }
}
