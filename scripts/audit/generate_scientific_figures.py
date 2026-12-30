#!/usr/bin/env python3
"""
Gerador de Figuras Científicas em Alta Resolução (300 DPI PNG + PDF Vetorial)
Plataforma de Inteligência Territorial Socioenergética (PITS) — Framework HAMILTON

Fontes exclusivas (zero dados fictícios):
- data/processed/municipios_processed.json
- data/processed/municipios_espacial.geojson

Padrões de visualização científica aplicados:
- Paleta Okabe-Ito colorblind-safe com codificação redundante (cor + marcador/hachura/rótulo direto)
- Layout constrained (Matplotlib OO API), fundo branco opaco, fontes TrueType incorporadas (Type 42)
- Eixos honestos a partir do zero para barras, bandas de incerteza explícitas e declaração de n = 10
- Manifesto JSON de proveniência salvo em docs/figures/figures_manifest.json
"""

from __future__ import annotations

import json
import math
import random
import sys
from datetime import datetime
from pathlib import Path

import geopandas as gpd
import matplotlib as mpl
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.lines import Line2D
from matplotlib.patches import Patch

if sys.stdout.encoding != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parents[2]
PROC_FILE = ROOT / "data" / "processed" / "municipios_processed.json"
GEOJSON_FILE = ROOT / "data" / "processed" / "municipios_espacial.geojson"
OUT_DIR = ROOT / "docs" / "figures"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# Paleta Okabe-Ito (Wong, Nature Methods 2011) — segura para daltonismo, contraste >= 3:1 sobre branco
OI = {
    "blue": "#0072B2",
    "vermillion": "#D55E00",
    "bluish_green": "#009E73",
    "purple": "#CC79A7",
    "orange": "#E69F00",
    "sky_blue": "#56B4E9",
    "black": "#1A1A1A",
    "gray": "#6E7681",
    "light_gray": "#D0D7DE",
}

MPL_STYLE = {
    "figure.facecolor": "#FFFFFF",
    "axes.facecolor": "#FFFFFF",
    "savefig.facecolor": "#FFFFFF",
    "savefig.edgecolor": "#FFFFFF",
    "pdf.fonttype": 42,
    "ps.fonttype": 42,
    "svg.fonttype": "none",
    "font.family": "DejaVu Sans",
    "font.size": 9.5,
    "axes.titlesize": 10.5,
    "axes.titleweight": "bold",
    "axes.labelsize": 9.5,
    "axes.edgecolor": "#333333",
    "axes.linewidth": 0.8,
    "axes.spines.top": False,
    "axes.spines.right": False,
    "axes.grid": True,
    "grid.color": "#E5E7EB",
    "grid.linewidth": 0.6,
    "grid.linestyle": "--",
    "xtick.labelsize": 8.5,
    "ytick.labelsize": 8.5,
    "legend.fontsize": 8.2,
    "legend.frameon": True,
    "legend.facecolor": "#FFFFFF",
    "legend.edgecolor": "#D0D7DE",
}

