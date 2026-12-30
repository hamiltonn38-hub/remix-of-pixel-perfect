import { useState, useMemo } from "react";
import type { MunicipioPits } from "@/data/municipiosData";
import type { CenarioVars, SimulacaoContexto } from "@/lib/calcSimulador";
import {
  calcFronteiraParetoSimulador,
  type ParetoPortfolioPonto,
} from "@/lib/calcSensibilidade";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import IndicadorExplicado from "@/components/IndicadorExplicado";
import FonteInfo from "@/components/FonteInfo";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  type TooltipProps,
} from "recharts";
import { Compass, Zap, Users, Scale, CheckCircle2 } from "lucide-react";

interface ParetoOtimizadorCardProps {
  municipio: MunicipioPits;
  horizonte: number;
  anoInicial: number;
  simContext: SimulacaoContexto;
  onAplicarPortfolio: (vars: CenarioVars, rotulo: string) => void;
}

function fmt(val: number, digits = 0): string {
  return val.toLocaleString("pt-BR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function ParetoTooltip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const p = payload[0]?.payload as ParetoPortfolioPonto | undefined;
  if (!p) return null;
  const labels: Record<ParetoPortfolioPonto["perfil"], string> = {
    max_energia: "Máximo Ganho Bioenergético",
    equilibrado: "Portfólio Equilibrado (Joelho/Utopia)",
    max_inclusao: "Máxima Inclusão Social",
    intermediario: "Solução Pareto Intermediária",
  };
  return (
    <div
      style={{
        background: "hsl(var(--card))",
        color: "hsl(var(--foreground))",
        border: "1px solid hsl(var(--border))",
        borderRadius: 8,
        padding: "8px 12px",
        fontSize: 12,
      }}
    >
      <p style={{ fontWeight: 700, marginBottom: 4 }}>{labels[p.perfil]}</p>
      <p>
        Alocação: <strong>{p.alocacaoBioenergiaPct}% Bioenergia</strong> /{" "}
        <strong>{p.alocacaoSocialPct}% Social</strong>
      </p>
      <p>
        ΔPEL: <strong>+{fmt(p.deltaPelMWh, 0)} MWh/ano</strong>
      </p>
      <p>
        Redução IVS: <strong>-{p.reducaoIVS.toFixed(4)}</strong>
      </p>
      <p>
        IPSE Projetado: <strong>{p.ipseNormFinal.toFixed(3)}</strong> ({p.quadranteFinal})
      </p>
    </div>
  );
}

export default function ParetoOtimizadorCard({
  municipio,
  horizonte,
  anoInicial,
  simContext,
  onAplicarPortfolio,
}: ParetoOtimizadorCardProps) {
  const [maxHaAno, setMaxHaAno] = useState<number>(350);
  const [maxSocialPP, setMaxSocialPP] = useState<number>(40);
  const [orcamentoPsaMax, setOrcamentoPsaMax] = useState<number>(300000);

  const pareto = useMemo(
    () =>
      calcFronteiraParetoSimulador(municipio, simContext, {
        horizonte,
        anoInicial,
        maxHaAno,
        maxSocialPP,
        orcamentoPsaMax,
        passos: 20,
      }),
    [municipio, simContext, horizonte, anoInicial, maxHaAno, maxSocialPP, orcamentoPsaMax]
  );

  const getColor = (perfil: ParetoPortfolioPonto["perfil"]) => {
    if (perfil === "equilibrado") return "hsl(var(--primary))";
    if (perfil === "max_energia") return "hsl(var(--secondary))";
    if (perfil === "max_inclusao") return "hsl(var(--hydro))";
    return "hsl(var(--muted-foreground))";
  };

  const destaquesList = [
    {
      key: "equilibrado",
      titulo: "Equilibrado (Ponto Joelho)",
      subtitulo: "Menor distância ao Ponto Utopia (ΔPEL × -ΔIVS)",
      icon: Scale,
      accentClass: "border-primary/40 bg-primary/5",
      ponto: pareto.destaques.equilibrado,
    },
    {
      key: "maxEnergia",
      titulo: "Máximo Ganho Bioenergético",
      subtitulo: "Prioriza restauração PMFS, SAFs e proteção PSA",
      icon: Zap,
      accentClass: "border-secondary/40 bg-secondary/5",
      ponto: pareto.destaques.maxEnergia,
    },
    {
      key: "maxInclusao",
      titulo: "Máxima Inclusão Social",
      subtitulo: "Prioriza redução proporcional das carências do IVS",
      icon: Users,
      accentClass: "border-hydro/40 bg-hydro/5",
      ponto: pareto.destaques.maxInclusao,
    },
  ];

  return (
    <div className="pits-card space-y-5 border-primary/25">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
        <div>
          <h2 className="pits-section-title flex items-center gap-2">
            <Compass size={19} className="text-primary shrink-0" />
            Otimizador Multiobjetivo — Fronteira de Pareto (ΔPEL × −ΔIVS)
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {pareto.fronteira.length} portfólios não-dominados extraídos de {pareto.candidatosAvaliados} cenários físicos avaliados em {municipio.municipio} ({anoInicial}–{anoInicial + horizonte}).
          </p>
        </div>

        <IndicadorExplicado
          titulo="Otimização Multiobjetivo (Fronteira de Pareto)"
          compact
          oQueMede="Identifica combinações de políticas públicas onde não é possível aumentar o ganho energético (ΔPEL) sem abrir mão de parte da redução de vulnerabilidade social (-ΔIVS), dado um limite de capacidade operacional."
          oQueIndicaAqui={`Em ${municipio.municipio} (${horizonte} anos), o portfólio equilibrado gera +${fmt(pareto.destaques.equilibrado.deltaPelMWh)} MWh/ano e reduz o IVS em ${pareto.destaques.equilibrado.reducaoIVS.toFixed(4)} pontos.`}
          comoAfetaPlanejamento={[
            "Substitui tentativa-e-erro manual por escolhas tecnicamente eficientes (não-dominadas).",
            "Permite aplicar qualquer portfólio diretamente nos sliders do simulador acima com um clique.",
          ]}
          formula="max [ΔPEL(x), -ΔIVS(x)] sujeito a limites de área (ha/ano), esforço social (p.p.) e teto PSA"
          fonte="Motor físico calcSimulador.ts + filtragem exata de dominância de Pareto"
          limitacoes="Representa fronteira física sob restrições de esforço configuradas pelo gestor; custos unitários reais variam por licitação municipal."
        />
      </div>

      {/* Sliders de restrição de esforço */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pits-block p-3.5">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span>Teto Área (Reflor. + SAF)</span>
            <span className="font-mono tabular-nums font-bold text-secondary">{maxHaAno} ha/ano</span>
          </div>
          <Slider
            aria-label="Teto anual de área de reflorestamento e SAF em hectares por ano"
            value={[maxHaAno]}
            min={100}
            max={500}
            step={25}
            onValueChange={([v]) => setMaxHaAno(v)}
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span>Esforço Social Combinado (IVS)</span>
            <span className="font-mono tabular-nums font-bold text-hydro">{maxSocialPP} p.p.</span>
          </div>
          <Slider
            aria-label="Esforço social combinado de redução do IVS em pontos percentuais"
            value={[maxSocialPP]}
            min={10}
            max={60}
            step={5}
            onValueChange={([v]) => setMaxSocialPP(v)}
          />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span>Teto Anual PSA Conservação</span>
            <span className="font-mono tabular-nums font-bold text-primary">
              R$ {(orcamentoPsaMax / 1000).toFixed(0)}k/ano
            </span>
          </div>
          <Slider
            aria-label="Teto anual de orçamento para PSA de conservação em reais"
            value={[orcamentoPsaMax]}
            min={0}
            max={500000}
            step={50000}
            onValueChange={([v]) => setOrcamentoPsaMax(v)}
          />
        </div>
      </div>

      {/* Gráfico de Dispersão Pareto + 3 Portfólios Destaque */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-center">
        <div className="xl:col-span-6 pits-block p-3">
          <p className="text-xs font-semibold mb-1">
            Curva de Trade-off Não-Dominada ({municipio.municipio})
          </p>
          <p className="text-[11px] text-muted-foreground mb-2">
            Eixo X: Ganho de Energia ΔPEL (MWh/ano) • Eixo Y: Redução de Vulnerabilidade (−ΔIVS)
          </p>
          <ResponsiveContainer width="100%" height={250}>
            <ScatterChart margin={{ top: 10, right: 16, bottom: 20, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                type="number"
                dataKey="deltaPelMWh"
                name="ΔPEL (MWh/ano)"
                tick={{ fontSize: 11 }}
                stroke="hsl(var(--muted-foreground))"
                label={{
                  value: "ΔPEL (MWh/ano) →",
                  position: "insideBottom",
                  offset: -10,
                  fontSize: 10,
                  fill: "hsl(var(--muted-foreground))",
                }}
              />
              <YAxis
                type="number"
                dataKey="reducaoIVS"
                name="Redução IVS"
                tick={{ fontSize: 11 }}
                stroke="hsl(var(--muted-foreground))"
                label={{
                  value: "−ΔIVS (pts) ↑",
                  angle: -90,
                  position: "insideLeft",
                  fontSize: 10,
                  fill: "hsl(var(--muted-foreground))",
                }}
              />
              <Tooltip content={<ParetoTooltip />} />
              <Scatter name="Fronteira de Pareto" data={pareto.fronteira}>
                {pareto.fronteira.map((entry) => (
                  <Cell
                    key={entry.id}
                    fill={getColor(entry.perfil)}
                    r={entry.perfil === "intermediario" ? 4 : 7}
                  />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        <div className="xl:col-span-6 grid grid-cols-1 gap-3">
          {destaquesList.map(({ key, titulo, subtitulo, icon: Icon, accentClass, ponto }) => (
            <div
              key={key}
              className={`p-3.5 rounded-xl border ${accentClass} flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <Icon size={14} />
                  <span>{titulo}</span>
                  <span className="text-[10px] font-mono font-normal px-1.5 py-0.5 rounded bg-background/70 border border-border/60">
                    {ponto.alocacaoBioenergiaPct}% Bio / {ponto.alocacaoSocialPct}% Social
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground">{subtitulo}</p>
                <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs font-mono">
                  <span>
                    ΔPEL: <strong>+{fmt(ponto.deltaPelMWh)} MWh/ano</strong>
                  </span>
                  <span>
                    IVS: <strong>-{ponto.reducaoIVS.toFixed(4)}</strong>
                  </span>
                  <span>
                    IPSE: <strong>{ponto.ipseNormFinal.toFixed(3)}</strong>
                  </span>
                </div>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="text-xs shrink-0 bg-background/80"
                onClick={() => onAplicarPortfolio(ponto.vars, titulo)}
              >
                <CheckCircle2 size={13} className="mr-1" /> Aplicar nos Sliders
              </Button>
            </div>
          ))}
        </div>
      </div>

      <FonteInfo
        instituicao="Otimizador Pareto PITS (calcSensibilidade.ts + calcSimulador.ts)"
        ano={anoInicial + horizonte}
        dataConsulta="15/12/2026"
        tabela="Fronteira exata de soluções não-dominadas"
      />
    </div>
  );
}
