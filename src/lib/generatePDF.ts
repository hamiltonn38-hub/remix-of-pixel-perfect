import type { jsPDF as JsPDFClass } from "jspdf";
import type { MunicipioPits } from "@/data/municipiosData";

type JsPdfWithAutoTable = JsPDFClass & { lastAutoTable?: { finalY: number } };
import {
  gjToMwh,
  REGIMES_PEL,
  DEFAULT_LITERATURA_PARAMS,
  type RegimePEL,
  type LenteAnalitica,
  type LiteraturaParams,
} from "@/lib/calcPits";
import {
  calcSimulacaoBiogas,
  calcSimulacaoBiomassaSolida,
  CONSTANTES_BIOENERGIA,
} from "@/lib/calcBioenergia";
import type { DiagnosticoMunicipal } from "@/lib/diagnostico";
import type {
  AcordoManejoItem,
  ContratoPsaItem,
  RegistroCampoItem,
} from "@/context/PitsContext";

const COR_PRIMARIA: [number, number, number] = [139, 94, 60];
const COR_SECUNDARIA: [number, number, number] = [74, 124, 89];
const COR_TEXTO: [number, number, number] = [44, 36, 22];
const COR_CINZA: [number, number, number] = [100, 100, 100];

export interface RelatorioContextoExtra {
  regimePEL?: RegimePEL;
  lenteAnalitica?: LenteAnalitica;
  litParams?: LiteraturaParams;
  diagnostico?: DiagnosticoMunicipal;
  acordos?: AcordoManejoItem[];
  psaContratos?: ContratoPsaItem[];
  registrosCampo?: RegistroCampoItem[];
}

function classificarPadrao(v: number, baixo = 0.3, medio = 0.6) {
  return v < baixo ? "Baixo" : v < medio ? "Moderado" : "Alto";
}

function classificarIVS(ivs: number) {
  if (ivs < 0.25) return "Baixa (Favorável)";
  if (ivs <= 0.45) return "Moderada";
  return "Alta (Crítica)";
}

