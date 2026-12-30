import { usePits } from "@/context/PitsContext";
import { useIbgeData } from "@/hooks/useIBGE";
import { useAlertasData } from "@/hooks/useAlertas";
import { useMemo, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import IPSEGauge from "@/components/IPSEGauge";
import SubIndexCard from "@/components/SubIndexCard";
import MapaCaatinga from "@/components/MapaCaatinga";
import MatrizQuadrantes from "@/components/MatrizQuadrantes";
import IndicadorExplicado from "@/components/IndicadorExplicado";
import { getMapBiomasMunicipio } from "@/data/mapbiomas";
import { gerarDiagnosticoMunicipal } from "@/lib/diagnostico";
import { gjToMwh, REGIMES_PEL, EPE_CONSUMO_RESIDENCIAL_CE_KWH_MES } from "@/lib/calcPits";
import { PitsLineChart } from "@/components/charts/PitsCharts";
import {
  Leaf,
  Users,
  Zap,
  Shield,
  AlertTriangle,
  Download,
  Loader2,
  WifiOff,
  Compass,
  ArrowRight,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { toast } from "sonner";
import FonteInfo from "@/components/FonteInfo";

export default function Dashboard() {
  const {
    selectedMunicipio: m,
    allMunicipios,
    lenteAnalitica,
    setLenteAnalitica,
    regimePEL,
    setRegimePEL,
    litParams,
  } = usePits();

  const mb = getMapBiomasMunicipio(m.codigoIBGE || m.municipio);
  const [serieModo, setSerieModo] = useState<"recente" | "completa">("recente");
  const [guiaRapidoAberto, setGuiaRapidoAberto] = useState(false);

  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const { data: ibge, isFetching: ibgeLoading, error: ibgeApiError } = useIbgeData(m.municipio, m.estado);
  const {
    data: alertasResult,
    isFetching: alertasLoading,
    isError: alertasError,
  } = useAlertasData(m.codigoIBGE);

  const ibgeError = ibgeApiError ? ibgeApiError.message : null;
  const diag = useMemo(
    () => gerarDiagnosticoMunicipal(m, allMunicipios, lenteAnalitica),
    [m, allMunicipios, lenteAnalitica]
  );

  const pop = ibge?.populacao ?? m.populacao;
  const area = ibge?.area_km2 ?? m.area_km2;
  const pelMwh = gjToMwh(m.PEL);

  const serieHistoricaReal = useMemo(() => {
    if (!mb) return [];
    const base = serieModo === "completa" ? mb.serie_vegetacao_nativa_completa : mb.serie_vegetacao_nativa;
    return base.map((item) => ({
      ano: item.ano,
      vegetacao_pct: item.pct,
    }));
  }, [mb, serieModo]);

  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    toast.info("Gerando PDF visual da plataforma...");
    try {
      const { exportVisualReportPDF } = await import("@/lib/generatePDF");
      await exportVisualReportPDF("dashboard-content", `PITS_Dashboard_${m.municipio}`);
      toast.success("PDF visual gerado com sucesso!");
    } catch (err) {
      toast.error("Erro ao gerar PDF.");
      console.error(err);
    } finally {
      setIsExporting(false);
    }
  };

  const getAlertasDisplay = () => {
    if (alertasLoading) return "Consultando...";
    if (alertasError) return "Dados indisponíveis";
    if (alertasResult) return `${alertasResult.alertas.length} alertas`;
    if (m.alertas_desmatamento > 0) return `${m.alertas_desmatamento} alertas`;
    return "0 alertas validados";
  };

  const ipseNormAtivo = lenteAnalitica === "inclusao" ? m.IPSE_inclusao_norm : m.IPSE_norm;
  const ipseBrutoAtivo = lenteAnalitica === "inclusao" ? m.IPSE_inclusao : m.IPSE;

  const carenciasBarras = [
    {
      label: "Esgotamento sanitário inadequado",
      pct: Number((m.carencias.esgoto * 100).toFixed(1)),
      fonte: "IBGE Censo 2022 (Tabela 6806)",
    },
    {
      label: "Déficit de rendimento vs. SM 2022 (R$ 1.212)",
      pct: Number((m.carencias.renda * 100).toFixed(1)),
      fonte: `Rendimento mediano: R$ ${m.economia_ibge.rendimento_mediano_mensal_2022_brl.toLocaleString("pt-BR")} (Tabela 10299)`,
    },
    {
      label: "Sem ligação à rede geral de água",
      pct: Number((m.carencias.agua * 100).toFixed(1)),
      fonte: "IBGE Censo 2022 (Tabela 6803)",
    },
    {
      label: "Sem coleta direta de lixo",
      pct: Number((m.carencias.lixo * 100).toFixed(1)),
      fonte: "IBGE Censo 2022 (Tabela 6892)",
    },
  ];

  return (
    <div id="dashboard-content" className="space-y-6 relative bg-background pb-4">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard — {m.municipio}</h1>
          <p className="text-sm text-muted-foreground">
            {m.estado}{ibge?.mesorregiao ? ` • ${ibge.mesorregiao}` : ""} • {area.toLocaleString("pt-BR")} km² • {pop.toLocaleString("pt-BR")} hab.
            {ibgeLoading && <span className="ml-2 text-xs text-accent-readable animate-pulse">Consultando IBGE...</span>}
            {!ibgeLoading && ibgeError && (
              <span className="ml-2 text-xs text-accent-readable">
                • IBGE Censo 2022 (base local)
              </span>
            )}
            {!ibgeError && ibge && (
              <span className="ml-2 text-xs text-success font-medium">
                ✓ IBGE Censo 2022 {ibge.origem === "base_auditada" ? "(base auditada)" : "(ao vivo)"}
              </span>
            )}
            {mb && <span className="ml-1 text-xs text-success font-medium">✓ MapBiomas Col. 11</span>}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-expanded={guiaRapidoAberto}
            onClick={() => setGuiaRapidoAberto((v) => !v)}
          >
            <HelpCircle size={14} className="mr-1.5" aria-hidden="true" />
            {guiaRapidoAberto ? "Ocultar guia" : "Como ler este painel"}
          </Button>
          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button type="button" onClick={handleExport} disabled={isExporting} variant="default" size="sm">
                  {isExporting ? <Loader2 size={15} className="mr-1.5 animate-spin" aria-hidden="true" /> : <Download size={15} className="mr-1.5" aria-hidden="true" />}
                  Exportar Visual
                </Button>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs text-xs">
                Captura visual da tela. Para relatórios técnicos oficiais com tabelas vetoriais auditadas, utilize a aba Relatórios.
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {/* Guia rápido recolhível */}
      {guiaRapidoAberto && (
        <div className="pits-card border-primary/30 bg-primary/5 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm text-foreground">Como interpretar a PITS em 30 segundos</h2>
            <Link to="/guia" className="text-primary font-semibold hover:underline inline-flex items-center gap-1">
              Abrir Guia & Glossário completo <ArrowRight size={12} />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-muted-foreground">
            <div className="pits-block p-3">
              <strong className="text-foreground">1. Oferta Bioenergética (PEL):</strong> mede quanta energia sustentável pode ser obtida da biomassa local sem suprimir a Caatinga. O padrão usa manejo florestal rotativo (PMFS: 2,1 t/ha/ano em 20% da área).
            </div>
            <div className="pits-block p-3">
              <strong className="text-foreground">2. Vulnerabilidade Social (IVS):</strong> mede carências reais em água, esgoto, lixo e renda (Censo 2022). <strong>Quanto maior o IVS, maior a urgência social.</strong>
            </div>
            <div className="pits-block p-3">
              <strong className="text-foreground">3. Duas Lentes + Quadrantes:</strong> a lente <em>Prontidão</em> (PEL÷IVS*) destaca quem já tem infraestrutura; a lente <em>Inclusão</em> (PEL×IVS*) destaca onde investir para reduzir vulnerabilidades.
            </div>
          </div>
        </div>
      )}

      {isOffline && (
        <div role="status" className="pits-alert-warning p-4 rounded-lg flex items-center">
          <WifiOff className="mr-3 shrink-0" size={24} aria-hidden="true" />
          <div>
            <h3 className="font-bold">Modo Offline Ativado</h3>
            <p className="text-sm">Você está em uma área sem conexão. Dados em cache local do PWA.</p>
          </div>
        </div>
      )}

      {/* Seção Central: Seletor de Lente & Regime + IPSE + Indicadores de Apoio */}
      <div className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold tracking-wide uppercase text-muted-foreground">
              Núcleo Analítico IPSE & Diagnóstico Setorial
            </h2>
            <p className="text-xs text-muted-foreground">
              Regime: <strong>{REGIMES_PEL[regimePEL].label}</strong> (fᵢ={(litParams.f_i * 100).toFixed(0)}%, Yᵢ={litParams.Y_i} t/ha/ano) • IVS alto = maior carência social
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Lente Analítica */}
            <div className="flex flex-wrap rounded-lg border border-border bg-muted/40 p-0.5 text-[11px]">
              <button
                type="button"
                aria-pressed={lenteAnalitica === "prontidao"}
                onClick={() => setLenteAnalitica("prontidao")}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  lenteAnalitica === "prontidao"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Lente Prontidão (PEL ÷ IVS*)
              </button>
              <button
                type="button"
                aria-pressed={lenteAnalitica === "inclusao"}
                onClick={() => setLenteAnalitica("inclusao")}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  lenteAnalitica === "inclusao"
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Lente Inclusão (PEL × IVS*)
              </button>
            </div>

            {/* Regime PEL */}
            <div className="flex flex-wrap rounded-lg border border-border bg-muted/40 p-0.5 text-[11px]">
              <button
                type="button"
                aria-pressed={regimePEL === "caatinga_pmfs"}
                onClick={() => setRegimePEL("caatinga_pmfs")}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  regimePEL === "caatinga_pmfs"
                    ? "bg-secondary text-secondary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Caatinga PMFS
              </button>
              <button
                type="button"
                aria-pressed={regimePEL === "floresta_energetica"}
                onClick={() => setRegimePEL("floresta_energetica")}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  regimePEL === "floresta_energetica"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Teto do Artigo
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 2xl:grid-cols-5 gap-4">
          {/* IPSE Oficial */}
          <div className="pits-card flex flex-col justify-between lg:col-span-1">
            <div className="flex justify-end">
              <IndicadorExplicado
                sigla="IPSE"
                titulo="Índice de Potencial Socioenergético"
                compact
                oQueMede="Compara a oferta bioenergética sustentável (PEL) com a vulnerabilidade social (IVS*) entre os 10 municípios-piloto."
                oQueIndicaAqui={diag.resumoExecutivo}
                comoAfetaPlanejamento={[
                  `Na Lente Prontidão (PEL ÷ IVS*), ${m.municipio} está em ${diag.posicaoProntidao}º lugar porque um IVS menor aumenta a capacidade local de absorver cadeias energéticas.`,
                  `Na Lente Inclusão (PEL × IVS*), ${m.municipio} está em ${diag.posicaoInclusao}º lugar, evidenciando onde há grande biomassa combinada com carências sociais urgentes.`,
                  `Ação recomendada para o quadrante "${diag.quadrante.titulo}": ${diag.quadrante.acaoPlanejamento}`,
                ]}
                formula={`PEL = A_i·f_i·Y_i·PCI·η = ${pelMwh.toLocaleString("pt-BR")} MWh/ano | IVS* = ${m.IVS_star.toFixed(4)} | ${
                  lenteAnalitica === "inclusao" ? "IPSE_inclusao = PEL × IVS*" : "IPSE = PEL ÷ IVS*"
                }`}
                fonte="Modelo PITS sobre MapBiomas Col. 11 e IBGE Censo 2022"
                limitacoes="A nota 0–1 (Min-Max) é relativa apenas ao conjunto dos 10 municípios-piloto: o 10º colocado marca 0,000 mesmo possuindo potencial energético positivo."
              />
            </div>

            <IPSEGauge
              value={ipseNormAtivo}
              rawIpse={ipseBrutoAtivo}
              lensLabel={
                lenteAnalitica === "inclusao"
                  ? "IPSE Inclusão (0–1, relativo)"
                  : "IPSE Prontidão (0–1, relativo)"
              }
              equationLabel={lenteAnalitica === "inclusao" ? "PEL × IVS*" : "PEL / IVS*"}
            />

            <div className="text-[11px] text-center text-muted-foreground mt-2 space-y-0.5">
              <p>
                Ranking:{" "}
                <strong className="text-foreground">
                  {lenteAnalitica === "inclusao" ? diag.posicaoInclusao : diag.posicaoProntidao}º de {diag.totalMunicipios}
                </strong>
              </p>
              <p className="text-[10px]">
                PEL: <strong className="text-foreground">{pelMwh.toLocaleString("pt-BR", { maximumFractionDigits: 0 })} MWh/ano</strong>
              </p>
            </div>

            <FonteInfo
              instituicao="PITS / Modelo Oficial"
              ano={2026}
              dataConsulta="11/10/2026"
              tabela="Eq. 2 (PEL), Eq. 4 (IVS) e Eq. 6 (IPSE)"
              className="mt-2"
            />
          </div>

          {/* 4 Indicadores de Apoio Setoriais */}
          <div className="lg:col-span-2 2xl:col-span-4 grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-4">
            <SubIndexCard
              label="Cobertura Nativa (IB)"
              acronym="IB"
              value={m.IB}
              icon={Leaf}
              resumo={`${m.cobertura_nativa_pct}% do município em formações nativas da Caatinga (${m.area_nativa_ha.toLocaleString("pt-BR")} ha).`}
              variavelManifest="cobertura_vegetal_nativa_2025"
              codigoIBGE={m.codigoIBGE}
              explicacao={{
                sigla: "IB",
                titulo: "Índice de Biomassa / Cobertura Nativa",
                oQueMede: "Fração do território municipal coberta por vegetação nativa da Caatinga (florestal, savânica e campestre) segundo o MapBiomas.",
                oQueIndicaAqui: `${m.municipio} preserva ${m.cobertura_nativa_pct}% de cobertura nativa (${m.area_nativa_ha.toLocaleString("pt-BR")} ha), equivalente a um estoque aéreo estimado de ${(m.estoque_biomassa_total_t / 1e6).toFixed(2)} milhões de toneladas (média IFN-CE 34,5 t/ha).`,
                comoAfetaPlanejamento: [
                  "Define o teto físico de área disponível para manejo sustentável (PMFS) e conservação.",
                  "Municípios com alta cobertura e alertas ativos de desmatamento precisam de prioridade em proteção e PSA.",
                ],
                formula: "IB = Área de Vegetação Nativa (ha) ÷ Área Territorial Mapeada (ha)",
                fonte: "MapBiomas Brasil — Coleção 11 (2025)",
                limitacoes: "Mede área coberta, não a qualidade florística ou estágio sucessional exato de cada talhão.",
              }}
            />

            <SubIndexCard
              label="Vulnerabilidade Social"
              acronym="IVS"
              value={m.IVS}
              icon={Users}
              inverted={true}
              resumo={`Gargalo principal: ${diag.gargaloPrincipalIVS.label} (${diag.gargaloPrincipalIVS.valorPct}%).`}
              variavelManifest="ivs_proprio_censo2022"
              codigoIBGE={m.codigoIBGE}
              explicacao={{
                sigla: "IVS",
                titulo: "Índice de Vulnerabilidade Social Municipal",
                oQueMede: "Média ponderada de 4 carências reais medidas pelo IBGE Censo 2022: falta de rede de água, esgotamento inadequado, falta de coleta direta de lixo e déficit do rendimento mediano frente ao salário mínimo de 2022.",
                oQueIndicaAqui: `Em ${m.municipio}, o IVS é ${m.IVS.toFixed(4)}. O maior gargalo é "${diag.gargaloPrincipalIVS.label}" (${diag.gargaloPrincipalIVS.valorPct}%).`,
                comoAfetaPlanejamento: [
                  "IVS alto indica urgência de políticas de saneamento, acesso à água, biodigestores rurais e geração de renda.",
                  "Orienta a combinação entre transição energética e inclusão social.",
                ],
                formula: "IVS = Σ w_k·C_k (padrão 25% água + 25% esgoto + 25% lixo + 25% déficit de renda)",
                fonte: "IBGE Censo Demográfico 2022 (Tabelas 6803, 6806, 6892 e 10299)",
                limitacoes: "Dados censitários municipais capturam médias municipais e podem ocultar bolsões rurais mais vulneráveis.",
              }}
            />

            <SubIndexCard
              label="Práticas Agroecológicas e Solar"
              acronym="IIE"
              value={m.IIE}
              icon={Zap}
              resumo={`SAFs: ${m.safs_pct}% • Adub. orgânica: ${m.adubacao_organica_pct}% • ATER: ${m.orientacao_tecnica_pct}% • Solar: ${m.energia_solar_estab_pct}%.`}
              variavelManifest="safs_censoagro2017"
              codigoIBGE={m.codigoIBGE}
              explicacao={{
                sigla: "IIE",
                titulo: "Índice de Práticas Agroecológicas e Energia Rural",
                oQueMede: "Média equiponderada (25% cada) de 4 variáveis reais do Censo Agropecuário 2017 normalizadas entre os 10 municípios: SAFs, adubação orgânica, orientação técnica (ATER) e energia solar rural.",
                oQueIndicaAqui: `${m.municipio} obteve IIE ${m.IIE.toFixed(2)} (${m.safs_pct}% com SAFs, ${m.orientacao_tecnica_pct}% com assistência técnica e ${m.energia_solar_estab_pct}% com energia solar rural).`,
                comoAfetaPlanejamento: [
                  "Aponta se o setor rural já recebe assistência técnica e adota sistemas conservacionistas.",
                  "Valores baixos exigem reforço prévio de ATER antes de implementar tecnologias complexas.",
                ],
                formula: "IIE = 0,25·SAFs_norm + 0,25·AdubOrg_norm + 0,25·ATER_norm + 0,25·Solar_norm",
                fonte: "IBGE Censo Agropecuário 2017 (Tabela 6881 e Práticas Sustentáveis)",
                limitacoes: "O último Censo Agropecuário disponível é de 2017; a expansão solar rural posterior pode estar sub-representada.",
              }}
            />

            <SubIndexCard
              label="Gestão de Resíduos e Associativismo"
              acronym="IGL"
              value={m.IGL}
              icon={Shield}
              resumo={`IQM Resíduos: ${m.iqm_residuos.toFixed(2)} • Associativismo rural: ${m.associativismo_pct}%.`}
              variavelManifest="iqm_residuos_solidos"
              codigoIBGE={m.codigoIBGE}
              explicacao={{
                sigla: "IGL",
                titulo: "Índice de Gestão de Resíduos e Associativismo Rural",
                oQueMede: "Média equiponderada (50% cada) entre a pontuação do IQM Resíduos Sólidos (IPECE/SEMA-CE 2026) e a participação de produtores rurais em associações/sindicatos (Censo Agro 2017).",
                oQueIndicaAqui: `${m.municipio} tem IQM ${m.iqm_residuos.toFixed(2)} (escala 0–1) e ${m.associativismo_pct}% de associativismo rural.`,
                comoAfetaPlanejamento: [
                  "Sinaliza capacidade institucional para gestão de resíduos sólidos e organização social para acordos comunitários.",
                ],
                formula: "IGL = 0,50·IQM + 0,50·(Associativismo% ÷ 100)",
                fonte: "IPECE / SEMA-CE (IQM 2026) e IBGE Censo Agropecuário 2017",
                limitacoes: "O IQM mede gestão de resíduos sólidos (não mede acordos florestais). Acordos comunitários reais são cadastrados no Módulo III.",
              }}
            />
          </div>
        </div>
      </div>

      {/* Síntese de Planejamento + Decomposição Real do IVS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Decomposição do IVS & Economia */}
        <div className="pits-card space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="pits-section-title">Decomposição das Carências (IVS — Censo 2022)</h2>
              <p className="text-xs text-muted-foreground">
                Entenda exatamente quais serviços básicos mais elevam a vulnerabilidade de {m.municipio}
              </p>
            </div>
            <IndicadorExplicado
              titulo="Carências Domiciliares e Renda (Censo 2022)"
              compact
              oQueMede="Mostra separadamente as 4 parcelas reais que formam o IVS municipal, além do rendimento mediano e do PIB per capita do IBGE."
              oQueIndicaAqui={`O maior entrave em ${m.municipio} é ${diag.gargaloPrincipalIVS.label} (${diag.gargaloPrincipalIVS.valorPct}%). O rendimento mediano mensal (14+ anos) é R$ ${m.economia_ibge.rendimento_mediano_mensal_2022_brl.toLocaleString("pt-BR")} frente ao salário mínimo de 2022 (R$ 1.212).`}
              comoAfetaPlanejamento={[
                "Direciona cada real do orçamento para a carência mais crítica do município em vez de tratar a vulnerabilidade como um número abstrato.",
              ]}
              fonte="IBGE Censo 2022 (Tabelas 6803, 6806, 6892 e 10299) e PIB Municipal (Tabela 5938)"
            />
          </div>

          <div className="space-y-3">
            {carenciasBarras.map((c) => (
              <div key={c.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-foreground">{c.label}</span>
                  <span className="font-mono tabular-nums font-bold text-foreground">{c.pct}%</span>
                </div>
                <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden border border-border/40">
                  <div
                    className={`h-full rounded-full ${
                      c.pct >= 50 ? "bg-destructive" : c.pct >= 25 ? "bg-accent" : "bg-secondary"
                    }`}
                    style={{ width: `${Math.min(100, c.pct)}%` }}
                  />
                </div>
                <p className="text-[10px] text-muted-foreground">{c.fonte}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border/50 text-xs">
            <div className="pits-block p-2.5">
              <p className="text-[10px] text-muted-foreground">PIB per capita (IBGE {m.economia_ibge.pib_ano})</p>
              <p className="font-bold text-foreground text-sm tabular-nums">
                {m.economia_ibge.pib_per_capita_reais !== null && m.economia_ibge.pib_per_capita_reais !== undefined
                  ? `R$ ${m.economia_ibge.pib_per_capita_reais.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}`
                  : "Dados indisponíveis"}
              </p>
            </div>
            <div className="pits-block p-2.5">
              <p className="text-[10px] text-muted-foreground">Equivalência teórica do PEL (EPE CE)</p>
              <p className="font-bold text-secondary text-sm tabular-nums">
                ~{diag.domiciliosEquivalentesCE.toLocaleString("pt-BR")} domicílios/ano
              </p>
              <p className="text-[10px] text-muted-foreground">Ref.: {EPE_CONSUMO_RESIDENCIAL_CE_KWH_MES} kWh/mês</p>
            </div>
          </div>

          <FonteInfo variavel="rendimento_mediano_censo2022" codigoIBGE={m.codigoIBGE} selo="IBGE" />
        </div>

        {/* Prioridades de Planejamento */}
        <div className="pits-card flex flex-col justify-between space-y-3">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="pits-section-title flex items-center gap-2">
                <Compass size={18} className="text-primary" />
                Prioridades de Planejamento — {m.municipio}
              </h2>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${diag.quadrante.badgeClass}`}>
                {diag.quadrante.titulo}
              </span>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">{diag.resumoExecutivo}</p>

            <div className="space-y-2.5">
              {diag.prioridades.length > 0 ? (
                diag.prioridades.map((p) => (
                  <div
                    key={p.id}
                    className={`p-3 rounded-lg border text-xs space-y-1 ${
                      p.severidade === "critica"
                        ? "bg-destructive/10 border-destructive/30"
                        : p.severidade === "alta"
                        ? "bg-accent/15 border-accent/35"
                        : "bg-muted/30 border-border/70"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold text-foreground">{p.titulo}</p>
                      <Link
                        to={p.rotaModulo}
                        className="text-[10px] text-primary hover:underline font-semibold shrink-0 inline-flex items-center gap-0.5"
                      >
                        {p.moduloRelacionado} <ArrowRight size={10} />
                      </Link>
                    </div>
                    <p className="text-muted-foreground leading-snug">{p.evidencia}</p>
                    <p className="text-foreground/90 font-medium leading-snug">
                      <strong>Ação recomendada:</strong> {p.impactoPlanejamento}
                    </p>
                    <p className="text-[10px] text-muted-foreground">Fonte: {p.baseLegalOuFonte}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-muted-foreground italic">Nenhum alerta crítico ativo para os limiares atuais.</p>
              )}
            </div>
          </div>

          <FonteInfo
            instituicao="PITS / Motor de Diagnóstico Unificado"
            ano={2026}
            dataConsulta="11/10/2026"
            tabela="Regras integradas com Censo 2022, PEVS, MapBiomas e INMET"
          />
        </div>
      </div>

      {/* Matriz de Quadrantes (PEL x IVS) */}
      <MatrizQuadrantes />

      {/* Série Histórica de Vegetação Nativa (com seletor 2018-2025 vs 1985-2025) */}
      <div className="pits-card space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="pits-section-title">
              Evolução Histórica da Vegetação Nativa ({serieModo === "completa" ? "1985–2025 · 41 anos" : "2018–2025"})
            </h2>
            <p className="text-xs text-muted-foreground">
              Série anual oficial MapBiomas Coleção 11 (classes florestal, savânica e campestre da Caatinga)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-border bg-muted/40 p-0.5 text-[11px]">
              <button
                type="button"
                aria-pressed={serieModo === "recente"}
                onClick={() => setSerieModo("recente")}
                className={`px-2 py-0.5 rounded font-medium ${
                  serieModo === "recente" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                }`}
              >
                2018–2025
              </button>
              <button
                type="button"
                aria-pressed={serieModo === "completa"}
                onClick={() => setSerieModo("completa")}
                className={`px-2 py-0.5 rounded font-medium ${
                  serieModo === "completa" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                }`}
              >
                1985–2025 (41 anos)
              </button>
            </div>
            <span className="text-xs px-2.5 py-1 bg-secondary/15 text-secondary border border-secondary/25 rounded-full font-semibold tabular-nums">
              Atual: {m.cobertura_nativa_pct}%
            </span>
          </div>
        </div>

        {serieHistoricaReal.length > 0 ? (
          <PitsLineChart
            data={serieHistoricaReal}
            xKey="ano"
            height={250}
            yDomain={[0, 100]}
            yUnit="%"
            lines={[
              {
                key: "vegetacao_pct",
                name: "Vegetação Nativa (%)",
                color: "hsl(var(--secondary))",
                strokeWidth: 2.5,
                dotRadius: serieModo === "completa" ? 2 : 4,
              },
            ]}
          />
        ) : (
          <div className="h-[250px] flex items-center justify-center text-xs text-muted-foreground italic">
            Dados indisponíveis
          </div>
        )}

        <FonteInfo variavel="cobertura_vegetal_nativa_2025" codigoIBGE={m.codigoIBGE} selo="MapBiomas" />
      </div>

      {/* Mapa do Território Oficial */}
      <MapaCaatinga />

      {/* Dados Territoriais e Operacionais Auditados */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          {
            label: "Vegetação Nativa",
            value: `${m.cobertura_nativa_pct}%`,
            sub: `${m.area_nativa_ha.toLocaleString("pt-BR")} ha`,
            variavel: "cobertura_vegetal_nativa_2025",
            color: "text-secondary",
          },
          {
            label: "Densidade de Biomassa",
            value: `${m.estoque_biomassa_t_ha} t/ha`,
            sub: "Média territorial IFN-CE / SFB",
            variavel: "biomassa_densidade_t_ha",
            color: "",
          },
          {
            label: "Lenha Extraída",
            value: `${(m.lenha_pevs_m3_ano / 1000).toFixed(1)}k m³/ano`,
            sub: "IBGE PEVS 2025",
            variavel: "lenha_extrativismo_vegetal",
            color: "",
          },
          {
            label: "Normal Pluviométrica",
            value: m.clima_normal_mm !== null ? `${m.clima_normal_mm} mm` : "Dados indisponíveis",
            sub: m.clima_normal_estacao ? `INMET 1991–2020 (${m.clima_normal_estacao.estacao})` : "INMET",
            variavel: "normal_pluviometrica_1991_2020",
            color: "text-hydro",
          },
          {
            label: "MapBiomas Alerta",
            value: getAlertasDisplay(),
            sub: alertasError
              ? "Falha na API SAD"
              : `${m.area_desmatamento_alertas_ha.toFixed(1)} ha validados`,
            variavel: "alertas_desmatamento_mapbiomas",
            color: m.alertas_desmatamento > 0 && !alertasError ? "text-destructive" : "",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="pits-card flex flex-col justify-between text-center last:col-span-2 md:last:col-span-1"
          >
            <div>
              <p className="pits-label text-[11px]">{stat.label}</p>
              <p className={`pits-metric text-xl sm:text-2xl mt-1 ${stat.color}`}>{stat.value}</p>
              <p className="text-[11px] text-muted-foreground mt-1">{stat.sub}</p>
            </div>
            <FonteInfo variavel={stat.variavel} codigoIBGE={m.codigoIBGE} />
          </div>
        ))}
      </div>
    </div>
  );
}