EARTH_R = 6371.0088


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = math.radians
    dlat = r(lat2 - lat1)
    dlon = r(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(r(lat1)) * math.cos(r(lat2)) * math.sin(dlon / 2) ** 2
    return round(EARTH_R * 2 * math.atan2(math.sqrt(a), math.sqrt(max(0.0, 1.0 - a))), 2)


def load_municipal_records() -> list[dict]:
    raw = json.loads(PROC_FILE.read_text(encoding="utf-8"))
    recs = []
    for code, m in raw.items():
        area_nativa_ha = float(m["cobertura_mapbiomas_col11"]["vegetacao_nativa_recente_ha"])
        area_total_ha = float(m["demografia_censo2022"]["area_territorial_km2"]) * 100.0
        area_saf_ha = float(m.get("agropecuaria_censoagro2017", {}).get("safs", {}).get("area_saf_ha", 0.0) or 0.0)
        # PEL PMFS padrão (f_i=0.20, Y_i=2.1 t/ha/ano, PCI=16.5 GJ/t, eta=0.25)
        pel_gj = area_nativa_ha * 0.20 * 2.1 * 16.5 * 0.25
        pel_mwh = pel_gj / 3.6

        c = m["ivs_proprio_censo2022"]["indicadores"]
        c_agua = float(c["prop_domicilios_sem_rede_agua"])
        c_esgoto = float(c["prop_domicilios_esgotamento_inadequado"])
        c_lixo = float(c["prop_domicilios_lixo_nao_coletado"])
        c_renda = float(c["prop_carencia_renda"])
        ivs = (c_agua + c_esgoto + c_lixo + c_renda) / 4.0
        ivs_star = max(ivs, 0.05)

        ppm = m["pecuaria_ppm"]
        # IPCC (2019) Vol. 4 Ch. 10 Tables 10.13A & 10.16A (bovinos, suínos, caprinos, ovinos)
        ch4_bruto_100 = (
            ppm.get("bovino", 0) * 2.805 * 365 * 0.17
            + ppm.get("suino", 0) * 0.30 * 365 * 0.29
            + ppm.get("caprino", 0) * 0.312 * 365 * 0.13
            + ppm.get("ovino", 0) * 0.232 * 365 * 0.13
        )
        eta_bio = 0.65
        ch4_min = ch4_bruto_100 * 0.05 * eta_bio
        ch4_tip = ch4_bruto_100 * 0.15 * eta_bio
        ch4_max = ch4_bruto_100 * 0.30 * eta_bio
        # Elétrica Otto: PCI CH4 = 9.97 kWh/Nm³, eta_e = 0.33 (CIBiogás / IEA Task 37)
        mwh_e_min = (ch4_min * 9.97 * 0.33) / 1000.0
        mwh_e_tip = (ch4_tip * 9.97 * 0.33) / 1000.0
        mwh_e_max = (ch4_max * 9.97 * 0.33) / 1000.0

        lenha_m3 = float(m.get("extrativismo_pevs_2025", {}).get("lenha_extraida_m3", 0.0) or 0.0)
        # Energia térmica bruta equivalente da lenha extraída (0.73 t/m³ * 16.5 GJ/t / 3.6)
        lenha_mwh_eq = (lenha_m3 * 0.73 * 16.5) / 3.6

        recs.append(
            {
                "codigoIBGE": code,
                "nome": m["nome"],
                "area_nativa_ha": area_nativa_ha,
                "area_total_ha": area_total_ha,
                "area_saf_ha": area_saf_ha,
                "pel_gj": pel_gj,
                "pel_mwh": pel_mwh,
                "carencias": (c_agua, c_esgoto, c_lixo, c_renda),
                "ivs": ivs,
                "ivs_star": ivs_star,
                "ipse_pront": pel_gj / ivs_star,
                "ipse_incl": pel_gj * ivs_star,
                "ch4_min": ch4_min,
                "ch4_tip": ch4_tip,
                "ch4_max": ch4_max,
                "mwh_e_min": mwh_e_min,
                "mwh_e_tip": mwh_e_tip,
                "mwh_e_max": mwh_e_max,
                "lenha_m3": lenha_m3,
                "lenha_mwh_eq": lenha_mwh_eq,
            }
        )
    return recs


def finalize_layout(fig: plt.Figure, footnote: str) -> None:
    """Reserva margem inferior limpa para a nota de rodapé sem colisão com xlabels."""
    engine = fig.get_layout_engine()
    if engine is not None:
        engine.set(rect=(0.005, 0.055, 0.995, 0.945))
    fig.text(0.012, 0.012, footnote, fontsize=7.6, color=OI["gray"])


def save_dual(fig: plt.Figure, stem: str, dpi: int = 300) -> dict:
    png_path = OUT_DIR / f"{stem}.png"
    pdf_path = OUT_DIR / f"{stem}.pdf"
    fig.savefig(png_path, dpi=dpi)
    fig.savefig(pdf_path)
    plt.close(fig)
    return {
        "png": str(png_path.relative_to(ROOT)).replace("\\", "/"),
        "pdf": str(pdf_path.relative_to(ROOT)).replace("\\", "/"),
        "dpi": dpi,
        "size_kb_png": round(png_path.stat().st_size / 1024.0, 1),
    }


def make_fig1_ipse_sensibilidade(recs: list[dict]) -> dict:
    """Fig 1: Quadrantes Territoriais (PEL x IVS) + Robustez de Ranking OCDE/JRC (5.000 MC)."""
    n = len(recs)
    med_pel = float(np.median([r["pel_mwh"] for r in recs]))
    med_ivs = float(np.median([r["ivs"] for r in recs]))

    # Monte Carlo OCDE/JRC (Dirichlet(1,1,1,1) sobre pesos do IVS + incerteza biofísica PMFS)
    rng = random.Random(42)
    N_MC = 5000
    base_order = sorted(range(n), key=lambda i: recs[i]["ipse_pront"], reverse=True)
    base_ranks = [0] * n
    for rank, idx in enumerate(base_order, 1):
        base_ranks[idx] = rank

    rank_samples = [[] for _ in range(n)]
    spearmans = []

    for _ in range(N_MC):
        g = [-math.log(max(1e-12, rng.random())) for _ in range(4)]
        s = sum(g)
        w = [x / s for x in g]
        # Perturbação biofísica comum PMFS (Y_i [1.5, 4.0], f_i [0.05, 0.30], PCI [15.5, 17.5], eta [0.20, 0.30])
        yi = rng.uniform(1.5, 4.0)
        fi = rng.uniform(0.05, 0.30)
        pci = rng.uniform(15.5, 17.5)
        eta = rng.uniform(0.20, 0.30)
        scores = []
        for r in recs:
            c = r["carencias"]
            ivs_mc = sum(w[k] * c[k] for k in range(4))
            d_seca = rng.uniform(0.0, 0.25)
            ivs_star_mc = max(ivs_mc * (1.0 + d_seca), 0.05)
            pel_mc = r["area_nativa_ha"] * fi * yi * pci * eta
            scores.append(pel_mc / ivs_star_mc)
        order = sorted(range(n), key=lambda i: scores[i], reverse=True)
        sim_ranks = [0] * n
        for rk, idx in enumerate(order, 1):
            sim_ranks[idx] = rk
            rank_samples[idx].append(rk)
        # Spearman entre base_ranks e sim_ranks
        rho = float(np.corrcoef(base_ranks, sim_ranks)[0, 1])
        spearmans.append(rho)

    rho_mean = float(np.mean(spearmans))
    rho_p5 = float(np.percentile(spearmans, 5))

    with mpl.rc_context(MPL_STYLE):
        fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(13.4, 5.8), layout="constrained")

        # --- Painel A: Quadrantes PEL x IVS ---
        quad_styles = {
            "Q1": ("Prontidão Bioenergética\n(Alto PEL • Menor IVS)", OI["bluish_green"], "o"),
            "Q2": ("Prioridade de Inclusão\n(Alto PEL • Maior IVS)", OI["vermillion"], "s"),
            "Q3": ("Serviço Urbano / Transição\n(Menor PEL • Menor IVS)", OI["blue"], "^"),
            "Q4": ("Vulnerabilidade Crítica\n(Menor PEL • Maior IVS)", OI["purple"], "D"),
        }

        ax1.axvline(med_pel / 1000.0, color=OI["gray"], linestyle="--", linewidth=1.0, zorder=1)
        ax1.axhline(med_ivs, color=OI["gray"], linestyle="--", linewidth=1.0, zorder=1)

        offsets = {
            "Canindé": (0, 10),
            "Tauá": (-8, -4),
            "Crateús": (-8, 6),
            "Sobral": (7, 5),
            "Quixadá": (7, 6),
            "Crato": (7, -10),
            "Senador Pompeu": (7, 5),
            "Cascavel": (7, -9),
            "Iguatu": (7, 5),
            "Juazeiro do Norte": (7, -11),
        }

        plotted_q = set()
        for r in recs:
            x = r["pel_mwh"] / 1000.0
            y = r["ivs"]
            if r["pel_mwh"] >= med_pel and y < med_ivs:
                q = "Q1"
            elif r["pel_mwh"] >= med_pel and y >= med_ivs:
                q = "Q2"
            elif r["pel_mwh"] < med_pel and y < med_ivs:
                q = "Q3"
            else:
                q = "Q4"
            lbl, col, mk = quad_styles[q]
            ax1.scatter(
                x, y, s=82, color=col, marker=mk, edgecolor="#FFFFFF", linewidth=1.0,
                label=lbl if q not in plotted_q else None, zorder=4
            )
            plotted_q.add(q)
            dx, dy = offsets.get(r["nome"], (6, 5))
            ax1.annotate(
                r["nome"],
                (x, y),
                xytext=(dx, dy),
                textcoords="offset points",
                fontsize=8.2,
                fontweight="bold",
                color=OI["black"],
                ha="right" if dx < 0 else "left",
            )

        ax1.text(
            med_pel / 1000.0 + 2, 0.115,
            f"Mediana PEL\n{med_pel/1000.0:.1f} GWh/ano",
            fontsize=7.6, color=OI["gray"], style="italic"
        )
        ax1.text(
            132, med_ivs + 0.008,
            f"Mediana IVS = {med_ivs:.3f}",
            fontsize=7.6, color=OI["gray"], style="italic", ha="right"
        )
        ax1.set_xlim(0, 142)
        ax1.set_ylim(0.10, 0.50)
        ax1.set_xlabel("Potencial Energético Local — PEL PMFS (GWh/ano)")
        ax1.set_ylabel("Índice de Vulnerabilidade Social — IVS (Censo 2022, 0–1)")
        ax1.set_title("A. Matriz Territorial Socioenergética (PEL × IVS, n = 10)")
        ax1.legend(loc="lower right", fontsize=7.6, framealpha=0.95)

        # --- Painel B: Robustez de Ranking OCDE/JRC ---
        ordered_indices = sorted(range(n), key=lambda i: base_ranks[i])
        y_pos = np.arange(n)
        names_ord = [recs[i]["nome"] for i in ordered_indices]
        base_ord = [base_ranks[i] for i in ordered_indices]
        p5_ord = [float(np.percentile(rank_samples[i], 5)) for i in ordered_indices]
        p50_ord = [float(np.percentile(rank_samples[i], 50)) for i in ordered_indices]
        p95_ord = [float(np.percentile(rank_samples[i], 95)) for i in ordered_indices]

        for k in range(n):
            ax2.hlines(
                y_pos[k], p5_ord[k], p95_ord[k],
                color=OI["blue"], linewidth=3.2, alpha=0.55, zorder=2
            )
            ax2.scatter(
                p50_ord[k], y_pos[k], s=42, color=OI["orange"], marker="D",
                edgecolor=OI["black"], linewidth=0.6, zorder=3,
                label="Mediana Monte Carlo (P50)" if k == 0 else None,
            )
            ax2.scatter(
                base_ord[k], y_pos[k], s=68, color=OI["vermillion"], marker="o",
                edgecolor="#FFFFFF", linewidth=0.9, zorder=4,
                label="Posto Base Oficial (Pesos Iguais)" if k == 0 else None,
            )
            ax2.text(
                p95_ord[k] + 0.18, y_pos[k],
                f"[{p5_ord[k]:.0f}–{p95_ord[k]:.0f}]",
                va="center", fontsize=7.8, color=OI["black"], family="monospace"
            )

        ax2.hlines([], [], [], color=OI["blue"], linewidth=3.2, alpha=0.55, label="Intervalo [P5, P95] (5.000 MC)")
        ax2.set_yticks(y_pos)
        ax2.set_yticklabels(names_ord, fontweight="bold")
        ax2.invert_yaxis()
        ax2.set_xlim(0.5, 11.4)
        ax2.set_xticks(range(1, 11))
        ax2.set_xlabel("Posição no Ranking IPSE Prontidão (1 = Maior Prontidão)")
        ax2.set_title(
            f"B. Robustez OCDE/JRC (5.000 MC | ρ̄ = {rho_mean:.3f}, P5 = {rho_p5:.3f})",
            fontsize=10.0,
        )
        ax2.legend(loc="upper right", fontsize=7.8, framealpha=0.95)

        fig.suptitle(
            "Plataforma PITS (Framework HAMILTON) — Diagnóstico Socioenergético e Robustez de Ranking",
            fontsize=11.8, fontweight="bold"
        )
        finalize_layout(
            fig,
            "Fontes: IBGE Censo 2022 (T4714/6803/6806/6892/10299), MapBiomas Col. 11 (2025), SFB/IFN-CE. "
            "Simulação OCDE/JRC (2008): N = 5.000 iterações (seed 42). ΔIPSE = 0.",
        )
        return save_dual(fig, "fig1_ipse_quadrantes_sensibilidade")