export async function generateRelatorioPDF(
  m: MunicipioPits,
  extra: RelatorioContextoExtra = {}
): Promise<void> {
  try {
    const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
      import("jspdf"),
      import("jspdf-autotable"),
    ]);
    const doc = new jsPDF() as JsPdfWithAutoTable;
    const w = doc.internal.pageSize.getWidth();
    let y = 20;

    const regime = extra.regimePEL ?? "caatinga_pmfs";
    const lente = extra.lenteAnalitica ?? "prontidao";
    const acordosMun = (extra.acordos ?? []).filter((a) => a.municipio === m.municipio);
    const psaMun = (extra.psaContratos ?? []).filter((p) => p.municipio === m.municipio);
    const registrosMun = (extra.registrosCampo ?? []).filter((r) => r.municipio === m.municipio);

    const now = new Date();
    const isS1 = now.getMonth() < 6;
    const periodoSemestre = isS1
      ? `1º Semestre de ${now.getFullYear()} (01/01/${now.getFullYear()} a 30/06/${now.getFullYear()})`
      : `2º Semestre de ${now.getFullYear()} (01/07/${now.getFullYear()} a 31/12/${now.getFullYear()})`;

    // Cabeçalho
    doc.setFontSize(15);
    doc.setTextColor(...COR_PRIMARIA);
    doc.text("Plataforma de Inteligência Territorial Socioenergética (PITS)", w / 2, y, { align: "center" });

    y += 7;
    doc.setFontSize(8.5);
    doc.setTextColor(...COR_CINZA);
    doc.text(
      `Relatório Técnico Semestral — ${periodoSemestre} • Gerado em ${now.toLocaleDateString("pt-BR")}`,
      w / 2,
      y,
      { align: "center" }
    );

    y += 8;
    doc.setDrawColor(...COR_PRIMARIA);
    doc.setLineWidth(0.5);
    doc.line(14, y, w - 14, y);
    y += 8;

    // Município
    doc.setFontSize(13);
    doc.setTextColor(...COR_TEXTO);
    doc.text(`${m.municipio} — ${m.estado} (Código IBGE: ${m.codigoIBGE})`, 14, y);
    y += 6;

    doc.setFontSize(8.5);
    doc.setTextColor(...COR_CINZA);
    doc.text(
      `Área: ${m.area_km2.toLocaleString("pt-BR")} km²  |  População: ${m.populacao.toLocaleString("pt-BR")} hab.  |  Regime: ${REGIMES_PEL[regime].shortLabel}  |  Lente: ${lente === "inclusao" ? "Inclusão (PEL × IVS*)" : "Prontidão (PEL ÷ IVS*)"}`,
      14,
      y
    );
    y += 9;

    // 1. Diagnóstico Executivo
    doc.setFontSize(11);
    doc.setTextColor(...COR_TEXTO);
    doc.text("1. Diagnóstico Socioenergético e Quadrante de Planejamento", 14, y);
    y += 5;

    doc.setFontSize(8.5);
    doc.setTextColor(...COR_CINZA);
    const pelMwh = gjToMwh(m.PEL);
    const diagTexto =
      extra.diagnostico?.resumoExecutivo ??
      `O município de ${m.municipio} apresenta PEL de ${pelMwh.toLocaleString("pt-BR")} MWh/ano (${(m.PEL / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 0 })}k GJ/ano) sobre ${m.area_nativa_ha.toLocaleString("pt-BR")} ha nativos, IVS de ${m.IVS.toFixed(4)} e integra o quadrante "${m.quadrante.titulo}".`;
    const linhas = doc.splitTextToSize(diagTexto, w - 28);
    doc.text(linhas, 14, y);
    y += linhas.length * 4.5 + 6;

    // 2. Tabela do Modelo e Indicadores
    doc.setFontSize(11);
    doc.setTextColor(...COR_TEXTO);
    doc.text("2. Variáveis do Modelo e Indicadores de Apoio Setorial", 14, y);
    y += 2;

    autoTable(doc, {
      startY: y,
      head: [["Variável / Indicador", "Sigla", "Valor", "Classificação / Unidade", "Fonte Oficial (MANIFEST)"]],
      body: [
        ["IPSE Prontidão (PEL / IVS*)", "IPSE_norm", m.IPSE_norm.toFixed(3), classificarPadrao(m.IPSE_norm), "PITS / Eq. 6 (Min-Max)"],
        ["IPSE Inclusão (PEL × IVS*)", "IPSE_incl", m.IPSE_inclusao_norm.toFixed(3), classificarPadrao(m.IPSE_inclusao_norm), "PITS / Lente Inclusão (Min-Max)"],
        ["Potencial Energético Local", "PEL", `${pelMwh.toLocaleString("pt-BR", { maximumFractionDigits: 0 })} MWh/ano`, `${(m.PEL / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 0 })}k GJ/ano`, "MapBiomas Col. 11 + Regime PEL"],
        ["Índice de Vulnerabilidade Social", "IVS", m.IVS.toFixed(4), classificarIVS(m.IVS), "IBGE Censo 2022 (T6803, 6806, 6892, 10299)"],
        ["Cobertura Nativa (Apoio)", "IB", m.IB.toFixed(2), `${m.cobertura_nativa_pct}%`, "MapBiomas Col. 11 (2025)"],
        ["Práticas Agroecológicas e Solar", "IIE", m.IIE.toFixed(2), classificarPadrao(m.IIE), "IBGE Censo Agro 2017 (equiponderado)"],
        ["Resíduos e Associativismo", "IGL", m.IGL.toFixed(2), classificarPadrao(m.IGL), "IPECE IQM 2026 + Censo Agro 2017"],
      ],
      theme: "grid",
      headStyles: { fillColor: COR_PRIMARIA, textColor: 255, fontSize: 8 },
      styles: { fontSize: 8 },
      margin: { left: 14, right: 14 },
    });

    y = (doc.lastAutoTable?.finalY ?? y + 30) + 7;

    // 3. Dados Operacionais e Cadastros de Campo
    if (y > 215) {
      doc.addPage();
      y = 20;
    }
    doc.setFontSize(11);
    doc.setTextColor(...COR_TEXTO);
    doc.text("3. Dados Territoriais, Socioeconômicos e Cadastros de Campo", 14, y);
    y += 2;

    const precipStr =
      m.clima_2024_valida && m.precipitacao_anual_mm !== null
        ? `${m.precipitacao_anual_mm} mm em 2024 (${m.clima_2024_completude_pct}% válido)`
        : `Normal 1991–2020: ${m.clima_normal_mm ?? "N/D"} mm/ano (2024 incompleto: ${m.clima_2024_completude_pct}%)`;

    const acordosStr =
      acordosMun.length > 0
        ? `${acordosMun.length} acordo(s) — ${acordosMun.reduce((s, a) => s + a.areaHa, 0).toFixed(1)} ha`
        : "Sem registros — aguardando coleta de campo";
    const psaStr =
      psaMun.length > 0
        ? `${psaMun.length} projeto(s) — R$ ${psaMun.reduce((s, p) => s + p.recursoAnual, 0).toLocaleString("pt-BR")}/ano`
        : "Sem registros — aguardando coleta de campo";
    const regStr =
      registrosMun.length > 0
        ? `${registrosMun.length} vistoria(s) registrada(s)`
        : "Sem registros — aguardando coleta de campo";

    autoTable(doc, {
      startY: y,
      head: [["Indicador Operacional", "Valor", "Fonte Oficial (MANIFEST)"]],
      body: [
        ["Carências IVS (Água / Esgoto / Lixo / Renda)", `${(m.carencias.agua * 100).toFixed(1)}% / ${(m.carencias.esgoto * 100).toFixed(1)}% / ${(m.carencias.lixo * 100).toFixed(1)}% / ${(m.carencias.renda * 100).toFixed(1)}%`, "IBGE Censo 2022"],
        ["Rendimento Mediano (14+ anos) / PIB per capita", `R$ ${m.economia_ibge.rendimento_mediano_mensal_2022_brl.toLocaleString("pt-BR")}/mês | R$ ${m.economia_ibge.pib_per_capita_reais?.toLocaleString("pt-BR", { maximumFractionDigits: 0 }) ?? "—"}`, "IBGE T10299 & T5938"],
        ["Área de Vegetação Nativa (2025)", `${m.area_nativa_ha.toLocaleString("pt-BR")} ha (${m.cobertura_nativa_pct}%)`, "MapBiomas Brasil Col. 11"],
        ["Densidade de Biomassa Territorial", `${m.estoque_biomassa_t_ha} t/ha`, "SFB / IFN-CE"],
        ["SAFs e Assistência Técnica (ATER)", `${m.safs_pct}% SAFs | ${m.orientacao_tecnica_pct}% ATER`, "IBGE Censo Agro 2017"],
        ["Extração Vegetal de Lenha", `${m.lenha_pevs_m3_ano.toLocaleString("pt-BR")} m³/ano`, "IBGE PEVS 2025 (T289)"],
        ["Efetivo Pecuário (Bov / Ov / Cap / Suí)", `${m.pecuaria_ppm.bovino.toLocaleString("pt-BR")} / ${m.pecuaria_ppm.ovino.toLocaleString("pt-BR")} / ${m.pecuaria_ppm.caprino.toLocaleString("pt-BR")} / ${m.pecuaria_ppm.suino.toLocaleString("pt-BR")}`, `IBGE PPM ${m.pecuaria_ppm.ano} (T3939)`],
        ["Cota-Parte ICMS Resíduos (IQM)", `IQM ${m.iqm_residuos.toFixed(2)}`, "SEMA-CE / IPECE 2026"],
        ["Alertas de Desmatamento", `${m.alertas_desmatamento} alertas (${m.area_desmatamento_alertas_ha.toFixed(1)} ha)`, "MapBiomas Alerta (SAD-Caatinga)"],
        ["Regime Pluviométrico INMET", precipStr, "INMET Normais N208 & BDMEP 2024"],
        ["Acordos Comunitários de Manejo", acordosStr, acordosMun.length > 0 ? "Cadastro Participativo Local" : "Coleta de campo local (Regra 2c)"],
        ["Contratos de PSA Registrados", psaStr, psaMun.length > 0 ? "Cadastro Participativo Local" : "Coleta de campo local (Regra 2c)"],
        ["Monitoramento Participativo", regStr, registrosMun.length > 0 ? "Cadastro Participativo Local" : "Coleta de campo local (Regra 2c)"],
      ],
      theme: "striped",
      headStyles: { fillColor: COR_SECUNDARIA, textColor: 255, fontSize: 8 },
      styles: { fontSize: 7.5 },
      margin: { left: 14, right: 14 },
    });

    y = (doc.lastAutoTable?.finalY ?? y + 30) + 7;

    // 4. Potencial H2
    if (y > 210) {
      doc.addPage();
      y = 20;
    }
    doc.setFontSize(11);
    doc.setTextColor(...COR_TEXTO);
    doc.text("4. Potencial Teórico-Tecnológico de Hidrogênio (H2 de Biomassa)", 14, y);
    y += 4;

    doc.setFontSize(7.5);
    doc.setTextColor(...COR_CINZA);
    const avisoH2 =
      "Aviso Metodológico Obrigatório: Potencial teórico-tecnológico. Não é projeto de engenharia nem previsão de produção comercial. " +
      "Rota A calculada sobre vegetação nativa sob regime PMFS; Rota B (rebanhos PPM) reflete potencial teórico sem biodigestores instalados.";
    const linhasH2 = doc.splitTextToSize(avisoH2, w - 28);
    doc.text(linhasH2, 14, y);
    y += linhasH2.length * 3.8 + 2;

    const h2Data = m.h2_potencial.rotaA_gasificacao;
    autoTable(doc, {
      startY: y,
      head: [["Regime de Simulação (Rota A)", "Potencial Energético", "Produção H2", "Demanda Mín. Água", "TRL / Tecnologia"]],
      body: [
        ["Conservador", `${h2Data.min_mwh_ano.toLocaleString("pt-BR")} MWh/ano`, `${((h2Data.min_mwh_ano * 3600) / (120 * 1000)).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} t/ano`, `${((h2Data.min_mwh_ano * 3600 / 120) * 8.936 / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} m³/ano`, "TRL 7 (Gaseificação DFB)"],
        ["Típico (Referência)", `${h2Data.tipico_mwh_ano.toLocaleString("pt-BR")} MWh/ano`, `${h2Data.massa_h2_tipico_t_ano.toLocaleString("pt-BR")} t/ano`, `${h2Data.demanda_agua_tipico_m3_ano.toLocaleString("pt-BR")} m³/ano`, "TRL 7 (Gaseificação DFB)"],
        ["Otimista", `${h2Data.max_mwh_ano.toLocaleString("pt-BR")} MWh/ano`, `${((h2Data.max_mwh_ano * 3600) / (120 * 1000)).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} t/ano`, `${((h2Data.max_mwh_ano * 3600 / 120) * 8.936 / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} m³/ano`, "TRL 7 (Gaseificação DFB)"],
      ],
      theme: "grid",
      headStyles: { fillColor: [45, 106, 79], textColor: 255, fontSize: 7.5 },
      styles: { fontSize: 7.5 },
      margin: { left: 14, right: 14 },
    });

    y = (doc.lastAutoTable?.finalY ?? y + 30) + 7;

    // 5. Potencial Bioenergético & Biogás (Módulo Satélite — ΔIPSE = 0)
    if (y > 200) {
      doc.addPage();
      y = 20;
    }
    doc.setFontSize(11);
    doc.setTextColor(...COR_TEXTO);
    doc.text("5. Potencial Bioenergético & Biogás (Simulador Satélite — ΔIPSE = 0)", 14, y);
    y += 4;

    doc.setFontSize(7.5);
    doc.setTextColor(...COR_CINZA);
    const avisoBio =
      `Aviso Metodológico Obrigatório: ${CONSTANTES_BIOENERGIA.AVISO_METODOLOGICO} ` +
      "Rotas de uso final do biogás são alternativas sobre 100% do mesmo gás (não somar entre si). " +
      "Parâmetros municipais padrão: coleta 15%, eficiência biodigestor 65%, manejo base pasto seco (MCF 1,5%).";
    const linhasBio = doc.splitTextToSize(avisoBio, w - 28);
    doc.text(linhasBio, 14, y);
    y += linhasBio.length * 3.8 + 2;

    const litAtivo = extra.litParams ?? DEFAULT_LITERATURA_PARAMS;
    const bioMunicipal = calcSimulacaoBiogas({
      rebanho: m.pecuaria_ppm,
      incluirGalinaceos: false,
      fatorColeta: 0.15,
      eficienciaBiodigestor: 0.65,
      manejoBase: "pasto_seco",
    });
    const solidaMunicipal = calcSimulacaoBiomassaSolida({
      areaNativaHa: m.area_nativa_ha,
      fracaoManejo: litAtivo.f_i,
      produtividadeNativa: litAtivo.Y_i,
      areaSafHa: m.area_saf_ha,
      pciMJkg: litAtivo.PCI,
      tecnologiaId: "gasificacao_ice",
    });

    const bioRows: string[][] = bioMunicipal
      ? [
          [
            "Biogás Bruto & Dimensionamento",
            `${bioMunicipal.biogas_bruto_nm3_ano.tipico.toLocaleString("pt-BR")} Nm³/ano`,
            `V_útil: ${bioMunicipal.dimensionamento.volume_util_m3.toLocaleString("pt-BR")} m³ | Água: ${bioMunicipal.dimensionamento.demanda_agua_diluicao_m3_ano.toLocaleString("pt-BR")} m³/ano`,
            "IBGE PPM + IPCC 2019 / ASABE",
          ],
          [
            "Biogás — Rota 1: Eletricidade (Otto)",
            `${bioMunicipal.rotasUsoFinal.eletrica.geracao_mwh_ano.tipico.toLocaleString("pt-BR")} MWh/ano`,
            `Faixa ${bioMunicipal.rotasUsoFinal.eletrica.geracao_mwh_ano.min.toLocaleString("pt-BR")}–${bioMunicipal.rotasUsoFinal.eletrica.geracao_mwh_ano.max.toLocaleString("pt-BR")} MWh | ${bioMunicipal.rotasUsoFinal.eletrica.potencia_instalavel_kw.tipico.toLocaleString("pt-BR")} kW`,
            "CIBiogás / IEA Task 37",
          ],
          [
            "Biogás — Rota 2: Cogeração (CHP)",
            `${bioMunicipal.rotasUsoFinal.chp.energia_total_mwh_ano.tipico.toLocaleString("pt-BR")} MWh/ano`,
            `η_total ${bioMunicipal.rotasUsoFinal.chp.eficiencia_total_pct.tipico}% (≤ 85% 1ª Lei)`,
            "CIBiogás / IEA Task 37",
          ],
          [
            "Biogás — Rota 3: Térmica / Cocção",
            `${bioMunicipal.rotasUsoFinal.termica.botijoes_glp_p13_ano.tipico.toLocaleString("pt-BR")} P13/ano`,
            `Lenha poupada: ${bioMunicipal.rotasUsoFinal.termica.lenha_poupada_m3_ano.tipico.toLocaleString("pt-BR")} m³/ano`,
            "EPE BEN / IFN-CE",
          ],
          [
            "Biogás — Rota 4: Biometano (ANP 886)",
            `${bioMunicipal.rotasUsoFinal.biometano.volume_nm3_ano.tipico.toLocaleString("pt-BR")} Nm³/ano`,
            `Recuperação 90%–98% (Res. ANP 886/2022)`,
            "IEA Task 37 / ANP",
          ],
        ]
      : [["Biogás Municipal", "Dados indisponíveis", "Sem substrato pecuário elegível", "Regra 2c"]];

    if (solidaMunicipal) {
      bioRows.push([
        "Biomassa Sólida (Gaseificação + ICE)",
        `${solidaMunicipal.selecionada.geracao_eletrica_mwh_ano.tipico.toLocaleString("pt-BR")} MWh/ano`,
        `Potência: ${solidaMunicipal.selecionada.potencia_eletrica_kw.tipico.toLocaleString("pt-BR")} kW | ${solidaMunicipal.biomassa_total_seca_t_ano.toLocaleString("pt-BR")} t MS/ano`,
        "IEA Task 33 / IRENA",
      ]);
    }

    autoTable(doc, {
      startY: y,
      head: [["Rota / Indicador Bioenergético", "Típico", "Faixa / Detalhamento Físico", "Fonte Auditada"]],
      body: bioRows,
      theme: "grid",
      headStyles: { fillColor: COR_PRIMARIA, textColor: 255, fontSize: 7.5 },
      styles: { fontSize: 7.3 },
      margin: { left: 14, right: 14 },
    });

    y = (doc.lastAutoTable?.finalY ?? y + 30) + 7;

    // 6. Recomendações Prioritárias
    if (y > 235) {
      doc.addPage();
      y = 20;
    }
    doc.setFontSize(11);
    doc.setTextColor(...COR_TEXTO);
    doc.text("6. Prioridades de Planejamento Baseadas em Evidências", 14, y);
    y += 5;

    doc.setFontSize(8);
    doc.setTextColor(...COR_CINZA);

    const recs: string[] = extra.diagnostico?.prioridades.map(
      (p) => `• ${p.titulo}: ${p.impactoPlanejamento} (${p.baseLegalOuFonte})`
    ) ?? [
      `• Quadrante ${m.quadrante.titulo}: ${m.quadrante.acaoPlanejamento}`,
    ];

    for (const r of recs) {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      const rl = doc.splitTextToSize(r, w - 28);
      doc.text(rl, 14, y);
      y += rl.length * 4 + 1.5;
    }

    // Rodapé Oficial
    y += 5;
    if (y > 275) {
      doc.addPage();
      y = 20;
    }
    doc.setDrawColor(...COR_CINZA);
    doc.setLineWidth(0.3);
    doc.line(14, y, w - 14, y);
    y += 4;
    doc.setFontSize(7);
    doc.setTextColor(...COR_CINZA);
    doc.text("Plataforma de Inteligência Territorial Socioenergética (PITS) • Framework HAMILTON", 14, y);
    doc.text("Dados auditados em conformidade com REGRAS.md • Bases Públicas Oficiais", 14, y + 4);

    const nome = m.municipio.toLowerCase().replace(/\s/g, "_");
    const data = now.toISOString().slice(0, 10);
    doc.save(`relatorio_${nome}_${data}.pdf`);
  } catch (err) {
    console.error("[generateRelatorioPDF] Erro:", err);
    throw err;
  }
}

