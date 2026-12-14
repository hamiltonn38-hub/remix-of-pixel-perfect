/**
 * MapBiomas Alerta API v2 — Secure Client + Audited Fallback
 *
 * Corrige o mapeamento de territoryId (o GraphQL do MapBiomas usa IDs internos
 * distintos do código IBGE) e oferece fallback transparente e datado para a base
 * auditada local (data/processed/alertas_auditados.json, sem PII).
 */

import alertasAuditadosRaw from "../../data/processed/alertas_auditados.json";

const PROXY_URL = "/api/proxy/mapbiomas/query";

/** Mapeamento oficial código IBGE -> territoryId da API GraphQL v2 do MapBiomas Alerta */
export const IBGE_TO_MAPBIOMAS_TERRITORY_ID: Record<string, number> = {
  "2311306": 16656, // Quixadá
  "2304103": 18673, // Crateús
  "2305506": 15941, // Iguatu
  "2312908": 17533, // Sobral
  "2307304": 16029, // Juazeiro do Norte
  "2304202": 19697, // Crato
  "2312700": 15538, // Senador Pompeu
  "2313302": 18661, // Tauá
  "2302800": 15727, // Canindé
  "2303501": 17102, // Cascavel
};

export interface MapBiomasAlerta {
  alertCode: string;
  areaHa: number;
  detectedAt: string;
  publishedAt: string;
  source: string;
  statusLabel: string;
  biome: string;
  centroid: { lat: number; lng: number } | null;
}

export interface AlertasFetchResult {
  alertas: MapBiomasAlerta[];
  origem: "api_ao_vivo" | "base_auditada";
  dataConsulta: string;
  territoryId: number | null;
}

interface RawAlert {
  alertCode: number | string;
  areaHa: number;
  detectedAt: string;
  publishedAt: string;
  sources: string[] | null;
  coordenates?: { latitude: number; longitude: number } | null;
  centroid?: { lat: number; lng: number } | null;
  statusName: string | null;
}

interface AlertsQueryResponse {
  data?: { alerts: { collection: RawAlert[] } | null };
  errors?: Array<{ message: string }>;
}

interface AlertasAuditadosEntry {
  territoryId?: number;
  alertas?: RawAlert[];
}

interface AlertasAuditadosFile {
  data_consulta?: string;
  municipios?: Record<string, AlertasAuditadosEntry>;
}

const alertasAuditadosTyped = alertasAuditadosRaw as AlertasAuditadosFile;
const alertsCache = new Map<string, { data: AlertasFetchResult; ts: number }>();
const CACHE_TTL_MS = 10 * 60 * 1000;

function getAuditadoLocal(codigoIBGE: string): AlertasFetchResult | null {
  const entry = alertasAuditadosTyped.municipios?.[codigoIBGE];
  if (!entry) return null;

  const alertas: MapBiomasAlerta[] = (entry.alertas || []).map((a: RawAlert) => ({
    alertCode: String(a.alertCode ?? "—"),
    areaHa: a.areaHa ?? 0,
    detectedAt: a.detectedAt ?? "",
    publishedAt: a.publishedAt ?? "",
    source: Array.isArray(a.sources) && a.sources.length > 0 ? a.sources.join(", ") : "SAD-CAATINGA",
    statusLabel: a.statusName ?? "published",
    biome: "Caatinga",
    centroid: a.centroid ?? null,
  }));

  return {
    alertas,
    origem: "base_auditada",
    dataConsulta: alertasAuditadosTyped.data_consulta ?? "11/10/2026",
    territoryId: entry.territoryId ?? IBGE_TO_MAPBIOMAS_TERRITORY_ID[codigoIBGE] ?? null,
  };
}

/**
 * Busca alertas de desmatamento publicados para um município pelo código IBGE.
 * Envia o territoryId oficial do MapBiomas Alerta; se a API ao vivo não responder,
 * recorre explicitamente à base auditada datada (sem nunca exibir "0" falso).
 */
export async function fetchAlertasMunicipio(codigoIBGE: string): Promise<AlertasFetchResult> {
  const cached = alertsCache.get(codigoIBGE);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.data;
  }

  // Em desenvolvimento local sem proxy explícito, usa a base auditada sem gerar erro HTTP 500 no console
  if (import.meta.env.DEV && import.meta.env.VITE_ENABLE_LIVE_PROXY !== "true") {
    const localAuditado = getAuditadoLocal(codigoIBGE);
    if (localAuditado) {
      alertsCache.set(codigoIBGE, { data: localAuditado, ts: Date.now() });
      return localAuditado;
    }
  }

  const territoryId = IBGE_TO_MAPBIOMAS_TERRITORY_ID[codigoIBGE];

  const alertsQuery = `
    query Alerts($territoryIds: [Int!], $limit: Int) {
      alerts(territoryIds: $territoryIds, limit: $limit) {
        collection {
          alertCode
          areaHa
          detectedAt
          publishedAt
          sources
          coordenates {
            latitude
            longitude
          }
          statusName
        }
      }
    }
  `;

  try {
    if (!territoryId) {
      throw new Error(`Territory ID não mapeado para o código IBGE ${codigoIBGE}`);
    }

    const res = await fetch(PROXY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: alertsQuery,
        variables: { territoryIds: [territoryId], limit: 100 },
      }),
    });

    if (!res.ok) {
      throw new Error(`Proxy server error: ${res.status} ${res.statusText}`);
    }

    const json: AlertsQueryResponse = await res.json();
    if (json.errors?.length) {
      throw new Error(`MapBiomas Alerta query error: ${json.errors[0].message}`);
    }

    const rawAlerts = json.data?.alerts?.collection ?? [];
    const alertas: MapBiomasAlerta[] = rawAlerts.map((a) => ({
      alertCode: a.alertCode?.toString() ?? "—",
      areaHa: a.areaHa ?? 0,
      detectedAt: a.detectedAt ?? "",
      publishedAt: a.publishedAt ?? "",
      source: a.sources?.join(", ") ?? "SAD-CAATINGA",
      statusLabel: a.statusName ?? "published",
      biome: "Caatinga",
      centroid:
        a.coordenates?.latitude && a.coordenates?.longitude
          ? { lat: a.coordenates.latitude, lng: a.coordenates.longitude }
          : null,
    }));

    const result: AlertasFetchResult = {
      alertas,
      origem: "api_ao_vivo",
      dataConsulta: new Date().toLocaleDateString("pt-BR"),
      territoryId,
    };
    alertsCache.set(codigoIBGE, { data: result, ts: Date.now() });
    return result;
  } catch (err) {
    const fallback = getAuditadoLocal(codigoIBGE);
    if (fallback) {
      alertsCache.set(codigoIBGE, { data: fallback, ts: Date.now() });
      return fallback;
    }
    throw err;
  }
}

export function clearMapBiomasCache() {
  alertsCache.clear();
}