def make_fig2_bioenergia_biogas(recs: list[dict]) -> dict:
    """Fig 2: Potencial Teórico de Biogás (PPM + IPCC 2019) com Bandas + Escala Comparativa."""
    recs_ch4 = sorted(recs, key=lambda r: r["ch4_tip"], reverse=True)
    y = np.arange(len(recs_ch4))

    with mpl.rc_context(MPL_STYLE):
        fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(13.4, 5.8), layout="constrained")

        # --- Painel A: Biogás CH4 (mil Nm³/ano) com bandas Conservador / Típico / Otimista ---
        tip_k = [r["ch4_tip"] / 1000.0 for r in recs_ch4]
        min_k = [r["ch4_min"] / 1000.0 for r in recs_ch4]
        max_k = [r["ch4_max"] / 1000.0 for r in recs_ch4]
        err_low = [t - lo for t, lo in zip(tip_k, min_k)]
        err_hi = [hi - t for t, hi in zip(tip_k, max_k)]

        bars = ax1.barh(
            y, tip_k, color=OI["bluish_green"], alpha=0.88, height=0.62,
            edgecolor=OI["black"], linewidth=0.6, label="Típico (f_coleta = 15%, η_bio = 65%)"
        )
        ax1.errorbar(
            tip_k, y, xerr=[err_low, err_hi], fmt="none",
            ecolor=OI["black"], elinewidth=1.2, capsize=3.5, capthick=1.0,
            label="Faixa Conservador (5%) — Otimista (30%)"
        )
        for i, r in enumerate(recs_ch4):
            ax1.text(
                max_k[i] + 55, y[i],
                f"{r['mwh_e_tip']:,.0f} MWh_e".replace(",", "."),
                va="center", fontsize=7.6, color=OI["blue"], fontweight="bold"
            )

        ax1.set_yticks(y)
        ax1.set_yticklabels([r["nome"] for r in recs_ch4], fontweight="bold")
        ax1.invert_yaxis()
        ax1.set_xlim(0, max(max_k) * 1.24)
        ax1.set_xlabel("Metano Biogênico Recuperável (mil Nm³ CH₄/ano)")
        ax1.set_title("A. Potencial Teórico de Biogás PPM + Elétrica Otto (η = 33%)")
        ax1.legend(loc="lower right", fontsize=7.7)

        # --- Painel B: Comparativo de Escala Energética (GWh/ano) ---
        recs_pel = sorted(recs, key=lambda r: r["pel_mwh"], reverse=True)
        y2 = np.arange(len(recs_pel))
        h = 0.27
        pel_gwh = [r["pel_mwh"] / 1000.0 for r in recs_pel]
        lenha_gwh = [r["lenha_mwh_eq"] / 1000.0 for r in recs_pel]
        # Energia química bruta CH4 típico (GWh PCI/ano): CH4 * 9.97 kWh / 1e6
        ch4_gwh = [(r["ch4_tip"] * 9.97) / 1e6 for r in recs_pel]

        ax2.barh(y2 - h, pel_gwh, height=h, color=OI["blue"], label="PEL PMFS (Biomassa Lenhosa, GWh/ano)")
        ax2.barh(
            y2, lenha_gwh, height=h, color=OI["vermillion"], hatch="///",
            edgecolor="#FFFFFF", linewidth=0.3, label="Pressão Lenha PEVS (GWh térmico bruto/ano)"
        )
        ax2.barh(y2 + h, ch4_gwh, height=h, color=OI["orange"], label="Biogás PPM Típico (GWh PCI CH₄/ano)")

        ax2.set_yticks(y2)
        ax2.set_yticklabels([r["nome"] for r in recs_pel], fontweight="bold")
        ax2.invert_yaxis()
        ax2.set_xlim(0, max(max(pel_gwh), max(lenha_gwh)) * 1.08)
        ax2.set_xlabel("Escala Energética Anual (GWh/ano — base zero)")
        ax2.set_title("B. Oferta PMFS vs. Extração PEVS vs. Biogás PPM", fontsize=10.0)
        ax2.legend(loc="lower right", fontsize=7.6)

        fig.suptitle(
            "Módulo Satélite de Bioenergia — Balanço Físico Municipal (n = 10 Municípios-Piloto do Ceará)",
            fontsize=11.8, fontweight="bold"
        )
        finalize_layout(
            fig,
            "Aviso obrigatório: Potencial teórico-tecnológico. Não é projeto de engenharia nem previsão de produção comercial. "
            "Biodigestores instalados: dados indisponíveis (null). Fontes: IBGE PPM/PEVS, MapBiomas Col. 11, IPCC (2019), CIBiogás.",
        )
        return save_dual(fig, "fig2_bioenergia_biogas_ppm")