export async function exportVisualReportPDF(elementId: string, filename: string): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) throw new Error("Elemento HTML não encontrado para renderização do PDF.");

  const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
    import("jspdf"),
    import("html2canvas"),
  ]);

  const canvas = await html2canvas(element, {
    useCORS: true,
    scale: 2,
    backgroundColor: "#FAF9F6",
  });

  const imgData = canvas.toDataURL("image/jpeg", 1.0);
  const pdf = new jsPDF("p", "mm", "a4");
  const pdfW = pdf.internal.pageSize.getWidth();
  const pdfH = pdf.internal.pageSize.getHeight();
  const imgH = (canvas.height * pdfW) / canvas.width;

  let heightLeft = imgH;
  let position = 0;

  pdf.addImage(imgData, "JPEG", 0, position, pdfW, imgH);
  heightLeft -= pdfH;

  while (heightLeft > 0) {
    position -= pdfH;
    pdf.addPage();
    pdf.addImage(imgData, "JPEG", 0, position, pdfW, imgH);
    heightLeft -= pdfH;
  }

  pdf.save(`${filename}.pdf`);
}

export function exportCSV(m: MunicipioPits, extra: RelatorioContextoExtra = {}): void {
  const regime = extra.regimePEL ?? "caatinga_pmfs";
  const lente = extra.lenteAnalitica ?? "prontidao";
  const acordosMun = (extra.acordos ?? []).filter((a) => a.municipio === m.municipio);
  const psaMun = (extra.psaContratos ?? []).filter((p) => p.municipio === m.municipio);
  const registrosMun = (extra.registrosCampo ?? []).filter((r) => r.municipio === m.municipio);

  const precipValor =
    m.clima_2024_valida && m.precipitacao_anual_mm !== null
      ? m.precipitacao_anual_mm.toString()
      : `Dados indisponíveis (completude 2024: ${m.clima_2024_completude_pct}%)`;

  const litAtivo = extra.litParams ?? DEFAULT_LITERATURA_PARAMS;
  const bioMunicipal = calcSimulacaoBiogas({
    rebanho: m.pecuaria_ppm,
    incluirGalinaceos: false,
    fatorColeta: 0.15,
    eficienciaBiodigestor: 0.65,
    manejoBase: "pasto_seco",
  });
  const solidaMunicipal = calcSimulacaoBiomassaSolida({
    areaNativaHa: m.area_nativa_ha,
    fracaoManejo: litAtivo.f_i,
    produtividadeNativa: litAtivo.Y_i,
    areaSafHa: m.area_saf_ha,
    pciMJkg: litAtivo.PCI,
    tecnologiaId: "gasificacao_ice",
  });

  const rows = [
    ["Campo", "Valor", "Unidade", "Fonte Oficial (MANIFEST)"],
    ["Município", m.municipio, "", "IBGE Localidades"],
    ["Código IBGE", m.codigoIBGE, "", "IBGE Censo 2022"],
    ["Estado", m.estado, "", "IBGE"],
    ["Regime PEL Ativo", REGIMES_PEL[regime].label, "", "Configuração Global PITS"],
    ["Lente Analítica Ativa", lente === "inclusao" ? "Inclusão Social (PEL × IVS*)" : "Prontidão (PEL ÷ IVS*)", "", "Configuração Global PITS"],
    ["Quadrante de Planejamento", m.quadrante.titulo, "", "PITS (PEL × IVS)"],
    ["Área Territorial", m.area_km2.toString(), "km²", "IBGE Censo 2022 (Tabela 4714)"],
    ["População Residente", m.populacao.toString(), "habitantes", "IBGE Censo 2022 (Tabela 4714)"],
    ["Rendimento Mediano (14+ anos)", m.economia_ibge.rendimento_mediano_mensal_2022_brl.toString(), "R$/mês", "IBGE Censo 2022 (Tabela 10299)"],
    ["PIB per Capita", m.economia_ibge.pib_per_capita_reais?.toString() ?? "Dados indisponíveis", "R$/hab", `IBGE PIB ${m.economia_ibge.pib_ano} (Tabela 5938)`],
    ["IPSE Prontidão Normalizado (0-1)", m.IPSE_norm.toFixed(3), "adimensional", "PITS / Eq. 6 (Min-Max)"],
    ["IPSE Inclusão Normalizado (0-1)", m.IPSE_inclusao_norm.toFixed(3), "adimensional", "PITS / PEL × IVS* (Min-Max)"],
    ["Potencial Energético Local (PEL)", m.PEL.toFixed(2), "GJ/ano", "MapBiomas Col. 11 + Regime PEL (Eq. 2)"],
    ["Potencial Energético Local (PEL MWh)", gjToMwh(m.PEL).toString(), "MWh/ano", "Conversão 1 MWh = 3,6 GJ"],
    ["Índice de Vulnerabilidade Social (IVS)", m.IVS.toFixed(4), "índice (0-1)", "IBGE Censo 2022 (Eq. 4)"],
    ["  Carência Água", (m.carencias.agua * 100).toFixed(2), "%", "IBGE Censo 2022 (Tabela 6803)"],
    ["  Carência Esgoto", (m.carencias.esgoto * 100).toFixed(2), "%", "IBGE Censo 2022 (Tabela 6806)"],
    ["  Carência Lixo", (m.carencias.lixo * 100).toFixed(2), "%", "IBGE Censo 2022 (Tabela 6892)"],
    ["  Déficit Rendimento vs. SM 2022", (m.carencias.renda * 100).toFixed(2), "%", "IBGE Censo 2022 (Tabela 10299)"],
    ["Área Vegetação Nativa (2025)", m.area_nativa_ha.toString(), "ha", "MapBiomas Coleção 11"],
    ["Cobertura Vegetal Nativa", m.cobertura_nativa_pct.toString(), "%", "MapBiomas Coleção 11"],
    ["Densidade de Biomassa Aérea", m.estoque_biomassa_t_ha.toString(), "t/ha", "SFB / IFN-CE"],
    ["Estoque Total de Biomassa", m.estoque_biomassa_total_t.toString(), "t", "SFB / IFN-CE"],
    ["Sistemas Agroflorestais (SAFs)", m.safs_pct.toString(), "% estabelecimentos", "IBGE Censo Agro 2017 (Tabela 6881)"],
    ["Orientação Técnica Rural (ATER)", m.orientacao_tecnica_pct.toString(), "% estabelecimentos", "IBGE Censo Agro 2017"],
    ["Extração Vegetal de Lenha", m.lenha_pevs_m3_ano.toString(), "m³/ano", "IBGE PEVS 2025 (Tabela 289)"],
    ["Efetivo Bovinos (PPM)", m.pecuaria_ppm.bovino.toString(), "cabeças", `IBGE PPM ${m.pecuaria_ppm.ano} (Tabela 3939)`],
    ["Efetivo Caprinos + Ovinos (PPM)", (m.pecuaria_ppm.caprino + m.pecuaria_ppm.ovino).toString(), "cabeças", `IBGE PPM ${m.pecuaria_ppm.ano} (Tabela 3939)`],
    ["Normal Pluviométrica (1991-2020)", m.clima_normal_mm?.toString() ?? "Dados indisponíveis", "mm/ano", "INMET Normais N208"],
    ["Precipitação Anual 2024 (critério WMO)", precipValor, "mm", "INMET BDMEP 2024"],
    ["Alertas de Desmatamento", m.alertas_desmatamento.toString(), "alertas validados", "MapBiomas Alerta (SAD-Caatinga)"],
    ["Área Desmatada em Alertas", m.area_desmatamento_alertas_ha.toString(), "ha", "MapBiomas Alerta"],
    ["IQM Resíduos Sólidos", m.iqm_residuos.toString(), "pontuação (0-1)", "IPECE / SEMA-CE (IQM 2026)"],
    ["Acordos de Manejo Cadastrados", acordosMun.length > 0 ? acordosMun.length.toString() : "Sem registros — aguardando coleta", "acordos", acordosMun.length > 0 ? "Cadastro Participativo Local" : "Coleta de campo local (Regra 2c)"],
    ["Contratos de PSA Cadastrados", psaMun.length > 0 ? psaMun.length.toString() : "Sem registros — aguardando coleta", "contratos", psaMun.length > 0 ? "Cadastro Participativo Local" : "Coleta de campo local (Regra 2c)"],
    ["Monitoramento Participativo", registrosMun.length > 0 ? registrosMun.length.toString() : "Sem registros — aguardando coleta", "registros", registrosMun.length > 0 ? "Cadastro Participativo Local" : "Coleta de campo local (Regra 2c)"],
    ["Potencial H2 Rota A — Típico", m.h2_potencial.rotaA_gasificacao.tipico_mwh_ano.toString(), "MWh PCI/ano", "IEA Task 33 / Maggio et al. (2024)"],
    ["Potencial Teórico Biogás Rebanho (CH4)", m.h2_potencial.rotaB_biogas_rebanho_ppm?.ch4_recuperavel_nm3_ano.toString() ?? "Dados indisponíveis", "Nm³ CH4/ano", "IBGE PPM + IPCC (2019) (15% coleta)"],
    ["Biodigestores Instalados (Rota B)", "Dados indisponíveis (sem biodigestores cadastrados)", "MWh PCI/ano", "Regra 2c"],
    ["Simulador Bioenergético — Biogás Bruto (Típico)", bioMunicipal?.biogas_bruto_nm3_ano.tipico.toString() ?? "Dados indisponíveis", "Nm³/ano", "IBGE PPM + IPCC 2019 (15% coleta; ΔIPSE = 0)"],
    ["Simulador Bioenergético — Água de Diluição", bioMunicipal?.dimensionamento.demanda_agua_diluicao_m3_ano.toString() ?? "Dados indisponíveis", "m³/ano", "ASABE D384.2 / Balanço TS (8% alvo)"],
    ["Simulador Bioenergético — Elétrica Otto (Alternativa)", bioMunicipal?.rotasUsoFinal.eletrica.geracao_mwh_ano.tipico.toString() ?? "Dados indisponíveis", "MWh_e/ano", "CIBiogás / IEA Task 37 (η=33%; não somar rotas)"],
    ["Simulador Bioenergético — Potência Otto (Alternativa)", bioMunicipal?.rotasUsoFinal.eletrica.potencia_instalavel_kw.tipico.toString() ?? "Dados indisponíveis", "kW_e", "CIBiogás (FC=80%)"],
    ["Simulador Bioenergético — Térmica GLP P13 (Alternativa)", bioMunicipal?.rotasUsoFinal.termica.botijoes_glp_p13_ano.tipico.toString() ?? "Dados indisponíveis", "botijões P13/ano", "EPE BEN (46,47 MJ/kg; não somar rotas)"],
    ["Simulador Bioenergético — Lenha Poupada (Alternativa)", bioMunicipal?.rotasUsoFinal.termica.lenha_poupada_m3_ano.tipico.toString() ?? "Dados indisponíveis", "m³/ano", "IFN-CE / RMFC (0,73 t/m³; fogão trad. 15%)"],
    ["Simulador Bioenergético — Biometano ANP 886 (Alternativa)", bioMunicipal?.rotasUsoFinal.biometano.volume_nm3_ano.tipico.toString() ?? "Dados indisponíveis", "Nm³/ano", "IEA Task 37 / Res. ANP 886/2022 (95% rec.)"],
    ["Simulador Bioenergético — Biomassa Sólida Gaseif.+ICE", solidaMunicipal?.selecionada.geracao_eletrica_mwh_ano.tipico.toString() ?? "Dados indisponíveis", "MWh_e/ano", "MapBiomas Col. 11 + IEA Task 33 / IRENA"],
  ];

  const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `dados_${m.municipio.toLowerCase().replace(/\s/g, "_")}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
