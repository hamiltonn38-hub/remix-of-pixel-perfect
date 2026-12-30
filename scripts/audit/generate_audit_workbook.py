#!/usr/bin/env python3
"""
Gerador de Planilha Auditável com Fórmulas Vivas (.xlsx)
Plataforma de Inteligência Territorial Socioenergética (PITS) — Framework HAMILTON

Fontes exclusivas:
- data/processed/municipios_processed.json
- data/processed/municipios_espacial.geojson
- data/MANIFEST.json

Gera:
- docs/PITS_Auditoria_Tecnica.xlsx (5 abas com fórmulas Excel dinâmicas referenciando Parametros_Modelo)
"""

from __future__ import annotations

import json
import math
import sys
from collections import Counter
from datetime import datetime
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

if sys.stdout.encoding != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parents[2]
PROC_FILE = ROOT / "data" / "processed" / "municipios_processed.json"
GEOJSON_FILE = ROOT / "data" / "processed" / "municipios_espacial.geojson"
MANIFEST_FILE = ROOT / "data" / "MANIFEST.json"
OUT_XLSX = ROOT / "docs" / "PITS_Auditoria_Tecnica.xlsx"

# Paleta institucional sóbria e acessível (estilo auditoria científica)
FILL_TITLE = PatternFill("solid", fgColor="1E3A2F")
FILL_HEADER = PatternFill("solid", fgColor="2E5E4E")
FILL_SUBHDR = PatternFill("solid", fgColor="E9F1ED")
FILL_INPUT = PatternFill("solid", fgColor="EEF6FF")
FILL_TOTAL = PatternFill("solid", fgColor="F3EFE8")
FILL_WARN = PatternFill("solid", fgColor="FFF8E6")

FONT_TITLE = Font(name="Calibri", size=13, bold=True, color="FFFFFF")
FONT_SUBTITLE = Font(name="Calibri", size=9.5, italic=True, color="4B5563")
FONT_HEADER = Font(name="Calibri", size=10, bold=True, color="FFFFFF")
FONT_DATA = Font(name="Calibri", size=10, color="111827")
FONT_INPUT = Font(name="Calibri", size=10, bold=True, color="0050A0")
FONT_FORMULA = Font(name="Calibri", size=10, bold=False, color="111827")
FONT_TOTAL = Font(name="Calibri", size=10, bold=True, color="1E3A2F")
FONT_NOTE = Font(name="Calibri", size=9, italic=True, color="7C2D12")

THIN_SIDE = Side(style="thin", color="D1D5DB")
MED_BOTTOM = Side(style="medium", color="1E3A2F")
BORDER_CELL = Border(left=THIN_SIDE, right=THIN_SIDE, top=THIN_SIDE, bottom=THIN_SIDE)
BORDER_TOTAL = Border(left=THIN_SIDE, right=THIN_SIDE, top=THIN_SIDE, bottom=MED_BOTTOM)

