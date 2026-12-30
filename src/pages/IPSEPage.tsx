import { useMemo } from "react";
import { usePits } from "@/context/PitsContext";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import {
  FAIXA_LITERATURA,
  IVS_PARAMETRIC_FLOOR,
  REGIMES_PEL,
  classifyIPSENorm,
  gjToMwh,
} from "@/lib/calcPits";
import { PitsRadarChart } from "@/components/charts/PitsCharts";
import MatrizQuadrantes from "@/components/MatrizQuadrantes";
import RobustezRankingCard from "@/components/ipse/RobustezRankingCard";
import IndicadorExplicado from "@/components/IndicadorExplicado";
import { Sliders, ShieldAlert, Award, RotateCcw, CloudRain } from "lucide-react";
import FonteInfo from "@/components/FonteInfo";

export default function IPSEPage() {
  const {
    selectedMunicipio: m,
    allMunicipios,
    setSelectedMunicipio,
    regimePEL,
    setRegimePEL,
    litParams,
    setLitParams,
    ivsWeights,
    adjustIvsWeight,
    droughtPenalty,
    setDroughtPenalty,
    lenteAnalitica,
    setLenteAnalitica,
    resetModelConfig,
  } = usePits();

  const regimeConfig = REGIMES_PEL[regimePEL];

  const ivsLabels = [
    { label: "Sem Rede Geral de Água", desc: "Domicílios sem ligação à rede geral (Censo 2022 T6803)", val: m.carencias.agua },
    { label: "Esgotamento Inadequado", desc: "Domicílios sem rede coletora ou fossa adequada (T6806)", val: m.carencias.esgoto },
    { label: "Lixo Não Coletado", desc: "Domicílios sem coleta direta sistemática (T6892)", val: m.carencias.lixo },
    { label: "Déficit de Rendimento Mediano", desc: "Déficit do rendimento mediano vs. SM 2022 R$ 1.212 (T10299)", val: m.carencias.renda },
  ];

  const ranking = useMemo(() => {
    return [...allMunicipios].sort((a, b) => {
      if (lenteAnalitica === "inclusao") {
        return b.IPSE_inclusao - a.IPSE_inclusao;
      }
      return b.IPSE - a.IPSE;
    });
  }, [allMunicipios, lenteAnalitica]);

  const posAtual = ranking.findIndex((r) => r.codigoIBGE === m.codigoIBGE) + 1;
  const ipseNormAtivo = lenteAnalitica === "inclusao" ? m.IPSE_inclusao_norm : m.IPSE_norm;
  const ipseBrutoAtivo = lenteAnalitica === "inclusao" ? m.IPSE_inclusao : m.IPSE;

  const radarData = [
    { metric: "Cobertura (IB)", val: m.IB, fullMark: 1 },
    { metric: "Vulnerabilidade (IVS)", val: m.IVS, fullMark: 1 },
    { metric: "Agroecologia (IIE)", val: m.IIE, fullMark: 1 },
    { metric: "Governança (IGL)", val: m.IGL, fullMark: 1 },
  ];

  const formatEnergy = (val: number | null) => {
    if (val === null || val === undefined) return "Dados indisponíveis";
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(2)} M GJ/ano`;
    if (val >= 1_000) return `${(val / 1_000).toFixed(0)} k GJ/ano`;
    return `${val.toFixed(0)} GJ/ano`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">IPSE — Índice de Potencial Socioenergético</h1>
          <p className="text-sm text-muted-foreground">
            Configuração global do modelo: alterações aqui atualizam automaticamente Dashboard, Simulador e Relatórios
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={resetModelConfig}>
          <RotateCcw size={14} className="mr-1.5" /> Restaurar padrão oficial
        </Button>
      </div>

      {/* Card da Equação e Seletor de Lente + Regime */}
      <div className="pits-card border-primary/30 space-y-4">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="space-y-2.5 text-center lg:text-left">
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
              <span className="text-xs uppercase font-bold tracking-wider text-primary">
                Especificação Matemática Oficial
              </span>
              <IndicadorExplicado
                sigla="IPSE"
                titulo="Lentes e Regimes do Modelo IPSE"
                compact
                oQueMede="Integra oferta bioenergética sustentável (PEL) e vulnerabilidade social (IVS*) sob duas perspectivas complementares."
                oQueIndicaAqui={`Em ${m.municipio}, o PEL é ${gjToMwh(m.PEL).toLocaleString("pt-BR", { maximumFractionDigits: 0 })} MWh/ano (${formatEnergy(m.PEL)}) e o IVS é ${m.IVS.toFixed(4)}.`}
                comoAfetaPlanejamento={[
                  "Prontidão (PEL ÷ IVS*): favorece municípios com alta biomassa e menor vulnerabilidade (ex.: Sobral).",
                  "Inclusão Social (PEL × IVS*): destaca municípios com muita biomassa e carência social elevada (ex.: Canindé, Tauá).",
                ]}
                formula="PEL = A_i · f_i · Y_i · PCI · η | IVS = Σ w_k·C_k | IVS* = max(IVS·(1+δ_seca), 0,05)"
                fonte="PITS / Artigo Modelo + Auditoria v2"
              />
            </div>

            <div className="p-3 bg-muted/40 rounded-xl font-mono text-sm md:text-base font-bold text-foreground border border-border/60">
              {lenteAnalitica === "inclusao"
                ? "Lente Inclusão: IPSE_inclusao = PEL × IVS*"
                : "Lente Prontidão (Artigo): IPSE = PEL ÷ IVS*"}
            </div>

            <div className="flex flex-wrap justify-center lg:justify-start gap-2 pt-1">
              <button
                type="button"
                aria-pressed={lenteAnalitica === "prontidao"}
                onClick={() => setLenteAnalitica("prontidao")}
                className={`px-3 py-1 rounded-lg text-xs font-medium border ${
                  lenteAnalitica === "prontidao"
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-muted/40 text-muted-foreground border-border"
                }`}
              >
                Prontidão Bioenergética (PEL ÷ IVS*)
              </button>
              <button
                type="button"
                aria-pressed={lenteAnalitica === "inclusao"}
                onClick={() => setLenteAnalitica("inclusao")}
                className={`px-3 py-1 rounded-lg text-xs font-medium border ${
                  lenteAnalitica === "inclusao"
                    ? "bg-secondary text-secondary-foreground border-secondary"
                    : "bg-muted/40 text-muted-foreground border-border"
                }`}
              >
                Prioridade de Inclusão Social (PEL × IVS*)
              </button>
            </div>

            <p className="text-xs text-muted-foreground max-w-xl">
              {lenteAnalitica === "prontidao"
                ? "Mede o excedente bioenergético por unidade de vulnerabilidade social. Quanto maior a biomassa e menor o IVS*, maior o índice."
                : "Combina diretamente oferta de biomassa (PEL) e vulnerabilidade social (IVS*) para identificar territórios prioritários para investimentos socioenergéticos."}
            </p>
          </div>

          <div className="flex flex-col items-center justify-center p-4 bg-primary/5 rounded-2xl border border-primary/20 min-w-[220px]">
            <p className="text-xs text-muted-foreground font-medium">
              {lenteAnalitica === "inclusao" ? "IPSE Inclusão (0–1 relativo)" : "IPSE Prontidão (0–1 relativo)"}
            </p>
            <p className="text-4xl font-extrabold text-primary my-1 tabular-nums">
              {ipseNormAtivo.toFixed(3)}
            </p>
            <p className="text-xs text-muted-foreground font-mono tabular-nums">
              Bruto: {formatEnergy(ipseBrutoAtivo)}
            </p>
            <p className="text-[11px] text-muted-foreground mt-1">
              Posição: <strong>{posAtual}º de {ranking.length}</strong>
            </p>
            <div className="mt-2 text-[11px] px-2 py-0.5 rounded bg-primary/10 text-primary font-medium">
              {classifyIPSENorm(ipseNormAtivo).label}
            </div>
          </div>
        </div>

        {/* Fórmulas componentes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 border-t border-border/50 text-xs">
          <div className="pits-block p-2.5">
            <strong>Eq. 2 — PEL:</strong> A_i · f_i · Y_i · PCI · η
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Resultado: {gjToMwh(m.PEL).toLocaleString("pt-BR", { maximumFractionDigits: 0 })} MWh/ano ({formatEnergy(m.PEL)})
            </p>
          </div>
          <div className="pits-block p-2.5">
            <strong>Eq. 4 — IVS:</strong> Σ w_k·C_k = {m.IVS.toFixed(4)}
            <p className="text-[11px] text-muted-foreground mt-0.5">
              4 dimensões reais do Censo 2022 (água, esgoto, lixo, renda). Alto = mais vulnerável.
            </p>
          </div>
          <div className="pits-block p-2.5">
            <strong>Eq. 5 — IVS*:</strong> max(IVS · (1 + δ_seca), {IVS_PARAMETRIC_FLOOR}) = {m.IVS_star.toFixed(4)}
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Penalidade climática (δ_seca = {(droughtPenalty * 100).toFixed(0)}%) com piso ε_floor = {IVS_PARAMETRIC_FLOOR}.
            </p>
          </div>
        </div>
      </div>

      {/* Sliders de Configuração Global */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Painel 1: Parâmetros PEL */}
        <div className="pits-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="pits-section-title flex items-center gap-1.5">
              <Sliders size={16} className="text-secondary" />
              Regime e Parâmetros do PEL (Eq. 2)
            </h2>
            <div className="inline-flex rounded-lg border border-border bg-muted/40 p-0.5 text-xs">
              <button
                type="button"
                aria-pressed={regimePEL === "caatinga_pmfs"}
                onClick={() => setRegimePEL("caatinga_pmfs")}
                className={`px-2.5 py-0.5 rounded font-semibold transition-colors ${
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
                className={`px-2.5 py-0.5 rounded font-semibold transition-colors ${
                  regimePEL === "floresta_energetica"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Teto Artigo
              </button>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            Área elegível de <strong>{m.municipio}</strong>: <strong className="text-foreground">{m.area_nativa_ha.toLocaleString("pt-BR")} ha</strong> (MapBiomas 2025).
            <br />
            <span className="text-[11px]">{regimeConfig.descricao} ({regimeConfig.fonte})</span>
          </p>

          {/* Fração útil f_i */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>{FAIXA_LITERATURA.f_i.label}</span>
              <span className="font-mono font-bold text-secondary">
                {(litParams.f_i * 100).toFixed(0)}% ({(m.area_nativa_ha * litParams.f_i).toLocaleString("pt-BR", { maximumFractionDigits: 0 })} ha/ciclo)
              </span>
            </div>
            <Slider
              aria-label={FAIXA_LITERATURA.f_i.label}
              value={[litParams.f_i]}
              min={regimeConfig.f_i_min}
              max={regimeConfig.f_i_max}
              step={0.05}
              onValueChange={([v]) => setLitParams((p) => ({ ...p, f_i: v }))}
            />
            <p className="text-[10px] text-muted-foreground mt-0.5">
              Padrão Caatinga PMFS: 20% em talhões rotativos (ciclo 15–20 anos). Modo Artigo: 100%.
            </p>
          </div>

          {/* Produtividade Y_i */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>{FAIXA_LITERATURA.Y_i.label}</span>
              <span className="font-mono tabular-nums font-bold text-secondary">
                {litParams.Y_i.toFixed(1)} {FAIXA_LITERATURA.Y_i.unit}
              </span>
            </div>
            <Slider
              aria-label={FAIXA_LITERATURA.Y_i.label}
              value={[litParams.Y_i]}
              min={regimeConfig.Y_i_min}
              max={regimeConfig.Y_i_max}
              step={0.1}
              onValueChange={([v]) => setLitParams((p) => ({ ...p, Y_i: v }))}
            />
            <p className="text-[10px] text-muted-foreground mt-0.5">
              Faixa do regime selecionado: {regimeConfig.Y_i_min} a {regimeConfig.Y_i_max} t·ha⁻¹·ano⁻¹ (base seca).
            </p>
          </div>

          {/* PCI */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>{FAIXA_LITERATURA.PCI.label}</span>
              <span className="font-mono tabular-nums font-bold text-secondary">
                {litParams.PCI.toFixed(1)} {FAIXA_LITERATURA.PCI.unit}
              </span>
            </div>
            <Slider
              aria-label={FAIXA_LITERATURA.PCI.label}
              value={[litParams.PCI]}
              min={FAIXA_LITERATURA.PCI.min}
              max={FAIXA_LITERATURA.PCI.max}
              step={0.5}
              onValueChange={([v]) => setLitParams((p) => ({ ...p, PCI: v }))}
            />
          </div>

          {/* Eficiência eta */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>{FAIXA_LITERATURA.eta.label}</span>
              <span className="font-mono tabular-nums font-bold text-secondary">
                {(litParams.eta * 100).toFixed(0)}%
              </span>
            </div>
            <Slider
              aria-label={FAIXA_LITERATURA.eta.label}
              value={[litParams.eta]}
              min={FAIXA_LITERATURA.eta.min}
              max={FAIXA_LITERATURA.eta.max}
              step={0.01}
              onValueChange={([v]) => setLitParams((p) => ({ ...p, eta: v }))}
            />
          </div>

          {/* Penalidade de Seca δ_seca */}
          <div className="pt-2 border-t border-border/50 space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span>Penalidade por Seca (δ_seca — Eq. 5)</span>
              <span className="font-mono tabular-nums font-bold text-destructive">
                +{(droughtPenalty * 100).toFixed(0)}%
              </span>
            </div>
            <Slider
              aria-label="Penalidade por seca delta seca"
              value={[droughtPenalty]}
              min={0}
              max={0.5}
              step={0.05}
              onValueChange={([v]) => setDroughtPenalty(v)}
            />
            <div className="flex items-center justify-between text-[10px] text-muted-foreground">
              <span>
                {m.clima_2024_valida && m.deficit_pluviometrico_2024 !== null
                  ? `Déficit observado INMET 2024 vs Normal: ${(m.deficit_pluviometrico_2024 * 100).toFixed(1)}%`
                  : `Série INMET 2024 incompleta (${m.clima_2024_completude_pct}%) — ajuste manual disponível`}
              </span>
              {m.clima_2024_valida && m.deficit_pluviometrico_2024 !== null && (
                <button
                  type="button"
                  onClick={() => setDroughtPenalty(Math.min(0.5, Number(m.deficit_pluviometrico_2024!.toFixed(2))))}
                  className="inline-flex items-center gap-1 text-primary hover:underline font-semibold"
                >
                  <CloudRain size={11} /> Usar déficit INMET
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Painel 2: Pesos do IVS */}
        <div className="pits-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="pits-section-title flex items-center gap-1.5">
              <ShieldAlert size={16} className="text-accent-readable" />
              Pesos das Carências do IVS (Censo 2022)
            </h2>
            <span className="text-[10px] px-2 py-0.5 rounded bg-muted text-muted-foreground font-semibold">
              Soma = 100%
            </span>
          </div>

          <div className="p-3 pits-alert-warning rounded-lg text-xs">
            <strong>Transparência Metodológica:</strong> O padrão oficial adotado é equiponderado (<strong>25% / 25% / 25% / 25%</strong>) sobre 4 variáveis reais do Censo 2022. Os sliders permitem testar sensibilidade ou aplicar futura calibração por <strong>AHP</strong>.
          </div>

          {ivsWeights.map((w, i) => (
            <div key={i}>
              <div className="flex justify-between text-xs mb-1">
                <div>
                  <span className="font-medium text-foreground">
                    {ivsLabels[i].label}{" "}
                    <span className="text-muted-foreground font-mono tabular-nums">
                      ({(ivsLabels[i].val * 100).toFixed(1)}% em {m.municipio})
                    </span>
                  </span>
                  <p className="text-[10px] text-muted-foreground">{ivsLabels[i].desc}</p>
                </div>
                <span className="font-mono tabular-nums font-bold text-foreground">
                  {(w * 100).toFixed(0)}%
                </span>
              </div>
              <Slider
                aria-label={`Peso IVS: ${ivsLabels[i].label}`}
                value={[w]}
                min={0.05}
                max={0.60}
                step={0.01}
                onValueChange={([v]) => adjustIvsWeight(i, v)}
              />
            </div>
          ))}

          <div className="pt-2 text-xs flex justify-between text-muted-foreground border-t border-border/50">
            <span>IVS Resultante ({m.municipio}):</span>
            <span className="font-mono font-bold text-foreground">{m.IVS.toFixed(4)}</span>
          </div>
        </div>
      </div>

      {/* Matriz de Quadrantes + Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <MatrizQuadrantes />
        </div>
        <div className="pits-card flex flex-col justify-between">
          <div>
            <h2 className="pits-section-title mb-2">
              Perfil Multidimensional — {m.municipio}
            </h2>
            <p className="text-xs text-muted-foreground mb-4">
              Nota: em <strong>IVS</strong>, valores mais altos indicam maior vulnerabilidade; em IB, IIE e IGL, valores mais altos indicam maior cobertura ou capacidade.
            </p>
            <PitsRadarChart data={radarData} dataKey="val" angleKey="metric" height={260} />
          </div>
          <FonteInfo
            instituicao="PITS / Indicadores Auditados"
            ano={2026}
            dataConsulta="11/10/2026"
            tabela="IB, IVS, IIE e IGL"
          />
        </div>
      </div>

      {/* Ranking Completo (sempre visível para transparência) */}
      <div className="pits-card space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="pits-section-title flex items-center gap-2">
              <Award size={18} className="text-primary" />
              Ranking Municipal — {lenteAnalitica === "inclusao" ? "Prioridade de Inclusão Social (PEL × IVS*)" : "Prontidão Bioenergética (PEL ÷ IVS*)"}
            </h2>
            <p className="text-xs text-muted-foreground">
              Ordenação dinâmica conforme regime, parâmetros e lente selecionados. Clique em um município para ativá-lo.
            </p>
          </div>
          <span className="text-xs font-bold text-primary">
            {m.municipio}: {posAtual}º de {ranking.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="text-left py-2.5 px-3">#</th>
                <th className="text-left py-2.5 px-3">Município</th>
                <th className="text-right py-2.5 px-3">Veg. Nativa (ha)</th>
                <th className="text-right py-2.5 px-3">PEL (MWh/ano)</th>
                <th className="text-right py-2.5 px-3">IVS</th>
                <th className="text-right py-2.5 px-3">IVS*</th>
                <th className="text-right py-2.5 px-3 font-semibold text-foreground">IPSE Bruto</th>
                <th className="text-right py-2.5 px-3 font-bold text-primary">Norm (0–1)</th>
                <th className="text-left py-2.5 px-3">Quadrante</th>
              </tr>
            </thead>
            <tbody>
              {ranking.map((mu, i) => {
                const isSelected = mu.codigoIBGE === m.codigoIBGE;
                const normVal = lenteAnalitica === "inclusao" ? mu.IPSE_inclusao_norm : mu.IPSE_norm;
                const brutoVal = lenteAnalitica === "inclusao" ? mu.IPSE_inclusao : mu.IPSE;
                return (
                  <tr
                    key={mu.codigoIBGE}
                    onClick={() => setSelectedMunicipio(mu)}
                    className={`border-b border-border/40 cursor-pointer transition-colors ${
                      isSelected ? "bg-primary/10 font-medium" : "hover:bg-muted/40"
                    }`}
                  >
                    <td className="py-2.5 px-3 text-xs tabular-nums">{i + 1}</td>
                    <td className="py-2.5 px-3 font-medium">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedMunicipio(mu);
                        }}
                        className="text-left hover:text-primary rounded"
                      >
                        {mu.municipio}
                      </button>
                      {isSelected && (
                        <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-primary text-primary-foreground font-normal">
                          Ativo
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs">
                      {mu.area_nativa_ha.toLocaleString("pt-BR")}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs">
                      {gjToMwh(mu.PEL).toLocaleString("pt-BR", { maximumFractionDigits: 0 })}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs">{mu.IVS.toFixed(4)}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs">{mu.IVS_star.toFixed(4)}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-xs font-semibold">
                      {formatEnergy(brutoVal)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-sm font-bold text-primary">
                      {normVal.toFixed(3)}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-muted-foreground">
                      {mu.quadrante.titulo}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <FonteInfo
          instituicao="PITS / IBGE Censo 2022 e MapBiomas Col. 11"
          ano={2026}
          dataConsulta="11/10/2026"
          tabela="Min-Max intermunicipal sobre IPSE Prontidão e Inclusão"
          url="https://brasil.mapbiomas.org/downloads/estatisticas/"
        />
      </div>

      {/* Análise de Robustez e Sensibilidade Global (OCDE/JRC + Sobol) */}
      <RobustezRankingCard />
    </div>
  );
}