def make_fig3_geoespacial_lisa(recs: list[dict]) -> dict:
    """Fig 3: Mapa Oficial IBGE (LISA + Corredores <= 120 km) & Diagrama de Moran (Anselin, 1995)."""
    gdf = gpd.read_file(GEOJSON_FILE)
    n = len(gdf)
    coords = list(zip(gdf["lat"].astype(float), gdf["lon"].astype(float)))
    dist_mat = [[0.0] * n for _ in range(n)]
    for i in range(n):
        for j in range(i + 1, n):
            d = haversine_km(coords[i][0], coords[i][1], coords[j][0], coords[j][1])
            dist_mat[i][j] = dist_mat[j][i] = d

    # k-NN inverso da distância (k = 3), padronizado por linha
    W = np.zeros((n, n), dtype=float)
    for i in range(n):
        nbs = sorted([(dist_mat[i][j], j) for j in range(n) if j != i])[:3]
        ws = [(j, 1.0 / max(1.0, d)) for d, j in nbs]
        sw = sum(w for _, w in ws)
        for j, w in ws:
            W[i, j] = w / sw

    vals = gdf["PEL_MWH"].astype(float).to_numpy()
    z = (vals - vals.mean()) / vals.std(ddof=0)
    lag = W @ z
    moran_i = float(np.mean(z * lag))
    expected_i = -1.0 / (n - 1)

    # Permutação determinística (999)
    rng = random.Random(42)
    idx = list(range(n))
    obs_dist = abs(moran_i - expected_i)
    ext = 0
    for _ in range(999):
        p = idx[:]
        rng.shuffle(p)
        zp = z[p]
        sim_i = float(np.mean(zp * (W @ zp)))
        if abs(sim_i - expected_i) >= obs_dist - 1e-12:
            ext += 1
    pseudo_p = (ext + 1) / 1000.0

    quads = []
    for i in range(n):
        if z[i] >= 0 and lag[i] >= 0:
            quads.append("HH")
        elif z[i] < 0 and lag[i] < 0:
            quads.append("LL")
        elif z[i] >= 0 and lag[i] < 0:
            quads.append("HL")
        else:
            quads.append("LH")
    gdf["LISA_Q"] = quads

    lisa_colors = {
        "HH": OI["bluish_green"],
        "LL": OI["blue"],
        "HL": OI["orange"],
        "LH": OI["vermillion"],
    }
    lisa_markers = {"HH": "o", "LL": "s", "HL": "^", "LH": "D"}
    lisa_labels = {
        "HH": "HH: Alto–Alto (Polo)",
        "LL": "LL: Baixo–Baixo",
        "HL": "HL: Alto–Baixo (Isolado)",
        "LH": "LH: Baixo–Alto (Transição)",
    }

    # Corredores <= 120 km
    corridors = []
    for i in range(n):
        for j in range(i + 1, n):
            if dist_mat[i][j] <= 120.0:
                corridors.append((i, j, dist_mat[i][j]))
    corridors.sort(key=lambda t: t[2])

    with mpl.rc_context(MPL_STYLE):
        fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(13.4, 6.2), layout="constrained", gridspec_kw={"width_ratios": [1.22, 1.0]})

        # --- Painel A: Mapa Real IBGE + Corredores ---
        for q in ["HH", "LL", "HL", "LH"]:
            sub = gdf[gdf["LISA_Q"] == q]
            if len(sub) > 0:
                sub.plot(
                    ax=ax1, color=lisa_colors[q], alpha=0.78,
                    edgecolor="#1A1A1A", linewidth=1.0, zorder=2
                )

        # Corredores (linhas geodésicas)
        for idx_c, (i, j, d_km) in enumerate(corridors):
            lon1, lat1 = coords[i][1], coords[i][0]
            lon2, lat2 = coords[j][1], coords[j][0]
            is_short = d_km <= 90.0
            ax1.plot(
                [lon1, lon2], [lat1, lat2],
                color=OI["black"] if is_short else OI["gray"],
                linestyle="-" if is_short else "--",
                linewidth=1.5 if is_short else 0.9,
                alpha=0.85 if is_short else 0.60,
                zorder=3
            )
            if idx_c < 4:
                mx, my = (lon1 + lon2) / 2.0, (lat1 + lat2) / 2.0
                if d_km < 30:
                    mx, my = mx + 0.05, my - 0.19
                ax1.text(
                    mx, my, f"{d_km:.0f} km", fontsize=7.0, fontweight="bold",
                    color="#1A1A1A", ha="center", va="center",
                    bbox=dict(boxstyle="round,pad=0.15", facecolor="#FFFFFF", edgecolor="#D0D7DE", alpha=0.92),
                    zorder=5
                )

        # Centróides + rótulos municipais
        label_nudges = {
            "Sobral": (0.0, 0.25),
            "Canindé": (-0.06, 0.27),
            "Cascavel": (0.0, 0.25),
            "Quixadá": (0.36, 0.06),
            "Crateús": (-0.04, -0.36),
            "Senador Pompeu": (0.38, -0.02),
            "Tauá": (-0.12, -0.40),
            "Iguatu": (0.35, -0.04),
            "Crato": (0.05, -0.45),
            "Juazeiro do Norte": (0.50, 0.05),
        }
        for i, row in gdf.iterrows():
            lon, lat = float(row["lon"]), float(row["lat"])
            ax1.scatter(lon, lat, s=26, color="#FFFFFF", edgecolor="#1A1A1A", linewidth=1.1, zorder=4)
            dx, dy = label_nudges.get(row["nome"], (0.0, 0.18))
            ax1.text(
                lon + dx, lat + dy, f"{row['nome']} ({row['LISA_Q']})",
                fontsize=7.5, fontweight="bold", color="#111111",
                ha="center", va="center",
                bbox=dict(boxstyle="round,pad=0.14", facecolor="#FFFFFF", edgecolor="none", alpha=0.80),
                zorder=6
            )

        # Barra de escala aproximada no canto inferior direito (livre)
        sx0, sy0 = -38.90, -7.62
        ax1.plot([sx0, sx0 + 0.903], [sy0, sy0], color="#1A1A1A", linewidth=2.5, zorder=6)
        ax1.text(sx0 + 0.45, sy0 + 0.10, "100 km (aprox.)", fontsize=7.3, ha="center", fontweight="bold")

        ax1.set_xlim(-41.55, -37.70)
        ax1.set_ylim(-7.88, -3.22)
        ax1.set_xlabel("Longitude (°W — SIRGAS 2000 / WGS84)")
        ax1.set_ylabel("Latitude (°S)")
        ax1.set_title("A. Malhas Oficiais IBGE: Clusters LISA (PEL) & 11 Corredores ≤ 120 km", fontsize=10.0)

        legend_handles = [
            Patch(facecolor=lisa_colors[q], edgecolor="#1A1A1A", label=lisa_labels[q])
            for q in ["HH", "LL", "HL", "LH"]
        ] + [
            Line2D([0], [0], color=OI["black"], linewidth=1.5, label="Corredor ≤ 90 km"),
            Line2D([0], [0], color=OI["gray"], linestyle="--", linewidth=1.0, label="Corredor 90–120 km"),
        ]
        ax1.legend(handles=legend_handles, loc="lower left", fontsize=7.0, framealpha=0.95)

        # --- Painel B: Diagrama de Moran (z vs Wz) ---
        ax2.axhline(0, color=OI["gray"], linestyle=":", linewidth=0.9)
        ax2.axvline(0, color=OI["gray"], linestyle=":", linewidth=0.9)
        xs = np.linspace(min(z) - 0.3, max(z) + 0.3, 50)
        ax2.plot(
            xs, moran_i * xs, color=OI["black"], linewidth=1.6, linestyle="-",
            label=f"Inclinação = Moran I = +{moran_i:.4f} (p = {pseudo_p:.3f})"
        )

        m_nudges = {
            "Canindé": (-6, 7),
            "Tauá": (-6, -12),
            "Crateús": (-6, 7),
            "Sobral": (6, 6),
            "Quixadá": (6, -11),
            "Crato": (6, 6),
            "Senador Pompeu": (6, 6),
            "Cascavel": (6, -11),
            "Iguatu": (6, -11),
            "Juazeiro do Norte": (6, 6),
        }
        for i, row in gdf.iterrows():
            q = row["LISA_Q"]
            ax2.scatter(
                z[i], lag[i], s=78, color=lisa_colors[q], marker=lisa_markers[q],
                edgecolor="#FFFFFF", linewidth=0.9, zorder=4
            )
            dx, dy = m_nudges.get(row["nome"], (6, 5))
            ax2.annotate(
                row["nome"], (z[i], lag[i]), xytext=(dx, dy), textcoords="offset points",
                fontsize=7.9, fontweight="bold", ha="right" if dx < 0 else "left"
            )

        ax2.set_xlim(-1.55, 2.05)
        ax2.set_ylim(-1.18, 1.32)
        ax2.set_xlabel("PEL Padronizado (z_i)")
        ax2.set_ylabel("Lag Espacial Ponderado (Wz)_i  [k-NN, k = 3]")
        ax2.set_title("B. Diagrama de Dispersão de Moran (Identidade (1/n)ΣI_i = I)", fontsize=10.0)
        ax2.legend(loc="upper left", fontsize=7.8)

        fig.suptitle(
            "Inteligência Geoespacial PITS — Autocorrelação Espacial (Anselin, 1995) e Corredores Bioenergéticos",
            fontsize=11.6, fontweight="bold"
        )
        finalize_layout(
            fig,
            "Nota metodológica: amostra exploratória de n = 10 municípios-piloto (validação cruzada PySAL EPSG:31984 em docs/ANALISE_ESPACIAL.md). "
            "Polígonos oficiais: IBGE Malhas v3.",
        )
        return save_dual(fig, "fig3_geoespacial_lisa_corredores")


