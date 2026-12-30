#!/usr/bin/env python3
"""
Auditoria Geoespacial (Moran's I Global, LISA & Corredores Bioenergéticos Cooperativos)
Plataforma de Inteligência Territorial Socioenergética (PITS) — Framework HAMILTON

Combina:
- data/processed/malhas_ibge.json (polígonos e centróides oficiais IBGE Malhas v3)
- data/processed/municipios_processed.json (PEL PMFS, IVS Censo 2022, Rebanhos PPM -> CH4, Lenha PEVS)

Gera:
1. data/processed/municipios_espacial.geojson (pronto para QGIS / GeoPandas / PySAL / gis MCP)
2. docs/ANALISE_ESPACIAL.md (relatório geoespacial auditável)
"""

from __future__ import annotations

import json
import math
import random
import sys
from datetime import datetime
from pathlib import Path

if sys.stdout.encoding != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parents[2]
MALHAS_FILE = ROOT / "data" / "processed" / "malhas_ibge.json"
PROC_FILE = ROOT / "data" / "processed" / "municipios_processed.json"
OUT_GEOJSON = ROOT / "data" / "processed" / "municipios_espacial.geojson"
OUT_MD = ROOT / "docs" / "ANALISE_ESPACIAL.md"

EARTH_R = 6371.0088


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = math.radians
    dlat = r(lat2 - lat1)
    dlon = r(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(r(lat1)) * math.cos(r(lat2)) * math.sin(dlon / 2) ** 2
    return round(EARTH_R * 2 * math.atan2(math.sqrt(a), math.sqrt(max(0.0, 1.0 - a))), 2)


def calc_ch4_ppm(ppm: dict, f_coleta: float = 0.15, eta_bio: float = 0.65) -> float:
    # IPCC (2019) Vol. 4 Ch. 10 Tables 10.13A & 10.16A — idêntico a calcH2.ts
    bov = ppm.get("bovino", 0) * 2.805 * 365 * 0.17
    sui = ppm.get("suino", 0) * 0.30 * 365 * 0.29
    cap = ppm.get("caprino", 0) * 0.312 * 365 * 0.13
    ovi = ppm.get("ovino", 0) * 0.232 * 365 * 0.13
    return round((bov + sui + cap + ovi) * f_coleta * eta_bio)


def moran_analysis(records: list[dict], dist_mat: list[list[float]], field: str, k: int = 3, perms: int = 999, seed: int = 42) -> dict:
    n = len(records)
    W = [[0.0] * n for _ in range(n)]
    for i in range(n):
        nbs = sorted([(dist_mat[i][j], j) for j in range(n) if j != i])[:k]
        ws = [(j, 1.0 / max(1.0, d)) for d, j in nbs]
        sw = sum(w for _, w in ws)
        for j, w in ws:
            W[i][j] = w / sw

    vals = [float(r[field]) for r in records]
    mean = sum(vals) / n
    var = sum((v - mean) ** 2 for v in vals) / n
    std = math.sqrt(var)
    z = [(v - mean) / std if std > 0 else 0.0 for v in vals]

    lags = [sum(W[i][j] * z[j] for j in range(n)) for i in range(n)]
    local_i = [z[i] * lags[i] for i in range(n)]
    global_i = sum(local_i) / n
    expected = -1.0 / (n - 1)

    rng = random.Random(seed)
    idx_pool = list(range(n))
    obs_dist = abs(global_i - expected)
    ext = 0
    for _ in range(perms):
        perm = idx_pool[:]
        rng.shuffle(perm)
        sim_i = sum(z[perm[i]] * sum(W[i][j] * z[perm[j]] for j in range(n) if W[i][j] > 0) for i in range(n)) / n
        if abs(sim_i - expected) >= obs_dist - 1e-12:
            ext += 1
    p_global = (ext + 1) / (perms + 1)

    items = []
    for i, rec in enumerate(records):
        q = "HH" if (z[i] >= 0 and lags[i] >= 0) else "LL" if (z[i] < 0 and lags[i] < 0) else "HL" if z[i] >= 0 else "LH"
        items.append(
            {
                "nome": rec["nome"],
                "codigoIBGE": rec["codigoIBGE"],
                "valor": vals[i],
                "z": round(z[i], 3),
                "lag": round(lags[i], 3),
                "local_i": round(local_i[i], 4),
                "quadrante": q,
            }
        )

    return {
        "field": field,
        "global_i": round(global_i, 4),
        "expected": round(expected, 4),
        "p_global": round(p_global, 4),
        "items": items,
    }


def main() -> None:
    with open(MALHAS_FILE, "r", encoding="utf-8") as f:
        malhas = json.load(f)["municipios"]
    with open(PROC_FILE, "r", encoding="utf-8") as f:
        proc = json.load(f)

    records = []
    features = []

    for code, d in proc.items():
        m_geo = malhas[code]
        area_nativa_ha = float(d["cobertura_mapbiomas_col11"]["vegetacao_nativa_recente_ha"])
        pel_gj = area_nativa_ha * 0.20 * 2.1 * 16.5 * 0.25
        pel_mwh = round(pel_gj / 3.6, 2)
        ivs = float(d["ivs_proprio_censo2022"]["ivs"])
        ch4_ppm = calc_ch4_ppm(d["pecuaria_ppm"])
        lenha_m3 = float(d["extrativismo_pevs_2025"]["lenha_extraida_m3"])
        ipse_pront = round(pel_gj / max(ivs, 0.05), 2)
        ipse_incl = round(pel_gj * max(ivs, 0.05), 2)

        rec = {
            "codigoIBGE": code,
            "nome": d["nome"],
            "mesorregiao": m_geo.get("mesorregiao") or "Ceará",
            "lat": float(m_geo["latitude"]),
            "lon": float(m_geo["longitude"]),
            "PEL_MWH": pel_mwh,
            "IVS": round(ivs, 4),
            "CH4_PPM": ch4_ppm,
            "LENHA_M3": lenha_m3,
            "IPSE_PRONT": ipse_pront,
            "IPSE_INCL": ipse_incl,
        }
        records.append(rec)

        # Extrair geometria principal do FeatureCollection do IBGE
        geom = m_geo["geojson"]["features"][0]["geometry"]
        features.append(
            {
                "type": "Feature",
                "properties": rec,
                "geometry": geom,
            }
        )

    geojson = {"type": "FeatureCollection", "features": features}
    OUT_GEOJSON.write_text(json.dumps(geojson, ensure_ascii=False), encoding="utf-8")

    n = len(records)
    dist_mat = [[haversine_km(records[i]["lat"], records[i]["lon"], records[j]["lat"], records[j]["lon"]) for j in range(n)] for i in range(n)]

    m_pel = moran_analysis(records, dist_mat, "PEL_MWH", k=3)
    m_ch4 = moran_analysis(records, dist_mat, "CH4_PPM", k=3)
    m_ivs = moran_analysis(records, dist_mat, "IVS", k=3)

    corredores = []
    for i in range(n):
        for j in range(i + 1, n):
            d_km = dist_mat[i][j]
            if d_km <= 120.0:
                corredores.append(
                    {
                        "origem": records[i]["nome"],
                        "destino": records[j]["nome"],
                        "dist_km": d_km,
                        "pel_mwh": round(records[i]["PEL_MWH"] + records[j]["PEL_MWH"]),
                        "ch4_nm3": int(records[i]["CH4_PPM"] + records[j]["CH4_PPM"]),
                    }
                )
    corredores.sort(key=lambda c: c["dist_km"])

    now_str = datetime.now().strftime("%d/%m/%Y %H:%M")

    corr_rows = "\n".join(
        f"| {c['origem']} ↔ {c['destino']} | **{c['dist_km']:.1f} km** | {c['pel_mwh']:,} MWh/ano | {c['ch4_nm3']:,} Nm³/ano |"
        for c in corredores
    )
    lisa_pel_rows = "\n".join(
        f"| {it['nome']} | {it['valor']:,.0f} | {it['z']:+.3f} | {it['lag']:+.3f} | {it['local_i']:+.4f} | **{it['quadrante']}** |"
        for it in sorted(m_pel["items"], key=lambda x: -x["valor"])
    )

    md = f"""# Relatório de Inteligência Geoespacial (Moran's I, LISA & Corredores Bioenergéticos)
**Plataforma de Inteligência Territorial Socioenergética (PITS)** — Framework HAMILTON  
*Gerado automaticamente por `scripts/audit/spatial_analysis.py` em {now_str} sobre malhas oficiais IBGE (`data/processed/malhas_ibge.json`) e GeoJSON auditado (`data/processed/municipios_espacial.geojson`).*

> [!NOTE]
> **Nota de Rigor Amostral:** A análise atual cobre os **10 municípios-piloto** ($k = 3$ vizinhos mais próximos ponderados pelo inverso da distância, 999 permutações determinísticas). Os pseudo-$p$-valores têm caráter **exploratório**; a expansão estadual para os 184 municípios do Ceará elevará o poder estatístico dos clusters LISA.

---

## 1. Autocorrelação Espacial Global (Índice de Moran $I$)

| Variável Territorial | Moran Global ($I$) | Esperado $E[I]$ | Pseudo-$p$ (999 perm.) |
| :--- | :---: | :---: | :---: |
| **PEL (MWh/ano — Caatinga PMFS)** | `{m_pel['global_i']:+.4f}` | `{m_pel['expected']:.4f}` | `{m_pel['p_global']:.4f}` |
| **Biogás Teórico Rebanho (Nm³ CH₄/ano)** | `{m_ch4['global_i']:+.4f}` | `{m_ch4['expected']:.4f}` | `{m_ch4['p_global']:.4f}` |
| **Vulnerabilidade Social (IVS — Censo 2022)** | `{m_ivs['global_i']:+.4f}` | `{m_ivs['expected']:.4f}` | `{m_ivs['p_global']:.4f}` |

---

## 2. Decomposição LISA (Anselin, 1995) — Potencial Energético Local (PEL)

| Município | PEL (MWh/ano) | $z_i$ | Lag Espacial ($Wz_i$) | Moran Local ($I_i$) | Quadrante LISA |
| :--- | :---: | :---: | :---: | :---: | :---: |
{lisa_pel_rows}

---

## 3. Corredores Bioenergéticos Cooperativos (Raio Logístico $\\le 120\\text{{ km}}$)

| Par Municipal (Corredor) | Distância Geodésica | PEL Combinado (PMFS) | Potencial CH₄ Combinado (PPM) |
| :--- | :---: | :---: | :---: |
{corr_rows}
"""

    OUT_MD.write_text(md, encoding="utf-8")
    print(f"[OK] GeoJSON salvo em {OUT_GEOJSON} ({len(features)} features)")
    print(f"[OK] Relatório salvo em {OUT_MD}")
    print(f"Moran Global PEL: I={m_pel['global_i']}, p={m_pel['p_global']}")
    print(f"Moran Global CH4: I={m_ch4['global_i']}, p={m_ch4['p_global']}")
    print(f"Moran Global IVS: I={m_ivs['global_i']}, p={m_ivs['p_global']}")
    print(f"Corredores (<=120 km): {len(corredores)} pares -> {[(c['origem'], c['destino'], c['dist_km']) for c in corredores]}")


if __name__ == "__main__":
    main()
