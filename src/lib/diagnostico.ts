/**
 * MOTOR ÚNICO DE DIAGNÓSTICO E PLANEJAMENTO TERRITORIAL — PLATAFORMA PITS
 *
 * Centraliza a leitura interpretativa para gestores, pesquisadores e relatórios (PDF/CSV),
 * garantindo 100% de consistência entre Dashboard, Relatórios e Comparador.
 */

import {
  calcMediana,
  classificarQuadrante,
  gjToMwh,
  EPE_CONSUMO_RESIDENCIAL_CE_MWH_ANO,
  type LenteAnalitica,
  type QuadranteInfo,
} from "@/lib/calcPits";
import type { MunicipioPits } from "@/data/municipiosData";

export interface GargaloIVS {
  dimensao: "agua" | "esgoto" | "lixo" | "renda";
  label: string;
  valorPct: number;
  explicacao: string;
}

export interface PrioridadePlanejamento {
  id: string;
  titulo: string;
  severidade: "critica" | "alta" | "moderada" | "informativa";
  evidencia: string;
  impactoPlanejamento: string;
  moduloRelacionado: string;
  rotaModulo: string;
  baseLegalOuFonte: string;
}

export interface DiagnosticoMunicipal {
  posicaoProntidao: number;
  posicaoInclusao: number;
  totalMunicipios: number;
  quadrante: QuadranteInfo;
  gargaloPrincipalIVS: GargaloIVS;
  domiciliosEquivalentesCE: number;
  prioridades: PrioridadePlanejamento[];
  resumoExecutivo: string;
}

export function identificarGargaloIVS(m: MunicipioPits): GargaloIVS {
  const dims: GargaloIVS[] = [
    {
      dimensao: "agua",
      label: "Falta de rede geral de água",
      valorPct: Number((m.carencias.agua * 100).toFixed(1)),
      explicacao: "domicílios sem ligação à rede geral de abastecimento (Censo 2022, T6803)",
    },
    {
      dimensao: "esgoto",
      label: "Esgotamento sanitário inadequado",
      valorPct: Number((m.carencias.esgoto * 100).toFixed(1)),
      explicacao: "domicílios sem rede coletora ou fossa séptica adequada (Censo 2022, T6806)",
    },
    {
      dimensao: "lixo",
      label: "Ausência de coleta direta de lixo",
      valorPct: Number((m.carencias.lixo * 100).toFixed(1)),
      explicacao: "domicílios sem coleta direta sistemática (Censo 2022, T6892)",
    },
    {
      dimensao: "renda",
      label: "Déficit de rendimento mediano",
      valorPct: Number((m.carencias.renda * 100).toFixed(1)),
      explicacao: `déficit do rendimento mediano (R$ ${m.economia_ibge.rendimento_mediano_mensal_2022_brl.toLocaleString("pt-BR")}) frente ao salário mínimo de 2022 (R$ 1.212)`,
    },
  ];

  return dims.sort((a, b) => b.valorPct - a.valorPct)[0];
}

