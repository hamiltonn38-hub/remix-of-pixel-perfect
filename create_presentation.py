#!/usr/bin/env python3
"""
Gerador da Apresentação Executiva — Plataforma PITS (Framework HAMILTON)
12 slides 16:9 com dados 100% auditados dos 10 municípios-piloto do Ceará
e incorporação das 4 figuras científicas em 300 DPI (docs/figures/*.png).
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN
from pptx.util import Inches, Pt

if sys.stdout.encoding != "utf-8":
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parent
PROC_FILE = ROOT / "data" / "processed" / "municipios_processed.json"
FIG_DIR = ROOT / "docs" / "figures"
OUT_PPTX = ROOT / "Apresentacao_PITS_Financiadores.pptx"

# Paleta institucional Caatinga (alto contraste e legibilidade em projeção)
COLOR_BG = RGBColor(246, 241, 234)           # Areia clara
COLOR_CARD = RGBColor(255, 255, 255)         # Branco puro
COLOR_CARD_BORDER = RGBColor(216, 206, 192)  # Borda suave
COLOR_EARTH = RGBColor(40, 34, 24)           # Texto principal escuro
COLOR_PRIMARY = RGBColor(139, 94, 60)        # Ocre Caatinga
COLOR_FOREST = RGBColor(30, 58, 47)          # Verde floresta profundo
COLOR_SECONDARY = RGBColor(46, 110, 78)      # Verde Caatinga
COLOR_ACCENT = RGBColor(196, 138, 28)        # Dourado semiárido
COLOR_MUTED = RGBColor(102, 95, 86)          # Texto secundário
COLOR_HYDRO = RGBColor(0, 114, 178)          # Azul Okabe-Ito
COLOR_ALERT = RGBColor(180, 62, 34)          # Terracota alerta


def load_summary_metrics() -> dict:
    raw = json.loads(PROC_FILE.read_text(encoding="utf-8"))
    total_pop = sum(int(m["demografia_censo2022"]["populacao_hab"]) for m in raw.values())
    total_nativa_ha = sum(float(m["cobertura_mapbiomas_col11"]["vegetacao_nativa_recente_ha"]) for m in raw.values())
    total_pel_mwh = sum(
        (float(m["cobertura_mapbiomas_col11"]["vegetacao_nativa_recente_ha"]) * 0.20 * 2.1 * 16.5 * 0.25) / 3.6
        for m in raw.values()
    )
    total_ch4_nm3 = sum(
        (
            m["pecuaria_ppm"].get("bovino", 0) * 2.805 * 365 * 0.17
            + m["pecuaria_ppm"].get("suino", 0) * 0.30 * 365 * 0.29
            + m["pecuaria_ppm"].get("caprino", 0) * 0.312 * 365 * 0.13
            + m["pecuaria_ppm"].get("ovino", 0) * 0.232 * 365 * 0.13
        )
        * 0.15
        * 0.65
        for m in raw.values()
    )
    nomes = sorted(m["nome"] for m in raw.values())
    return {
        "n_municipios": len(raw),
        "nomes": nomes,
        "total_pop": total_pop,
        "total_nativa_ha": total_nativa_ha,
        "total_pel_gwh": total_pel_mwh / 1000.0,
        "total_ch4_mm3": total_ch4_nm3 / 1e6,
    }


def create_presentation(output_path: Path) -> None:
    metrics = load_summary_metrics()
    total_slides = 12

    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    def set_bg(slide, color=COLOR_BG):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, prs.slide_height)
        bg.fill.solid()
        bg.fill.fore_color.rgb = color
        bg.line.fill.background()
        return bg

    def add_header(slide, title_text: str, category_text: str = "PLATAFORMA PITS • FRAMEWORK HAMILTON"):
        tb_cat = slide.shapes.add_textbox(Inches(0.65), Inches(0.32), Inches(12.0), Inches(0.3))
        tf_cat = tb_cat.text_frame
        tf_cat.word_wrap = True
        tf_cat.margin_left = tf_cat.margin_top = tf_cat.margin_right = tf_cat.margin_bottom = 0
        p_cat = tf_cat.paragraphs[0]
        p_cat.text = category_text.upper()
        p_cat.font.name = "Arial"
        p_cat.font.size = Pt(9.5)
        p_cat.font.bold = True
        p_cat.font.color.rgb = COLOR_PRIMARY

        tb_title = slide.shapes.add_textbox(Inches(0.65), Inches(0.60), Inches(12.0), Inches(0.55))
        tf_title = tb_title.text_frame
        tf_title.word_wrap = True
        tf_title.margin_left = tf_title.margin_top = tf_title.margin_right = tf_title.margin_bottom = 0
        p_title = tf_title.paragraphs[0]
        p_title.text = title_text
        p_title.font.name = "Arial"
        p_title.font.size = Pt(20)
        p_title.font.bold = True
        p_title.font.color.rgb = COLOR_EARTH

        line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.65), Inches(1.20), Inches(12.03), Inches(0.03))
        line.fill.solid()
        line.fill.fore_color.rgb = COLOR_CARD_BORDER
        line.line.fill.background()

    def add_footer(slide, num: int):
        tb = slide.shapes.add_textbox(Inches(0.65), Inches(7.08), Inches(12.03), Inches(0.30))
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
        p = tf.paragraphs[0]
        p.text = (
            "PITS — Framework HAMILTON • Bases Auditadas: IBGE (Censo 2022 / Agro 2017 / PEVS & PPM 2025) | "
            f"MapBiomas Col. 11 | SFB/IFN-CE | INMET | IPECE          Slide {num} de {total_slides}"
        )
        p.font.name = "Arial"
        p.font.size = Pt(8.5)
        p.font.color.rgb = COLOR_MUTED

    def add_card(slide, left, top, width, height, bg=COLOR_CARD, border=COLOR_CARD_BORDER):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
        card.fill.solid()
        card.fill.fore_color.rgb = bg
        card.line.color.rgb = border
        card.line.width = Pt(1.1)
        return card

    def add_bullets(slide, left, top, width, height, heading: str, heading_color, bullets: list[str], body_size=11.5):
        tb = slide.shapes.add_textbox(left, top, width, height)
        tf = tb.text_frame
        tf.word_wrap = True
        tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0

        p0 = tf.paragraphs[0]
        p0.text = heading
        p0.font.name = "Arial"
        p0.font.size = Pt(14.5)
        p0.font.bold = True
        p0.font.color.rgb = heading_color
        p0.space_after = Pt(8)

        for b in bullets:
            p = tf.add_paragraph()
            p.text = f"• {b}"
            p.font.name = "Arial"
            p.font.size = Pt(body_size)
            p.font.color.rgb = COLOR_EARTH
            p.space_after = Pt(6)

    def add_figure_slide(
        slide_num: int,
        category: str,
        title: str,
        fig_name: str,
        takeaways: list[tuple[str, str, RGBColor]],
    ):
        sl = prs.slides.add_slide(blank_layout)
        set_bg(sl)
        add_header(sl, title, category)
        add_footer(sl, slide_num)

        # Card da figura em alta resolução (300 DPI)
        add_card(sl, Inches(0.65), Inches(1.36), Inches(12.03), Inches(4.52))
        fig_path = FIG_DIR / fig_name
        if fig_path.exists():
            pic = sl.shapes.add_picture(str(fig_path), Inches(0.80), Inches(1.44), height=Inches(4.36))
            pic.left = int((prs.slide_width - pic.width) / 2)

        # 3 mini-cards de leitura executiva na base
        w_card = 3.85
        gap = 0.24
        for idx, (k_title, k_desc, k_col) in enumerate(takeaways):
            x = Inches(0.65 + idx * (w_card + gap))
            add_card(sl, x, Inches(5.98), Inches(w_card), Inches(0.98))
            tb = sl.shapes.add_textbox(x + Inches(0.14), Inches(6.05), Inches(w_card - 0.28), Inches(0.86))
            tf = tb.text_frame
            tf.word_wrap = True
            tf.margin_left = tf.margin_top = tf.margin_right = tf.margin_bottom = 0
            p = tf.paragraphs[0]
            p.text = k_title
            p.font.name = "Arial"
            p.font.size = Pt(10.5)
            p.font.bold = True
            p.font.color.rgb = k_col
            p.space_after = Pt(2)
            p2 = tf.add_paragraph()
            p2.text = k_desc
            p2.font.name = "Arial"
            p2.font.size = Pt(9.2)
            p2.font.color.rgb = COLOR_EARTH

    # =========================================================================
    # SLIDE 1: CAPA EXECUTIVA
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)
    set_bg(s1, COLOR_BG)
    add_card(s1, Inches(0.65), Inches(0.65), Inches(12.03), Inches(6.20), bg=COLOR_FOREST, border=COLOR_PRIMARY)

    tb = s1.shapes.add_textbox(Inches(1.25), Inches(1.15), Inches(10.8), Inches(4.4))
    tf = tb.text_frame
    tf.word_wrap = True

    p0 = tf.paragraphs[0]
    p0.text = "FRAMEWORK HAMILTON • SEMIÁRIDO CEARENSE (BIOMA CAATINGA)"
    p0.font.name = "Arial"
    p0.font.size = Pt(11.5)
    p0.font.bold = True
    p0.font.color.rgb = COLOR_ACCENT
    p0.space_after = Pt(16)

    p1 = tf.add_paragraph()
    p1.text = "PITS — Plataforma de Inteligência\nTerritorial Socioenergética"
    p1.font.name = "Arial"
    p1.font.size = Pt(34)
    p1.font.bold = True
    p1.font.color.rgb = RGBColor(255, 255, 255)
    p1.space_after = Pt(14)

    p2 = tf.add_paragraph()
    p2.text = (
        "Integração Comunidade–Biomassa, Simulação Bioenergética (Biogás & Biomassa Sólida), "
        "Sensibilidade Global OCDE/JRC, Fronteira de Pareto e Inteligência Geoespacial (LISA & Corredores)."
    )
    p2.font.name = "Arial"
    p2.font.size = Pt(14.5)
    p2.font.color.rgb = RGBColor(224, 222, 215)
    p2.space_after = Pt(26)

    # Faixa de 4 KPIs reais auditados na capa
    kpis_capa = [
        (f"{metrics['n_municipios']} Municípios", "Piloto auditados no Ceará"),
        (f"{metrics['total_pop']:,.0f}".replace(",", "."), "Habitantes (IBGE Censo 2022)"),
        (f"{metrics['total_pel_gwh']:.0f} GWh/ano", "PEL PMFS sustentável (MapBiomas)"),
        (f"{metrics['total_ch4_mm3']:.2f} M Nm³/ano", "Potencial teórico CH₄ (PPM 15%)"),
    ]
    for idx, (val, lbl) in enumerate(kpis_capa):
        x = Inches(1.25 + idx * 2.75)
        add_card(s1, x, Inches(5.25), Inches(2.55), Inches(1.12), bg=RGBColor(42, 78, 64), border=COLOR_ACCENT)
        tk = s1.shapes.add_textbox(x + Inches(0.14), Inches(5.36), Inches(2.27), Inches(0.90))
        tfk = tk.text_frame
        tfk.word_wrap = True
        pk1 = tfk.paragraphs[0]
        pk1.text = val
        pk1.font.name = "Arial"
        pk1.font.size = Pt(16)
        pk1.font.bold = True
        pk1.font.color.rgb = RGBColor(255, 255, 255)
        pk2 = tfk.add_paragraph()
        pk2.text = lbl
        pk2.font.name = "Arial"
        pk2.font.size = Pt(9.2)
        pk2.font.color.rgb = RGBColor(210, 224, 216)

    # =========================================================================
    # SLIDE 2: PROBLEMA, SOLUÇÃO E VALOR DECISÓRIO
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    set_bg(s2)
    add_header(s2, "Tese de Valor: Decisão Socioenergética Baseada em Evidência Auditada")
    add_footer(s2, 2)

    cols_s2 = [
        (
            "1. O Paradoxo do Semiárido",
            COLOR_ALERT,
            [
                "A Caatinga concentra elevada densidade rural semiárida com forte dependência de lenha sem manejo.",
                "Políticas energéticas e sociais costumam operar isoladas, subutilizando sinergias entre biomassa sustentável, pecuária e saneamento.",
                "Ausência de ferramentas auditáveis eleva o risco técnico na alocação de fomento e crédito climático.",
            ],
        ),
        (
            "2. A Arquitetura PITS",
            COLOR_SECONDARY,
            [
                "Cruza Potencial Energético Local (PEL) e Vulnerabilidade Social Climática (IVS*) em lente dupla (Prontidão e Inclusão).",
                "Incorpora 3 motores satélites (ΔIPSE = 0): Bioenergia/Biogás, Sensibilidade OCDE/JRC + Pareto, e Estatística Espacial (Moran/LISA).",
                "Explicabilidade integral: cada indicador apresenta fórmula, fonte, ano, limitações e botão 'Entenda'.",
            ],
        ),
        (
            "3. Impacto para Tomadores de Decisão",
            COLOR_HYDRO,
            [
                "Priorização territorial defensável sob perturbações de pesos e clima (Spearman médio > 0,95).",
                "Simulação multiobjetivo em 10 anos antes do desembolso (Fronteira de Pareto).",
                "Alinhamento rastreável aos ODS 7 (Energia Limpa), 10 (Inclusão), 13 (Clima) e 15 (Vida Terrestre).",
            ],
        ),
    ]
    for idx, (h, c, bs) in enumerate(cols_s2):
        x = Inches(0.65 + idx * 4.10)
        add_card(s2, x, Inches(1.48), Inches(3.84), Inches(5.32))
        add_bullets(s2, x + Inches(0.22), Inches(1.70), Inches(3.40), Inches(4.90), h, c, bs, body_size=11.5)

    # =========================================================================
    # SLIDE 3: ZERO DADOS INVENTADOS & RASTREABILIDADE SHA-256
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    set_bg(s3)
    add_header(s3, "Rigor Científico: 'Zero Dados Inventados' e Proveniência Criptográfica")
    add_footer(s3, 3)

    add_card(s3, Inches(0.65), Inches(1.45), Inches(7.75), Inches(5.38))
    add_bullets(
        s3,
        Inches(0.90),
        Inches(1.68),
        Inches(7.25),
        Inches(4.95),
        "Bases Primárias Oficiais Integradas (data/MANIFEST.json com SHA-256)",
        COLOR_FOREST,
        [
            "IBGE Censo Demográfico 2022 (T4714, 6803, 6806, 6892, 10299): população, área, carências de água, esgoto, lixo e déficit de rendimento mediano.",
            "IBGE Censo Agropecuário 2017 (T6881 & Práticas): SAFs, ATER, associativismo, manejo florestal e energia solar rural.",
            "IBGE PEVS 2025 (T289), PPM 2025 (T3939) e PIB (T5938): extração de lenha, efetivos pecuários e VAB/PIB municipal.",
            "MapBiomas Brasil Col. 11 (1985–2025) & Alerta v2 (SAD-Caatinga): série de 40 anos de vegetação nativa e alertas validados.",
            "SFB / IFN-CE & RMFC (Gariglio et al., 2010; Sampaio & Silva, 2005): estoques de biomassa e produtividade sustentável PMFS.",
            "INMET (Normais N208 1991–2020 & BDMEP 2024) e IPECE/SEMA-CE (IQM 2026): chuva com critério WMO ≥ 80% e ICMS Socioambiental.",
        ],
        body_size=11.0,
    )

    add_card(s3, Inches(8.62), Inches(1.45), Inches(4.06), Inches(5.38), bg=RGBColor(238, 245, 241), border=COLOR_SECONDARY)
    add_bullets(
        s3,
        Inches(8.84),
        Inches(1.68),
        Inches(3.62),
        Inches(4.95),
        "Guardrails Invioláveis da PITS",
        COLOR_SECONDARY,
        [
            "Lacunas empíricas permanecem 'null' e aparecem como 'Dados indisponíveis' (ex.: biodigestores instalados e séries INMET < 80%).",
            "Neutralidade estrita (ΔIPSE = 0): módulos satélites (H₂, Bioenergia, Sensibilidade, LISA) nunca alteram o IPSE oficial.",
            "Separação física: área de Caatinga nativa jamais é aplicada a cultivos exóticos ou palma forrageira.",
            "Zero estimativas econômicas especulativas na v1 (sem CAPEX, OPEX ou payback inventados).",
        ],
        body_size=10.8,
    )

    # =========================================================================
    # SLIDE 4: MOTOR MATEMÁTICO IPSE (LENTE DUPLA)
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    set_bg(s4)
    add_header(s4, "Motor Matemático do IPSE: Lente Dupla e Calibração Biofísica")
    add_footer(s4, 4)

    add_card(s4, Inches(0.65), Inches(1.42), Inches(12.03), Inches(1.22), bg=RGBColor(240, 234, 223), border=COLOR_PRIMARY)
    tb = s4.shapes.add_textbox(Inches(0.90), Inches(1.54), Inches(11.5), Inches(0.98))
    tf = tb.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "EQUAÇÕES CENTRAIS DO MODELO (docs/MODELO.md — Verificadas Simbolicamente):"
    p.font.name = "Arial"
    p.font.size = Pt(10.5)
    p.font.bold = True
    p.font.color.rgb = COLOR_PRIMARY
    p2 = tf.add_paragraph()
    p2.text = "PEL = A_i · f_i · Y_i · PCI · η    |    IVS* = max(IVS · (1 + δ_seca), 0,05)    |    Prontidão = PEL / IVS*    |    Inclusão = PEL × IVS*"
    p2.font.name = "Arial"
    p2.font.size = Pt(15.5)
    p2.font.bold = True
    p2.font.color.rgb = COLOR_EARTH

    cards_s4 = [
        (
            "PEL — Regime PMFS vs. Teto",
            COLOR_SECONDARY,
            [
                "Padrão realista (PMFS Caatinga): f_i = 0,20, Y_i = 2,1 t/ha/ano, PCI = 16,5 GJ/t, η = 0,25.",
                "Preset opcional 'Floresta Energética' (Y_i = 10 t/ha/ano, f_i = 1,0) para sensibilidade de fronteira.",
                "Unidade auditada: GJ/ano e MWh/ano (1 MWh = 3,6 GJ).",
            ],
        ),
        (
            "IVS — 4 Carências Reais (Censo 2022)",
            COLOR_ALERT,
            [
                "C1: Domicílios sem rede de água; C2: Esgotamento inadequado; C3: Lixo sem coleta; C4: Déficit de rendimento mediano vs. SM.",
                "Direcionalidade explícita: maior IVS = maior vulnerabilidade social.",
                "Critério WMO (≥ 80% de completude horária INMET) antes de ativar δ_seca.",
            ],
        ),
        (
            "Lente Dupla & 4 Quadrantes",
            COLOR_HYDRO,
            [
                "Prontidão (PEL / IVS*): destaca territórios com maior oferta relativa por unidade de carência.",
                "Inclusão (PEL × IVS*): prioriza onde alta oferta bioenergética coincide com alta urgência social.",
                "Quadrantes por medianas de PEL e IVS evitam colapso de prioridades em um único número.",
            ],
        ),
    ]
    for idx, (h, c, bs) in enumerate(cards_s4):
        x = Inches(0.65 + idx * 4.10)
        add_card(s4, x, Inches(2.86), Inches(3.84), Inches(3.96))
        add_bullets(s4, x + Inches(0.20), Inches(3.08), Inches(3.44), Inches(3.60), h, c, bs, body_size=11.0)

    # =========================================================================
    # SLIDE 5: FIGURA 1 — QUADRANTES & ROBUSTEZ OCDE/JRC
    # =========================================================================
    add_figure_slide(
        5,
        "DIAGNÓSTICO & SENSIBILIDADE GLOBAL (OCDE/JRC 2008 & SOBOL)",
        "10 Municípios-Piloto: Quadrantes Territoriais e Robustez de Ranking (5.000 MC)",
        "fig1_ipse_quadrantes_sensibilidade.png",
        [
            ("Alta Robustez Estrutural", "Spearman médio ρ̄ = 0,953 (P5 = 0,842) sob 5.000 combinações de pesos Dirichlet, biofísica e seca.", COLOR_HYDRO),
            ("Líderes por Lente", "Prontidão: Sobral e Crateús (alto PEL, menor IVS). Inclusão Social: Canindé e Tauá (alto PEL + alto IVS).", COLOR_SECONDARY),
            ("Decomposição Sobol (S_T)", "f_i e Y_i explicam a maior fração da variância absoluta, guiando coletas florestais prioritárias em campo.", COLOR_PRIMARY),
        ],
    )

    # =========================================================================
    # SLIDE 6: MÓDULOS I & II — BIOFÍSICO E HIDROGÊNIO RENOVÁVEL
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    set_bg(s6)
    add_header(s6, "Módulos I e II: Base Biofísica da Caatinga e Rotas de Hidrogênio (H₂)")
    add_footer(s6, 6)

    add_card(s6, Inches(0.65), Inches(1.48), Inches(5.88), Inches(5.32))
    add_bullets(
        s6,
        Inches(0.90),
        Inches(1.70),
        Inches(5.38),
        Inches(4.90),
        "Módulo I — Biofísico-Ecológico & Clima",
        COLOR_SECONDARY,
        [
            f"Vegetação nativa monitorada (2025): {metrics['total_nativa_ha']:,.0f} ha nos 10 municípios-piloto (série histórica 1985–2025 MapBiomas Col. 11).".replace(",", "."),
            "Estoques de biomassa aérea georreferenciados pelo SFB / IFN-CE e alometrias da Caatinga (Sampaio & Silva, 2005).",
            "Alertas de desmatamento validados (SAD-Caatinga / MapBiomas Alerta v2) sobre malhas oficiais do IBGE.",
            "Integração climática INMET: Normais Climatológicas 1991–2020 (N208) e validação WMO (≥ 80%) na série horária 2024.",
            "Conformidade florestal: referência explícita à Reserva Legal (20% por imóvel, Lei nº 12.651/2012, art. 12, II).",
        ],
        body_size=11.2,
    )

    add_card(s6, Inches(6.80), Inches(1.48), Inches(5.88), Inches(5.32))
    add_bullets(
        s6,
        Inches(7.05),
        Inches(1.70),
        Inches(5.38),
        Inches(4.90),
        "Módulo II — Integração Produtiva & Hidrogênio (H₂)",
        COLOR_HYDRO,
        [
            "Rota A (Gaseificação + WGS): teto estequiométrico rigoroso CH_mO_n (0,145–0,155 kg H₂/kg biomassa seca); 6 espécies auditadas (49 parâmetros em CSV).",
            "Rota B (Reforma a Vapor de Biogás + PSA): teto de 4 mol H₂/mol CH₄ sobre rebanhos oficiais IBGE PPM (IPCC 2019), com separação estrita de biodigestores instalados (null).",
            "Guardrail Hídrico: balanço mínimo estequiométrico de água WGS (8,936 kg H₂O/kg H₂) obrigatório em contexto semiárido.",
            "Bandas Conservador / Típico / Otimista sempre acompanhadas do aviso de potencial teórico-tecnológico.",
        ],
        body_size=11.2,
    )

    # =========================================================================
    # SLIDE 7: FIGURA 2 — SIMULADOR BIOENERGÉTICO (BIOGÁS & BIOMASSA)
    # =========================================================================
    add_figure_slide(
        7,
        "NOVO MÓDULO DEDICADO (/bioenergia) — BALANÇO FÍSICO & ENERGÉTICO",
        "Simulador Bioenergético: Biogás (Escala Municipal & Local) e Biomassa Sólida",
        "fig2_bioenergia_biogas_ppm.png",
        [
            ("Dois Modos Operacionais", "Escala Municipal (IBGE PPM oficial) e Escala Local editável (Propriedade Familiar, Assentamento ou Cooperativa).", COLOR_SECONDARY),
            ("Rotas Alternativas (Não Somar)", "Elétrica Otto (η=33%), Térmica (GLP P13 / lenha poupada) ou Biometano (Res. ANP 886/2022) + dimensionamento de biodigestor e água.", COLOR_HYDRO),
            ("31 Parâmetros Auditados", "Catálogo próprio com DOI/URL (IPCC 2019, ASABE, CIBiogás, IEA Task 33/37, EPE). Foco físico rigoroso sem custos especulativos.", COLOR_PRIMARY),
        ],
    )

    # =========================================================================
    # SLIDE 8: FIGURA 3 — INTELIGÊNCIA GEOESPACIAL (LISA & CORREDORES)
    # =========================================================================
    add_figure_slide(
        8,
        "INTELIGÊNCIA GEOESPACIAL — MALHAS OFICIAIS IBGE & VALIDAÇÃO PYSAL",
        "Clusters LISA (Moran's I) e 11 Corredores Bioenergéticos Cooperativos (≤ 120 km)",
        "fig3_geoespacial_lisa_corredores.png",
        [
            ("Validação Cruzada PySAL", "Identidade exata de Anselin (1/n)ΣI_i = I verificada contra PySAL em projeção SIRGAS 2000 UTM 24S (EPSG:31984).", COLOR_HYDRO),
            ("Corredores Prioritários", "Crato ↔ Juazeiro do Norte (23,2 km), Canindé ↔ Quixadá (81,5 km), Iguatu ↔ Senador Pompeu (87,3 km) e Quixadá ↔ S. Pompeu (88,7 km).", COLOR_SECONDARY),
            ("Honestidade Amostral (n = 10)", "Declaração explícita de amostra exploratória com pseudo-p determinístico (999 perm.) no mapa interativo e no Comparador.", COLOR_PRIMARY),
        ],
    )

    # =========================================================================
    # SLIDE 9: FIGURA 4 — OTIMIZADOR MULTIOBJETIVO (FRONTEIRA DE PARETO)
    # =========================================================================
    add_figure_slide(
        9,
        "SIMULADOR FÍSICO 10 ANOS (/simulador) — OTIMIZAÇÃO MULTIOBJETIVO",
        "Fronteira de Pareto (ΔPEL × −ΔIVS): Contrastes Territoriais e Aplicação 1-Clique",
        "fig4_fronteira_pareto_simulador.png",
        [
            ("Separação Mata vs. SAF", "Restauração amplia área nativa PMFS; novos SAFs somam produção dedicada (10 t/ha/ano) respeitando limites territoriais.", COLOR_SECONDARY),
            ("3 Portfólios Não-Dominados", "Equilibrado (Ponto Joelho), Máximo Ganho Bioenergético e Máxima Inclusão Social aplicáveis aos sliders em 1 clique.", COLOR_HYDRO),
            ("Contraste Sertão vs. Cariri", "Quixadá combina ganho florestal e redução de até 15 p.p. no IVS; Juazeiro do Norte demonstra viabilidade via SAFs e inclusão urbana.", COLOR_PRIMARY),
        ],
    )

    # =========================================================================
    # SLIDE 10: MÓDULOS III & IV — GOVERNANÇA PARTICIPATIVA & MRV
    # =========================================================================
    s10 = prs.slides.add_slide(blank_layout)
    set_bg(s10)
    add_header(s10, "Módulos III e IV: Governança Participativa (Ostrom) e MRV Contínuo")
    add_footer(s10, 10)

    pillars_s10 = [
        (
            "8 Princípios de Elinor Ostrom",
            COLOR_PRIMARY,
            [
                "Checklist institucional interativo por município para governança de bens comuns (Ostrom, 1990).",
                "Avalia limites claros, regras locais, monitoramento comunitário, sanções graduadas e resolução de conflitos.",
                "Reduz o risco de abandono social após a implantação de infraestrutura bioenergética.",
            ],
        ),
        (
            "Acordos & PSA (Lei 14.119/2021)",
            COLOR_SECONDARY,
            [
                "Cadastro offline-first de acordos comunitários de manejo e contratos de Pagamento por Serviços Ambientais (PNPSA).",
                "Sem percentuais ou valores fictícios: estado vazio explícito até inserção de registros locais.",
                "Backup e restauração completos em JSON com sincronização imediata aos relatórios PDF/CSV.",
            ],
        ),
        (
            "MRV Satélite × Campo",
            COLOR_HYDRO,
            [
                "Cruza alertas de satélite (MapBiomas Alerta) e indicadores oficiais com vistorias participativas registradas no território.",
                "Painel dinâmico de proveniência lê diretamente data/MANIFEST.json com status de auditoria de cada órgão.",
                "Pronto para evolução futura com autenticação multiusuário em campo.",
            ],
        ),
    ]
    for idx, (h, c, bs) in enumerate(pillars_s10):
        x = Inches(0.65 + idx * 4.10)
        add_card(s10, x, Inches(1.48), Inches(3.84), Inches(5.32))
        add_bullets(s10, x + Inches(0.20), Inches(1.70), Inches(3.44), Inches(4.90), h, c, bs, body_size=11.2)

    # =========================================================================
    # SLIDE 11: ECOSSISTEMA DE ENTREGÁVEIS & QUALIDADE VERIFICADA
    # =========================================================================
    s11 = prs.slides.add_slide(blank_layout)
    set_bg(s11)
    add_header(s11, "Ecossistema de Entregáveis e Verificação Técnica Automatizada")
    add_footer(s11, 11)

    deliverables = [
        ("1. Aplicação Web PWA (React + TypeScript)", "11 rotas funcionais (Dashboard, Módulos I–IV, IPSE, Simulador, Bioenergia, Comparador, Relatórios, Glossário), modo offline-first e tema claro/escuro."),
        ("2. Dossiês PDF & CSV Municipais", "Exportação direta por município com 5 seções técnicas (incluindo síntese de Biogás/Biomassa), metadados do regime ativo e rastreabilidade MANIFEST."),
        ("3. Planilha Auditável (.xlsx com Fórmulas Vivas)", "docs/PITS_Auditoria_Tecnica.xlsx: 5 abas e 219 fórmulas Excel dinâmicas referenciando parâmetros auditados (zero valores calculados fixos)."),
        ("4. Figuras Científicas 300 DPI + PDF Vetorial", "4 figuras multipainel (docs/figures/) com paleta Okabe-Ito acessível, fontes Type 42 incorporadas e manifesto JSON de proveniência."),
        ("5. Relatórios Técnicos Reprodutíveis (Python)", "Scripts auditáveis de sensibilidade (5.000 MC + Sobol), estatística espacial (PySAL/GeoJSON) e balanço bioenergético."),
        ("6. Suíte de Testes & Guardrails Automatizados", "85 testes automatizados (Vitest) cobrindo equações IPSE, H₂, Bioenergia, Sensibilidade, Geoespacial, UI e guardrails de integridade científica."),
    ]
    for i, (t, d) in enumerate(deliverables):
        col = i % 2
        row = i // 2
        l = Inches(0.65 + col * 6.14)
        tp = Inches(1.48 + row * 1.82)
        add_card(s11, l, tp, Inches(5.88), Inches(1.62))
        tb = s11.shapes.add_textbox(l + Inches(0.20), tp + Inches(0.16), Inches(5.48), Inches(1.32))
        tf = tb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = t
        p.font.name = "Arial"
        p.font.size = Pt(12.5)
        p.font.bold = True
        p.font.color.rgb = COLOR_FOREST if col == 0 else COLOR_PRIMARY
        p.space_after = Pt(4)
        p2 = tf.add_paragraph()
        p2.text = d
        p2.font.name = "Arial"
        p2.font.size = Pt(10.5)
        p2.font.color.rgb = COLOR_EARTH

    # =========================================================================
    # SLIDE 12: ESCALABILIDADE & PRÓXIMOS PASSOS
    # =========================================================================
    s12 = prs.slides.add_slide(blank_layout)
    set_bg(s12)
    add_header(s12, "Escalabilidade Territorial e Próximas Fases de Evolução")
    add_footer(s12, 12)

    next_steps = [
        (
            "Escala Estadual e Regional",
            COLOR_FOREST,
            [
                "Pipeline 100% baseado em APIs/bases nacionais (IBGE SIDRA, MapBiomas, INMET, SFB).",
                "Expansão direta dos 10 municípios-piloto para os 184 municípios do Ceará e todo o Semiárido Brasileiro.",
                "Base GeoJSON pronta para análises em QGIS, GeoPandas e sistemas estaduais de planejamento.",
            ],
        ),
        (
            "Acoplamento de Dados Primários",
            COLOR_HYDRO,
            [
                "Integração progressiva de cadastros reais de biodigestores, planos de manejo (PMFS) e acordos comunitários.",
                "Calibração experimental de coeficientes locais de biomassa e biogás à medida que medições de campo sejam publicadas.",
                "Manutenção permanente da regra de transparência (dado empírico separado de potencial teórico).",
            ],
        ),
        (
            "Prontidão para Artigos & Fomento",
            COLOR_PRIMARY,
            [
                "Pacote completo pronto para submissão científica (figuras 300 DPI/PDF, docs/MODELO*.md, análise OCDE/JRC e PySAL).",
                "Ferramenta demonstrável ao vivo no navegador para gestores municipais, cooperativas e agências de fomento.",
                "Código aberto, testado e reprodutível de ponta a ponta.",
            ],
        ),
    ]
    for idx, (h, c, bs) in enumerate(next_steps):
        x = Inches(0.65 + idx * 4.10)
        add_card(s12, x, Inches(1.48), Inches(3.84), Inches(5.32))
        add_bullets(s12, x + Inches(0.20), Inches(1.70), Inches(3.44), Inches(4.90), h, c, bs, body_size=11.3)

    prs.save(str(output_path))
    print(f"Presentation saved successfully to: {output_path} ({output_path.stat().st_size / 1024:.1f} KB, {len(prs.slides)} slides)")


if __name__ == "__main__":
    create_presentation(OUT_PPTX)