def calc_pareto_python(rec: dict, horizonte: int = 10, n_samples: int = 400, seed: int = 42):
    """Replica fielmente o otimizador multiobjetivo de calcSensibilidade.ts / calcSimulador.ts."""
    rng = random.Random(seed)
    area_nativa_base = rec["area_nativa_ha"]
    area_total_ha = rec["area_total_ha"]
    area_saf_base = rec["area_saf_ha"]
    c_agua, c_esgoto, c_lixo, c_renda = rec["carencias"]
    ivs_base = rec["ivs"]
    pel_base_mwh = rec["pel_mwh"]

    # Avalia portfólios determinísticos (inclui extremos + amostras uniformes)
    pts = []
    for k in range(n_samples):
        if k == 0:
            refl, saf, red_l = 0.0, 0.0, 0.0
            da, de, dl, dr = 0.0, 0.0, 0.0, 0.0
        elif k == 1:
            refl, saf, red_l = 500.0, 300.0, 80.0
            da, de, dl, dr = 0.0, 0.0, 0.0, 0.0
        elif k == 2:
            refl, saf, red_l = 0.0, 0.0, 0.0
            da, de, dl, dr = 15.0, 15.0, 15.0, 15.0
        else:
            # Orçamento normalizado realista (evita tudo no máximo simultaneamente)
            refl = rng.uniform(0.0, 500.0)
            saf = rng.uniform(0.0, 300.0)
            red_l = rng.uniform(0.0, 80.0)
            da = rng.uniform(0.0, 15.0)
            de = rng.uniform(0.0, 15.0)
            dl = rng.uniform(0.0, 15.0)
            dr = rng.uniform(0.0, 15.0)
            # Restrição de esforço normalizado <= 2.5 (consistente com calcSensibilidade.ts)
            esforco = (refl / 500.0) + (saf / 300.0) + (red_l / 80.0) + ((da + de + dl + dr) / 60.0)
            if esforco > 2.5:
                f = 2.5 / esforco
                refl *= f
                saf *= f
                red_l *= f
                da *= f
                de *= f
                dl *= f
                dr *= f

        area_nativa_sim = min(area_total_ha, area_nativa_base + refl * horizonte)
        area_saf_sim = min(area_total_ha - area_nativa_sim, area_saf_base + saf * horizonte)
        # PEL PMFS nativa + SAF adicional (Y=10 t/ha/ano, f=1.0, PCI=16.5, eta=0.25)
        pel_nativa_gj = area_nativa_sim * 0.20 * 2.1 * 16.5 * 0.25
        pel_saf_ad_gj = max(0.0, area_saf_sim - area_saf_base) * 1.0 * 10.0 * 16.5 * 0.25
        pel_sim_mwh = (pel_nativa_gj + pel_saf_ad_gj) / 3.6
        delta_pel_mwh = pel_sim_mwh - pel_base_mwh

        ivs_sim = (
            max(0.0, c_agua - da / 100.0)
            + max(0.0, c_esgoto - de / 100.0)
            + max(0.0, c_lixo - dl / 100.0)
            + max(0.0, c_renda - dr / 100.0)
        ) / 4.0
        reducao_ivs_pp = (ivs_base - ivs_sim) * 100.0
        lenha_poupada_m3 = rec["lenha_m3"] * (red_l / 100.0)

        pts.append(
            {
                "delta_pel": delta_pel_mwh,
                "red_ivs_pp": reducao_ivs_pp,
                "lenha_poup": lenha_poupada_m3,
                "refl": refl,
                "saf": saf,
                "red_l": red_l,
            }
        )

    # Filtro exato de não-dominância 2D (maximizar delta_pel e red_ivs_pp)
    front = []
    dominated = []
    for i, p in enumerate(pts):
        is_dom = False
        for j, q in enumerate(pts):
            if i == j:
                continue
            if (
                q["delta_pel"] >= p["delta_pel"] - 1e-9
                and q["red_ivs_pp"] >= p["red_ivs_pp"] - 1e-9
                and (q["delta_pel"] > p["delta_pel"] + 1e-9 or q["red_ivs_pp"] > p["red_ivs_pp"] + 1e-9)
            ):
                is_dom = True
                break
        if is_dom:
            dominated.append(p)
        else:
            front.append(p)

    front.sort(key=lambda p: p["delta_pel"])
    # 3 portfólios recomendados: Max Social, Joelho (Equilibrado), Max Bioenergia
    max_pel_val = max(p["delta_pel"] for p in front) or 1.0
    max_ivs_val = max(p["red_ivs_pp"] for p in front) or 1.0
    p_bio = max(front, key=lambda p: p["delta_pel"])
    p_soc = max(front, key=lambda p: p["red_ivs_pp"])
    p_knee = min(
        front,
        key=lambda p: (1.0 - p["delta_pel"] / max_pel_val) ** 2 + (1.0 - p["red_ivs_pp"] / max_ivs_val) ** 2,
    )
    return dominated, front, {"equilibrado": p_knee, "bioenergia": p_bio, "social": p_soc}