export function gerarDiagnosticoMunicipal(
  m: MunicipioPits,
  allMunicipios: MunicipioPits[],
  lente: LenteAnalitica = "prontidao"
): DiagnosticoMunicipal {
  const ordProntidao = [...allMunicipios].sort((a, b) => b.IPSE - a.IPSE);
  const ordInclusao = [...allMunicipios].sort((a, b) => b.IPSE_inclusao - a.IPSE_inclusao);

  const posicaoProntidao = Math.max(1, ordProntidao.findIndex((x) => x.codigoIBGE === m.codigoIBGE) + 1);
  const posicaoInclusao = Math.max(1, ordInclusao.findIndex((x) => x.codigoIBGE === m.codigoIBGE) + 1);

  const medPel = calcMediana(allMunicipios.map((x) => x.PEL));
  const medIvs = calcMediana(allMunicipios.map((x) => x.IVS));
  const quadrante = classificarQuadrante(m.PEL, m.IVS, medPel, medIvs);

  const gargaloPrincipalIVS = identificarGargaloIVS(m);
  const pelMwh = gjToMwh(m.PEL);
  const domiciliosEquivalentesCE = Math.round(pelMwh / EPE_CONSUMO_RESIDENCIAL_CE_MWH_ANO);

  const prioridades: PrioridadePlanejamento[] = [];

  // 1. Vulnerabilidade Social (IVS)
  if (m.IVS >= 0.30 || gargaloPrincipalIVS.valorPct >= 50) {
    prioridades.push({
      id: "ivs-infraestrutura",
      titulo: `Reduzir ${gargaloPrincipalIVS.label.toLowerCase()} (${gargaloPrincipalIVS.valorPct}%)`,
      severidade: m.IVS >= 0.40 ? "critica" : "alta",
      evidencia: `IVS municipal em ${m.IVS.toFixed(4)} com maior déficit em ${gargaloPrincipalIVS.label.toLowerCase()} (${gargaloPrincipalIVS.valorPct}% — ${gargaloPrincipalIVS.explicacao}).`,
      impactoPlanejamento:
        "Direcionar investimentos de saneamento, biodigestores rurais e programas de inclusão produtiva antes ou em paralelo a projetos energéticos de escala.",
      moduloRelacionado: "IPSE & Simulador",
      rotaModulo: "/ipse",
      baseLegalOuFonte: "IBGE Censo Demográfico 2022 (Tabelas 6803, 6806, 6892 e 10299)",
    });
  }

  // 2. Pressão de Desmatamento (MapBiomas Alerta SAD-Caatinga)
  if (m.alertas_desmatamento > 0) {
    prioridades.push({
      id: "alertas-sad",
      titulo: `Conter supressão vegetal (${m.area_desmatamento_alertas_ha.toFixed(1)} ha em ${m.alertas_desmatamento} alertas)`,
      severidade: m.area_desmatamento_alertas_ha >= 500 ? "critica" : "alta",
      evidencia: `MapBiomas Alerta (SAD-Caatinga) validou ${m.alertas_desmatamento} alertas somando ${m.area_desmatamento_alertas_ha.toFixed(1)} ha desmatados.`,
      impactoPlanejamento:
        "Priorizar fiscalização ambiental, PSA de conservação (Lei 14.119/2021) e regularização no CAR nas microbacias com maior concentração de alertas.",
      moduloRelacionado: "Módulo I — Biofísico",
      rotaModulo: "/modulo-1",
      baseLegalOuFonte: "MapBiomas Alerta v2 (SAD-Caatinga)",
    });
  }

  // 3. Pressão de extração de lenha (IBGE PEVS 2025)
  if (m.lenha_pevs_m3_ano >= 30000) {
    prioridades.push({
      id: "lenha-pevs",
      titulo: `Substituir extração não manejada de lenha (${(m.lenha_pevs_m3_ano / 1000).toFixed(1)}k m³/ano)`,
      severidade: m.lenha_pevs_m3_ano >= 70000 ? "critica" : "alta",
      evidencia: `O IBGE/PEVS registra ${m.lenha_pevs_m3_ano.toLocaleString("pt-BR")} m³/ano de lenha extraída, enquanto o Censo Agro aponta apenas ${m.manejo_florestal_estab} estabelecimentos com manejo florestal.`,
      impactoPlanejamento:
        "Estruturar Planos de Manejo Florestal Sustentável (PMFS) comunitários com DOF/SINAFLOR e difundir fogões ecoeficientes/biogás.",
      moduloRelacionado: "Módulo II — Integração Produtiva",
      rotaModulo: "/modulo-2",
      baseLegalOuFonte: "IBGE PEVS 2025 (Tabela 289) e Censo Agro 2017",
    });
  }

  // 4. Adoção de SAFs e Assistência Técnica Rural (IBGE Censo Agro 2017)
  if (m.safs_pct < 5.0 || m.orientacao_tecnica_pct < 10.0) {
    prioridades.push({
      id: "safs-ater",
      titulo: `Ampliar assistência técnica rural (${m.orientacao_tecnica_pct}%) e SAFs (${m.safs_pct}%)`,
      severidade: "moderada",
      evidencia: `Apenas ${m.orientacao_tecnica_pct}% dos ${m.total_estabelecimentos.toLocaleString("pt-BR")} estabelecimentos rurais recebem orientação técnica e ${m.safs_pct}% adotam SAFs.`,
      impactoPlanejamento:
        "Fortalecer ATER agroecológica (PNDBio Eixo 3) e crédito rural para consórcios produtivos com espécies nativas adaptadas.",
      moduloRelacionado: "Módulo II — Integração Produtiva",
      rotaModulo: "/modulo-2",
      baseLegalOuFonte: "IBGE Censo Agropecuário 2017 (Tabelas 6881 e Assistência Técnica)",
    });
  }

  // 5. Lacuna de dados pluviométricos 2024 (INMET)
  if (!m.clima_2024_valida) {
    prioridades.push({
      id: "lacuna-inmet",
      titulo: `Completar monitoramento climático local (estação ${m.estacao_inmet?.codigo ?? "INMET"} com ${m.clima_2024_completude_pct}% em 2024)`,
      severidade: "informativa",
      evidencia: `Em 2024, a estação automática mais próxima (${m.estacao_inmet?.nome ?? "N/D"}, ${m.estacao_inmet?.distanciaKm ?? "—"} km) registrou ${m.clima_2024_completude_pct}% das horas do ano (abaixo do mínimo WMO de 80%).`,
      impactoPlanejamento:
        `Adotar a Normal Climatológica 1991–2020 (${m.clima_normal_mm ?? "—"} mm/ano) no planejamento hídrico e integrar pluviômetros locais da FUNCEME.`,
      moduloRelacionado: "Módulo IV — Monitoramento",
      rotaModulo: "/modulo-4",
      baseLegalOuFonte: "INMET BDMEP 2024 & Normais Climatológicas 1991–2020",
    });
  }

  // 6. Cobertura Nativa e Reserva Legal (Lei 12.651/2012)
  if (m.cobertura_nativa_pct < 60) {
    prioridades.push({
      id: "cobertura-rl",
      titulo: `Proteger remanescentes e apoiar Reserva Legal (cobertura atual: ${m.cobertura_nativa_pct}%)`,
      severidade: m.cobertura_nativa_pct < 20 ? "critica" : "moderada",
      evidencia: `O município possui ${m.cobertura_nativa_pct}% de vegetação nativa (${m.area_nativa_ha.toLocaleString("pt-BR")} ha). A Lei 12.651/2012 exige 20% de Reserva Legal por imóvel rural na Caatinga.`,
      impactoPlanejamento:
        "Priorizar restauração ecológica em APPs e áreas degradadas antes de expandir qualquer corte rotativo.",
      moduloRelacionado: "Módulo I — Biofísico",
      rotaModulo: "/modulo-1",
      baseLegalOuFonte: "Lei Federal nº 12.651/2012 (Art. 12, II) e MapBiomas Col. 11",
    });
  }

  const lenteTexto =
    lente === "inclusao"
      ? `${posicaoInclusao}º de ${allMunicipios.length} na lente de Prioridade de Inclusão Social (PEL × IVS*)`
      : `${posicaoProntidao}º de ${allMunicipios.length} na lente de Prontidão Bioenergética (PEL / IVS*)`;

  const resumoExecutivo =
    `${m.municipio} ocupa o ${lenteTexto} e integra o quadrante "${quadrante.titulo}". ` +
    `O potencial bioenergético calculado é de ${pelMwh.toLocaleString("pt-BR", { maximumFractionDigits: 0 })} MWh/ano ` +
    `(equivalente energético teórico ao consumo residencial médio de ~${domiciliosEquivalentesCE.toLocaleString("pt-BR")} domicílios cearenses, referência EPE 132,46 kWh/mês), ` +
    `enquanto o principal gargalo social no IVS (${m.IVS.toFixed(4)}) é "${gargaloPrincipalIVS.label}" (${gargaloPrincipalIVS.valorPct}%).`;

  return {
    posicaoProntidao,
    posicaoInclusao,
    totalMunicipios: allMunicipios.length,
    quadrante,
    gargaloPrincipalIVS,
    domiciliosEquivalentesCE,
    prioridades,
    resumoExecutivo,
  };
}