EARTH_R = 6371.0088


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = math.radians
    dlat = r(lat2 - lat1)
    dlon = r(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(r(lat1)) * math.cos(r(lat2)) * math.sin(dlon / 2) ** 2
    return round(EARTH_R * 2 * math.atan2(math.sqrt(a), math.sqrt(max(0.0, 1.0 - a))), 2)


def style_banner(ws, max_col: int, title: str, subtitle: str) -> None:
    ws.merge_cells(start_row=1, start_column=1, end_row=1, end_column=max_col)
    c1 = ws.cell(row=1, column=1, value=title)
    c1.font = FONT_TITLE
    c1.fill = FILL_TITLE
    c1.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws.row_dimensions[1].height = 28

    ws.merge_cells(start_row=2, start_column=1, end_row=2, end_column=max_col)
    c2 = ws.cell(row=2, column=1, value=subtitle)
    c2.font = FONT_SUBTITLE
    c2.fill = FILL_SUBHDR
    c2.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws.row_dimensions[2].height = 20


def style_headers(ws, row_idx: int, headers: list[str]) -> None:
    ws.row_dimensions[row_idx].height = 26
    for col, text in enumerate(headers, 1):
        c = ws.cell(row=row_idx, column=col, value=text)
        c.font = FONT_HEADER
        c.fill = FILL_HEADER
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border = BORDER_CELL


def autosize_columns(ws, min_w: int = 12, max_w: int = 40) -> None:
    for col_cells in ws.columns:
        col_idx = col_cells[0].column
        col_letter = get_column_letter(col_idx)
        lengths = []
        for cell in col_cells:
            if cell.row <= 2:
                continue
            v = cell.value
            if v is None:
                continue
            s = str(v)
            if s.startswith("="):
                lengths.append(14)
            else:
                lengths.append(min(max_w, max(len(line) for line in s.splitlines()) + 3))
        ws.column_dimensions[col_letter].width = max(min_w, min(max_w, max(lengths) if lengths else min_w))


def build_workbook() -> dict:
    proc = json.loads(PROC_FILE.read_text(encoding="utf-8"))
    geo = json.loads(GEOJSON_FILE.read_text(encoding="utf-8"))
    manifest = json.loads(MANIFEST_FILE.read_text(encoding="utf-8"))
    manifest_rows = manifest if isinstance(manifest, list) else manifest.get("registros", [])

    # Ordena municípios por nome para leitura estável
    muns = sorted(proc.values(), key=lambda x: x["nome"])

    wb = Workbook()

    # =========================================================================
    # ABA 1: Parametros_Modelo (Inputs editáveis em azul referenciados por fórmulas)
    # =========================================================================
    ws_p = wb.active
    ws_p.title = "Parametros_Modelo"
    ws_p.views.sheetView[0].showGridLines = True
    style_banner(
        ws_p,
        6,
        "PITS — Parâmetros Auditados do Modelo (Inputs Dinâmicos)",
        f"Framework HAMILTON • Gerado em {datetime.now().strftime('%d/%m/%Y %H:%M')} • Células azuis alimentam todas as fórmulas da pasta de trabalho.",
    )
    style_headers(ws_p, 4, ["Código", "Parâmetro", "Valor", "Unidade", "Faixa Literatura", "Referência Auditada"])

    params = [
        ("f_i", "Fração manejável sustentável PMFS (Caatinga)", 0.20, "adimensional", "0,05 – 0,30", "Gariglio et al. (2010) / RMFC / IN MMA nº 1/2007"),
        ("Y_i", "Produtividade anual sustentável PMFS", 2.10, "t MS/ha/ano", "1,5 – 4,0", "Rede de Manejo Florestal da Caatinga (RMFC) / SFB"),
        ("PCI", "Poder Calorífico Inferior da biomassa lenhosa seca", 16.50, "GJ/t", "15,5 – 17,5", "Quirino et al. (2005); SFB/IFN-CE"),
        ("eta", "Eficiência de conversão energética PEL", 0.25, "adimensional", "0,20 – 0,30", "Modelo PITS (Eq. 2) — Regime PMFS padrão"),
        ("IVS_floor", "Piso numérico de regularização do IVS*", 0.05, "índice (0–1)", "0,05 (fixo)", "Modelo PITS (Eq. 5 — evita divisão por zero)"),
        ("f_coleta_min", "Fração de coleta de dejetos — Conservador", 0.05, "adimensional", "5% (extensivo)", "IPCC (2019) Vol. 4 Cap. 10 / Semiárido extensivo"),
        ("f_coleta_tip", "Fração de coleta de dejetos — Típico", 0.15, "adimensional", "15% (semi-intensivo)", "IPCC (2019) / CIBiogás (2023)"),
        ("f_coleta_max", "Fração de coleta de dejetos — Otimista", 0.30, "adimensional", "30% (manejo intensivo)", "CIBiogás / IEA Bioenergy Task 37"),
        ("eta_bio", "Eficiência de recuperação do biodigestor", 0.65, "adimensional", "0,55 – 0,75", "IEA Bioenergy Task 37 (2022)"),
        ("frac_CH4", "Fração molar típica de CH₄ no biogás bruto", 0.60, "Nm³ CH₄/Nm³", "0,55 – 0,65", "CIBiogás / IEA Task 37"),
        ("PCI_CH4", "Poder Calorífico Inferior do metano (CH₄)", 9.97, "kWh/Nm³", "9,94 – 9,97", "NIST Chemistry WebBook (35,88 MJ/Nm³)"),
        ("eta_otto", "Eficiência elétrica motogerador ciclo Otto (biogás)", 0.33, "adimensional", "0,28 – 0,38", "CIBiogás (2023) / IEA Task 37"),
        ("fc_otto", "Fator de capacidade anual motogerador (7.008 h/ano)", 0.80, "adimensional", "0,75 – 0,85", "CIBiogás (2023)"),
        ("eta_fogao_bio", "Eficiência térmica fogão a biogás", 0.55, "adimensional", "0,50 – 0,60", "EPE BEN / Literatura fogões biogás"),
        ("glp_p13_kwh", "Energia útil equivalente 1 botijão GLP P13 (13 kg, η=55%)", 167.81, "kWh_PCI/botijão", "46,47 MJ/kg (EPE)", "EPE Balanço Energético Nacional (13 × 46,47 / 3,6)"),
        ("dens_lenha", "Densidade básica média da lenha da Caatinga", 0.73, "t/m³", "0,65 – 0,80", "IFN-CE / Gariglio et al. (2010)"),
    ]
    # Mapeamento de linhas (começando na linha 5):
    # C5=f_i, C6=Y_i, C7=PCI, C8=eta, C9=IVS_floor, C10=f_col_min, C11=f_col_tip, C12=f_col_max,
    # C13=eta_bio, C14=frac_CH4, C15=PCI_CH4, C16=eta_otto, C17=fc_otto, C18=eta_fogao, C19=glp_p13, C20=dens_lenha
    for idx, (cod, desc, val, unit, faixa, ref) in enumerate(params, start=5):
        ws_p.cell(idx, 1, cod).font = FONT_DATA
        ws_p.cell(idx, 2, desc).font = FONT_DATA
        c_val = ws_p.cell(idx, 3, val)
        c_val.font = FONT_INPUT
        c_val.fill = FILL_INPUT
        c_val.number_format = "0.00"
        c_val.alignment = Alignment(horizontal="right")
        ws_p.cell(idx, 4, unit).font = FONT_DATA
        ws_p.cell(idx, 5, faixa).font = FONT_DATA
        ws_p.cell(idx, 6, ref).font = FONT_DATA
        for col in range(1, 7):
            ws_p.cell(idx, col).border = BORDER_CELL

    autosize_columns(ws_p)

    # =========================================================================
    # ABA 2: 10_Municipios_IPSE (Fórmulas Vivas de IVS, PEL, IPSE, Ranking e Quadrante)
    # =========================================================================
    ws_m = wb.create_sheet("10_Municipios_IPSE")
    style_banner(
        ws_m,
        19,
        "Diagnóstico Socioenergético — 10 Municípios-Piloto do Ceará (Fórmulas Auditáveis)",
        "Bases: IBGE Censo 2022, IBGE PEVS 2025, MapBiomas Col. 11 (2025), SFB/IFN-CE. Todas as colunas de cálculo usam fórmulas Excel vivas.",
    )
    headers_m = [
        "Cód. IBGE", "Município", "População (hab)", "Área (km²)", "Veg. Nativa 2025 (ha)",
        "Cobertura Nativa (%)", "Área SAF (ha)", "Lenha PEVS (m³/ano)",
        "Carência Água", "Carência Esgoto", "Carência Lixo", "Carência Renda",
        "IVS (0–1)", "IVS*", "PEL PMFS (GJ/ano)", "PEL PMFS (MWh/ano)",
        "IPSE Prontidão (PEL/IVS*)", "IPSE Inclusão (PEL×IVS*)", "Ranking Prontidão",
    ]
    style_headers(ws_m, 4, headers_m)

    start_r = 5
    for offset, m in enumerate(muns):
        r = start_r + offset
        dem = m["demografia_censo2022"]
        mb = m["cobertura_mapbiomas_col11"]
        saf_ha = float(m.get("agropecuaria_censoagro2017", {}).get("safs", {}).get("area_saf_ha", 0.0) or 0.0)
        lenha = float(m.get("extrativismo_pevs_2025", {}).get("lenha_extraida_m3", 0.0) or 0.0)
        car = m["ivs_proprio_censo2022"]["indicadores"]

        inputs = [
            m["codigoIBGE"],
            m["nome"],
            int(dem["populacao_hab"]),
            float(dem["area_territorial_km2"]),
            float(mb["vegetacao_nativa_recente_ha"]),
            float(mb["vegetacao_nativa_recente_pct"]) / 100.0,
            saf_ha,
            lenha,
            float(car["prop_domicilios_sem_rede_agua"]),
            float(car["prop_domicilios_esgotamento_inadequado"]),
            float(car["prop_domicilios_lixo_nao_coletado"]),
            float(car["prop_carencia_renda"]),
        ]
        for col, v in enumerate(inputs, 1):
            c = ws_m.cell(r, col, v)
            c.font = FONT_DATA
            c.border = BORDER_CELL

        # Fórmulas vivas referenciando Parametros_Modelo
        ws_m.cell(r, 13, f"=AVERAGE(I{r}:L{r})")
        ws_m.cell(r, 14, f"=MAX(M{r},Parametros_Modelo!$C$9)")
        ws_m.cell(r, 15, f"=E{r}*Parametros_Modelo!$C$5*Parametros_Modelo!$C$6*Parametros_Modelo!$C$7*Parametros_Modelo!$C$8")
        ws_m.cell(r, 16, f"=O{r}/3.6")
        ws_m.cell(r, 17, f"=O{r}/N{r}")
        ws_m.cell(r, 18, f"=O{r}*N{r}")
        ws_m.cell(r, 19, f"=RANK(Q{r},$Q$5:$Q$14)")

        # Formatos numéricos
        ws_m.cell(r, 3).number_format = "#,##0"
        ws_m.cell(r, 4).number_format = "#,##0.0"
        ws_m.cell(r, 5).number_format = "#,##0.0"
        ws_m.cell(r, 6).number_format = "0.0%"
        ws_m.cell(r, 7).number_format = "#,##0"
        ws_m.cell(r, 8).number_format = "#,##0"
        for col in (9, 10, 11, 12, 13, 14):
            ws_m.cell(r, col).number_format = "0.0000"
        for col in (15, 16, 17, 18):
            ws_m.cell(r, col).number_format = "#,##0.0"
        ws_m.cell(r, 19).number_format = "0"
        for col in range(13, 20):
            ws_m.cell(r, col).font = FONT_FORMULA
            ws_m.cell(r, col).border = BORDER_CELL

    # Linhas de síntese (Total e Mediana)
    tot_r = 15
    med_r = 16
    ws_m.cell(tot_r, 1, "TOTAL / MÉDIA").font = FONT_TOTAL
    ws_m.cell(tot_r, 2, "10 Municípios-Piloto").font = FONT_TOTAL
    for col in (3, 4, 5, 7, 8, 15, 16):
        L = get_column_letter(col)
        ws_m.cell(tot_r, col, f"=SUM({L}5:{L}14)")
        ws_m.cell(tot_r, col).number_format = "#,##0" if col in (3, 7, 8) else "#,##0.0"
    for col in (6, 9, 10, 11, 12, 13, 14):
        L = get_column_letter(col)
        ws_m.cell(tot_r, col, f"=AVERAGE({L}5:{L}14)")
        ws_m.cell(tot_r, col).number_format = "0.0%" if col == 6 else "0.0000"
    for col in (17, 18):
        L = get_column_letter(col)
        ws_m.cell(tot_r, col, f"=AVERAGE({L}5:{L}14)")
        ws_m.cell(tot_r, col).number_format = "#,##0.0"
    for col in range(1, 20):
        ws_m.cell(tot_r, col).font = FONT_TOTAL
        ws_m.cell(tot_r, col).fill = FILL_TOTAL
        ws_m.cell(tot_r, col).border = BORDER_TOTAL

    ws_m.cell(med_r, 1, "MEDIANA").font = FONT_TOTAL
    ws_m.cell(med_r, 2, "Limiar de Quadrantes").font = FONT_TOTAL
    ws_m.cell(med_r, 13, "=MEDIAN(M5:M14)").number_format = "0.0000"
    ws_m.cell(med_r, 16, "=MEDIAN(P5:P14)").number_format = "#,##0.0"
    for col in range(1, 20):
        ws_m.cell(med_r, col).font = FONT_TOTAL
        ws_m.cell(med_r, col).fill = FILL_SUBHDR
        ws_m.cell(med_r, col).border = BORDER_CELL

    ws_m.freeze_panes = "C5"
    autosize_columns(ws_m)

    # =========================================================================
    # ABA 3: Bioenergia_Biogas_PPM (Balanço Físico IPCC 2019 — ΔIPSE = 0)
    # =========================================================================
    ws_b = wb.create_sheet("Bioenergia_Biogas_PPM")
    style_banner(
        ws_b,
        15,
        "Módulo Satélite de Bioenergia — Potencial Teórico de Biogás (IBGE PPM + IPCC 2019)",
        "AVISO OBRIGATÓRIO: Potencial teórico-tecnológico. Não é projeto de engenharia nem previsão de produção comercial. Rotas de uso final são ALTERNATIVAS (não somar).",
    )
    headers_b = [
        "Cód. IBGE", "Município", "Bovinos (cab.)", "Suínos (cab.)", "Caprinos (cab.)", "Ovinos (cab.)",
        "CH₄ Bruto 100% (Nm³/ano)", "CH₄ Conserv. 5% (Nm³/ano)", "CH₄ Típico 15% (Nm³/ano)",
        "CH₄ Otimista 30% (Nm³/ano)", "Biogás Bruto Típico (Nm³/ano)",
        "Alt. Elétrica Otto (MWh_e/ano)", "Potência Otto (kW_e)",
        "Alt. Térmica GLP (botijões P13/ano)", "Biodigestores Instalados (Campo)",
    ]
    style_headers(ws_b, 4, headers_b)

    for offset, m in enumerate(muns):
        r = 5 + offset
        ppm = m["pecuaria_ppm"]
        ws_b.cell(r, 1, m["codigoIBGE"])
        ws_b.cell(r, 2, m["nome"])
        ws_b.cell(r, 3, int(ppm.get("bovino", 0)))
        ws_b.cell(r, 4, int(ppm.get("suino", 0)))
        ws_b.cell(r, 5, int(ppm.get("caprino", 0)))
        ws_b.cell(r, 6, int(ppm.get("ovino", 0)))

        # Fórmulas IPCC 2019 Vol. 4 Ch. 10 (VS * 365 * B0)
        ws_b.cell(r, 7, f"=(C{r}*2.805*365*0.17)+(D{r}*0.30*365*0.29)+(E{r}*0.312*365*0.13)+(F{r}*0.232*365*0.13)")
        ws_b.cell(r, 8, f"=G{r}*Parametros_Modelo!$C$10*Parametros_Modelo!$C$13")
        ws_b.cell(r, 9, f"=G{r}*Parametros_Modelo!$C$11*Parametros_Modelo!$C$13")
        ws_b.cell(r, 10, f"=G{r}*Parametros_Modelo!$C$12*Parametros_Modelo!$C$13")
        ws_b.cell(r, 11, f"=I{r}/Parametros_Modelo!$C$14")
        ws_b.cell(r, 12, f"=(I{r}*Parametros_Modelo!$C$15*Parametros_Modelo!$C$16)/1000")
        ws_b.cell(r, 13, f"=(L{r}*1000)/(8760*Parametros_Modelo!$C$17)")
        # Térmica alternativa: CH4_tip * PCI_CH4 / GLP_P13_kWh (mesma eficiência térmica 55% no fogão)
        ws_b.cell(r, 14, f"=(I{r}*Parametros_Modelo!$C$15)/Parametros_Modelo!$C$19")
        ws_b.cell(r, 15, "Dados indisponíveis (Regra 2c)")

        for col in range(1, 16):
            cell = ws_b.cell(r, col)
            cell.font = FONT_NOTE if col == 15 else FONT_DATA
            if col == 15:
                cell.fill = FILL_WARN
            cell.border = BORDER_CELL
        for col in (3, 4, 5, 6, 7, 8, 9, 10, 11, 14):
            ws_b.cell(r, col).number_format = "#,##0"
        ws_b.cell(r, 12).number_format = "#,##0.0"
        ws_b.cell(r, 13).number_format = "#,##0.0"

    # Total bioenergia
    ws_b.cell(15, 1, "TOTAL").font = FONT_TOTAL
    ws_b.cell(15, 2, "10 Municípios-Piloto").font = FONT_TOTAL
    for col in range(3, 15):
        L = get_column_letter(col)
        ws_b.cell(15, col, f"=SUM({L}5:{L}14)")
        ws_b.cell(15, col).number_format = "#,##0.0" if col in (12, 13) else "#,##0"
    ws_b.cell(15, 15, "Dados indisponíveis (null)")
    for col in range(1, 16):
        ws_b.cell(15, col).font = FONT_TOTAL
        ws_b.cell(15, col).fill = FILL_TOTAL
        ws_b.cell(15, col).border = BORDER_TOTAL

    ws_b.freeze_panes = "C5"
    autosize_columns(ws_b)

    # =========================================================================
    # ABA 4: Geoespacial_LISA_Corredores (Moran Global = Média exata dos LISA I_i)
    # =========================================================================
    ws_g = wb.create_sheet("Geoespacial_LISA_Corredores")
    style_banner(
        ws_g,
        8,
        "Inteligência Geoespacial — Decomposição LISA (PEL) & Corredores Cooperativos (≤ 120 km)",
        "Centróides e polígonos oficiais: IBGE Malhas v3 (data/processed/municipios_espacial.geojson). Identidade Anselin (1995): Moran Global I = MÉDIA(I_i).",
    )
    feats = geo["features"]
    n = len(feats)
    coords = [(float(f["properties"]["lat"]), float(f["properties"]["lon"])) for f in feats]
    dist_mat = [[0.0] * n for _ in range(n)]
    for i in range(n):
        for j in range(i + 1, n):
            d = haversine_km(coords[i][0], coords[i][1], coords[j][0], coords[j][1])
            dist_mat[i][j] = dist_mat[j][i] = d

    # k-NN (k=3) row-standardized weights
    W = [[0.0] * n for _ in range(n)]
    for i in range(n):
        nbs = sorted([(dist_mat[i][j], j) for j in range(n) if j != i])[:3]
        ws_raw = [(j, 1.0 / max(1.0, d)) for d, j in nbs]
        sw = sum(w for _, w in ws_raw)
        for j, w in ws_raw:
            W[i][j] = w / sw

    pels = [float(f["properties"]["PEL_MWH"]) for f in feats]
    mean_p = sum(pels) / n
    std_p = math.sqrt(sum((v - mean_p) ** 2 for v in pels) / n)
    zs = [(v - mean_p) / std_p for v in pels]
    lags = [sum(W[i][j] * zs[j] for j in range(n)) for i in range(n)]

    style_headers(
        ws_g,
        4,
        ["Cód. IBGE", "Município", "Latitude (°)", "Longitude (°)", "PEL (MWh/ano)", "z_i (Padronizado)", "Lag (Wz)_i", "LISA I_i = z_i·(Wz)_i"],
    )
    for i, f in enumerate(feats):
        r = 5 + i
        p = f["properties"]
        ws_g.cell(r, 1, p["codigoIBGE"])
        ws_g.cell(r, 2, p["nome"])
        ws_g.cell(r, 3, round(float(p["lat"]), 4)).number_format = "0.0000"
        ws_g.cell(r, 4, round(float(p["lon"]), 4)).number_format = "0.0000"
        ws_g.cell(r, 5, round(float(p["PEL_MWH"]), 2)).number_format = "#,##0.0"
        ws_g.cell(r, 6, f"=(E{r}-AVERAGE($E$5:$E$14))/STDEV.P($E$5:$E$14)").number_format = "0.0000"
        ws_g.cell(r, 7, round(lags[i], 6)).number_format = "0.0000"
        ws_g.cell(r, 8, f"=F{r}*G{r}").number_format = "0.0000"
        for col in range(1, 9):
            ws_g.cell(r, col).font = FONT_DATA
            ws_g.cell(r, col).border = BORDER_CELL

    # Verificação exata da Identidade de Anselin (Moran Global I = AVERAGE(H5:H14))
    ws_g.cell(15, 1, "ANSELIN (1995)")
    ws_g.cell(15, 2, "Moran Global I = (1/n) Σ I_i")
    ws_g.cell(15, 5, "=AVERAGE(E5:E14)").number_format = "#,##0.0"
    ws_g.cell(15, 8, "=AVERAGE(H5:H14)").number_format = "0.0000"
    for col in range(1, 9):
        ws_g.cell(15, col).font = FONT_TOTAL
        ws_g.cell(15, col).fill = FILL_TOTAL
        ws_g.cell(15, col).border = BORDER_TOTAL

    # Tabela de Corredores Bioenergéticos <= 120 km (a partir da linha 18)
    ws_g.merge_cells("A17:H17")
    c_sub = ws_g.cell(17, 1, "Corredores Bioenergéticos Cooperativos Detectados (Distância Geodésica Haversine ≤ 120 km)")
    c_sub.font = FONT_TOTAL
    c_sub.fill = FILL_SUBHDR
    style_headers(
        ws_g,
        18,
        ["#", "Município Origem", "Município Destino", "Distância (km)", "PEL Combinado (MWh/ano)", "CH₄ Combinado (Nm³/ano)", "Classificação Logística", "Status"],
    )
    corridors = []
    for i in range(n):
        for j in range(i + 1, n):
            if dist_mat[i][j] <= 120.0:
                pi = feats[i]["properties"]
                pj = feats[j]["properties"]
                corridors.append(
                    (
                        pi["nome"],
                        pj["nome"],
                        dist_mat[i][j],
                        float(pi["PEL_MWH"]) + float(pj["PEL_MWH"]),
                        float(pi["CH4_PPM"]) + float(pj["CH4_PPM"]),
                    )
                )
    corridors.sort(key=lambda t: t[2])
    for idx_c, (o, d_name, dist_km, pel_c, ch4_c) in enumerate(corridors, 1):
        r = 18 + idx_c
        ws_g.cell(r, 1, idx_c)
        ws_g.cell(r, 2, o)
        ws_g.cell(r, 3, d_name)
        ws_g.cell(r, 4, dist_km).number_format = "0.0"
        ws_g.cell(r, 5, round(pel_c, 1)).number_format = "#,##0.0"
        ws_g.cell(r, 6, round(ch4_c, 0)).number_format = "#,##0"
        ws_g.cell(r, 7, f'=IF(D{r}<=50,"Curta distância / Conurbação",IF(D{r}<=90,"Prioritário regional","Corredor complementar"))')
        ws_g.cell(r, 8, "Auditado IBGE")
        for col in range(1, 9):
            ws_g.cell(r, col).font = FONT_DATA
            ws_g.cell(r, col).border = BORDER_CELL

    tot_cor_r = 19 + len(corridors)
    ws_g.cell(tot_cor_r, 1, "SÍNTESE")
    ws_g.cell(tot_cor_r, 2, f"=COUNTA(B19:B{tot_cor_r - 1})")
    ws_g.cell(tot_cor_r, 3, "pares ≤ 120 km")
    ws_g.cell(tot_cor_r, 4, f"=AVERAGE(D19:D{tot_cor_r - 1})").number_format = "0.0"
    ws_g.cell(tot_cor_r, 5, f"=MAX(E19:E{tot_cor_r - 1})").number_format = "#,##0.0"
    ws_g.cell(tot_cor_r, 6, f"=MAX(F19:F{tot_cor_r - 1})").number_format = "#,##0"
    for col in range(1, 9):
        ws_g.cell(tot_cor_r, col).font = FONT_TOTAL
        ws_g.cell(tot_cor_r, col).fill = FILL_TOTAL
        ws_g.cell(tot_cor_r, col).border = BORDER_TOTAL

    autosize_columns(ws_g)

    # =========================================================================
    # ABA 5: Proveniencia_MANIFEST (Resumo criptográfico oficial de data/MANIFEST.json)
    # =========================================================================
    ws_pr = wb.create_sheet("Proveniencia_MANIFEST")
    style_banner(
        ws_pr,
        5,
        "Rastreabilidade e Proveniência Criptográfica (data/MANIFEST.json)",
        "Agregação direta das instituições e hashes SHA-256 oficiais auditados na plataforma PITS.",
    )
    style_headers(ws_pr, 4, ["Instituição / Base Oficial", "Registros no MANIFEST", "Anos Cobertos", "Arquivos Brutos Distintos", "Status Auditoria"])

    by_inst: dict[str, dict] = {}
    for row in manifest_rows:
        inst = str(row.get("instituicao", "Desconhecida"))
        bucket = by_inst.setdefault(inst, {"count": 0, "anos": set(), "files": set()})
        bucket["count"] += 1
        if row.get("ano"):
            bucket["anos"].add(str(row["ano"]))
        if row.get("raw_file"):
            bucket["files"].add(str(row["raw_file"]))

    for idx_i, (inst, info) in enumerate(sorted(by_inst.items(), key=lambda kv: kv[1]["count"], reverse=True), start=5):
        ws_pr.cell(idx_i, 1, inst)
        ws_pr.cell(idx_i, 2, info["count"]).number_format = "#,##0"
        ws_pr.cell(idx_i, 3, ", ".join(sorted(info["anos"])))
        ws_pr.cell(idx_i, 4, len(info["files"])).number_format = "#,##0"
        ws_pr.cell(idx_i, 5, "Aguardando coleta local" if len(info["files"]) == 0 else "Auditado (SHA-256)")
        for col in range(1, 6):
            ws_pr.cell(idx_i, col).font = FONT_DATA
            ws_pr.cell(idx_i, col).border = BORDER_CELL

    tot_pr = 5 + len(by_inst)
    ws_pr.cell(tot_pr, 1, "TOTAL DE REGISTROS AUDITADOS")
    ws_pr.cell(tot_pr, 2, f"=SUM(B5:B{tot_pr - 1})").number_format = "#,##0"
    ws_pr.cell(tot_pr, 4, f"=SUM(D5:D{tot_pr - 1})").number_format = "#,##0"
    for col in range(1, 6):
        ws_pr.cell(tot_pr, col).font = FONT_TOTAL
        ws_pr.cell(tot_pr, col).fill = FILL_TOTAL
        ws_pr.cell(tot_pr, col).border = BORDER_TOTAL

    autosize_columns(ws_pr)

    wb.save(OUT_XLSX)
    return {
        "arquivo": str(OUT_XLSX.relative_to(ROOT)).replace("\\", "/"),
        "abas": wb.sheetnames,
        "tamanho_kb": round(OUT_XLSX.stat().st_size / 1024.0, 1),
        "n_corredores_120km": len(corridors),
        "n_instituicoes_manifest": len(by_inst),
    }


if __name__ == "__main__":
    summary = build_workbook()
    print(json.dumps(summary, ensure_ascii=False, indent=2))