def make_fig4_pareto_simulador(recs: list[dict]) -> dict:
    """Fig 4: Fronteira de Pareto Multiobjetivo (Quixadá vs. Juazeiro do Norte)."""
    rec_qxd = next(r for r in recs if r["nome"] == "Quixadá")
    rec_jzn = next(r for r in recs if r["nome"] == "Juazeiro do Norte")

    with mpl.rc_context(MPL_STYLE):
        fig, axes = plt.subplots(1, 2, figsize=(13.4, 5.6), layout="constrained")

        for ax, rec, title_prefix in [
            (axes[0], rec_qxd, "A. Quixadá (Sertão Central — Alta Caatinga Nativa)"),
            (axes[1], rec_jzn, "B. Juazeiro do Norte (Cariri — Alta Densidade Urbana)"),
        ]:
            dom, front, best = calc_pareto_python(rec, horizonte=10, n_samples=500, seed=42)
            ax.scatter(
                [p["delta_pel"] / 1000.0 for p in dom],
                [p["red_ivs_pp"] for p in dom],
                s=18, color=OI["light_gray"], alpha=0.75, edgecolor="none",
                label=f"Portfólios dominados (n = {len(dom)})", zorder=1
            )
            fx = [p["delta_pel"] / 1000.0 for p in front]
            fy = [p["red_ivs_pp"] for p in front]
            ax.plot(fx, fy, color=OI["blue"], linewidth=1.8, alpha=0.85, zorder=2)
            ax.scatter(
                fx, fy, s=42, color=OI["blue"], edgecolor="#FFFFFF", linewidth=0.7,
                label=f"Fronteira de Pareto não-dominada (n = {len(front)})", zorder=3
            )

            specials = [
                ("equilibrado", "Equilibrado (Ponto Joelho)", OI["vermillion"], "*", 190, (-8, -16)),
                ("bioenergia", "Máximo Ganho Bioenergético", OI["bluish_green"], "s", 85, (-12, 10)),
                ("social", "Máxima Inclusão Social", OI["purple"], "D", 85, (10, -10)),
            ]
            for key, lbl, col, mk, sz, (dx, dy) in specials:
                p = best[key]
                px, py = p["delta_pel"] / 1000.0, p["red_ivs_pp"]
                ax.scatter(px, py, s=sz, color=col, marker=mk, edgecolor="#1A1A1A", linewidth=0.8, label=lbl, zorder=5)
                ax.annotate(
                    f"+{px:.1f} GWh\n−{py:.1f} p.p. IVS",
                    (px, py), xytext=(dx, dy), textcoords="offset points",
                    fontsize=7.6, fontweight="bold", color=OI["black"],
                    ha="right" if dx < 0 else "left",
                    bbox=dict(boxstyle="round,pad=0.18", facecolor="#FFFFFF", edgecolor=col, alpha=0.92),
                    zorder=6
                )

            ax.set_xlim(-0.8, max(fx) * 1.14)
            ax.set_ylim(-0.6, max(fy) * 1.16)
            ax.set_xlabel("Ganho Bioenergético Acumulado em 10 anos — ΔPEL (GWh/ano)")
            ax.set_ylabel("Redução da Vulnerabilidade Social — −ΔIVS (pontos percentuais)")
            ax.set_title(title_prefix)
            ax.legend(loc="lower left", fontsize=7.5, framealpha=0.95)

        fig.suptitle(
            "Otimizador Multiobjetivo PITS — Trade-off Bioenergético vs. Inclusão Social (Fronteira de Pareto, 10 anos)",
            fontsize=11.6, fontweight="bold"
        )
        finalize_layout(
            fig,
            "Restrição de esforço normalizado ≤ 2,5 (500 portfólios determinísticos, seed 42). Separação física estrita: Caatinga nativa PMFS vs. SAF adicional (10 t/ha/ano). "
            "Base: IBGE Censo 2022/Agro 2017/PEVS & MapBiomas Col. 11.",
        )
        return save_dual(fig, "fig4_fronteira_pareto_simulador")


def main() -> None:
    recs = load_municipal_records()
    manifest = {
        "gerado_em": datetime.now().isoformat(timespec="seconds"),
        "plataforma": "PITS — Plataforma de Inteligência Territorial Socioenergética (Framework HAMILTON)",
        "padrao_visual": "Okabe-Ito colorblind-safe, layout=constrained, Type 42 PDF fonts, 300 DPI PNG",
        "fontes_brutas": [
            "data/processed/municipios_processed.json",
            "data/processed/municipios_espacial.geojson",
        ],
        "n_municipios": len(recs),
        "seed_deterministica": 42,
        "figuras": {
            "fig1": make_fig1_ipse_sensibilidade(recs),
            "fig2": make_fig2_bioenergia_biogas(recs),
            "fig3": make_fig3_geoespacial_lisa(recs),
            "fig4": make_fig4_pareto_simulador(recs),
        },
    }
    man_path = OUT_DIR / "figures_manifest.json"
    man_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(manifest, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
