import { useState, useMemo } from "react";
import { usePits } from "@/context/PitsContext";
import {
  calcRobustezRankingMC,
  calcSensibilidadeSobolIPSE,
} from "@/lib/calcSensibilidade";
import { PitsBarChart } from "@/components/charts/PitsCharts";
import IndicadorExplicado from "@/components/IndicadorExplicado";
import FonteInfo from "@/components/FonteInfo";
import { Switch } from "@/components/ui/switch";
import { ShieldCheck, Activity, Layers } from "lucide-react";

function fmt(val: number, digits = 0): string {
  return val.toLocaleString("pt-BR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export default function RobustezRankingCard() {
  const {
    selectedMunicipio: m,
    allMunicipios,
    setSelectedMunicipio,
    lenteAnalitica,
    regimePEL,
  } = usePits();

  const [incluirIncertezaPEL, setIncluirIncertezaPEL] = useState<boolean>(true);
  const [incluirIncertezaSeca, setIncluirIncertezaSeca] = useState<boolean>(true);

  const mc = useMemo(
    () =>
      calcRobustezRankingMC(allMunicipios, {
        iteracoes: 600,
        seed: 42,
        lente: lenteAnalitica,
        regime: regimePEL,
        incluirIncertezaPEL,
        incluirIncertezaSeca,
      }),
    [allMunicipios, lenteAnalitica, regimePEL, incluirIncertezaPEL, incluirIncertezaSeca]
  );

  const sobol = useMemo(
    () =>
      calcSensibilidadeSobolIPSE(m, {
        amostrasBase: 256,
        seed: 101,
        lente: lenteAnalitica,
        regime: regimePEL,
      }),
    [m, lenteAnalitica, regimePEL]
  );

  const sobolChartData = useMemo(
    () =>
      sobol.fatores.map((f) => ({
        fator: f.fator,
        participacao: f.participacaoSTPct,
      })),
    [sobol]
  );

  const munAtualMC = mc.municipios.find((r) => r.codigoIBGE === m.codigoIBGE);

  return (
    <div className="pits-card space-y-5 border-secondary/30">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
        <div>
          <h2 className="pits-section-title flex items-center gap-2">
            <ShieldCheck size={19} className="text-secondary shrink-0" />
            Análise de Robustez e Sensibilidade Global (OCDE/JRC &amp; Sobol)
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {mc.iteracoes} simulações Monte Carlo determinísticas (semente {mc.seed}) sobre pesos do IVS (Dirichlet no simplex) e faixas auditadas da literatura.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <IndicadorExplicado
            titulo="Robustez Estatística do Ranking IPSE (OCDE/JRC)"
            compact
            oQueMede="Avalia o quanto a ordenação municipal e os quadrantes do IPSE permanecem estáveis quando variamos simultaneamente os 4 pesos do IVS no simplex (Σ w_k = 1), os parâmetros biofísicos da literatura (Y_i, f_i, PCI, η) e o estresse hídrico (δ_seca)."
            oQueIndicaAqui={
              munAtualMC
                ? `Sob a lente ${lenteAnalitica === "inclusao" ? "Inclusão Social" : "Prontidão"}, ${m.municipio} ocupa oficialmente o ${munAtualMC.rankBase}º lugar, com intervalo [P5, P95] de ${munAtualMC.rankP5}º a ${munAtualMC.rankP95}º e estabilidade de quadrante de ${munAtualMC.estabilidadeQuadrantePct}%. A correlação média de Spearman global é ${mc.spearmanMedio.toFixed(4)}.`
                : `Correlação média de Spearman global: ${mc.spearmanMedio.toFixed(4)}.`
            }
            comoAfetaPlanejamento={[
              "Correlação de Spearman acima de 0,85 demonstra que as prioridades territoriais são estruturais, não artefatos de escolha arbitrária de pesos.",
              "Os índices de Sobol (ST) mostram quais parâmetros mais influenciam a incerteza absoluta do IPSE em cada município, orientando levantamentos prioritários em campo.",
            ]}
            formula="w ~ Dirichlet(1,1,1,1) | ρ = corr(rank_base, rank_sim) | S_Ti = (1 / 2N·Var(Y)) · Σ (f(A) - f(AB_i))²"
            fonte="OCDE/JRC (2008) Handbook on Constructing Composite Indicators; Saltelli (2010); Jansen (1999)"
            limitacoes="Assume independência entre variações locais de produtividade florestal e pesos do IVS; não altera o IPSE oficial (ΔIPSE = 0)."
          />
        </div>
      </div>

      {/* Controles de fontes de incerteza + 3 KPIs globais */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-5 pits-block p-3.5 space-y-3 flex flex-col justify-center">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Fontes de Incerteza Ativas (além dos pesos IVS)
          </span>
          <div className="flex items-center justify-between gap-2 text-xs">
            <label htmlFor="mc-incerteza-pel" className="cursor-pointer">
              Variabilidade biofísica do PEL (Y_i, f_i, PCI, η)
            </label>
            <Switch
              id="mc-incerteza-pel"
              checked={incluirIncertezaPEL}
              onCheckedChange={setIncluirIncertezaPEL}
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <label htmlFor="mc-incerteza-seca" className="cursor-pointer">
              Estresse hídrico / penalidade de seca (δ_seca: 0–30%)
            </label>
            <Switch
              id="mc-incerteza-seca"
              checked={incluirIncertezaSeca}
              onCheckedChange={setIncluirIncertezaSeca}
            />
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="pits-block p-3.5 flex flex-col justify-between">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase flex items-center gap-1">
              <Activity size={13} className="text-primary" /> Spearman médio <span className="normal-case">(ρ̄)</span>
            </span>
            <p className="text-2xl font-extrabold font-mono tabular-nums text-primary mt-1">
              {mc.spearmanMedio.toFixed(4)}
            </p>
            <p className="text-[11px] text-muted-foreground">
              P5 (pior 5%): <strong className="font-mono tabular-nums">{mc.spearmanP5.toFixed(4)}</strong>
            </p>
          </div>

          <div className="pits-block p-3.5 flex flex-col justify-between">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase flex items-center gap-1">
              <Activity size={13} className="text-secondary" /> Kendall tau-b <span className="normal-case">(τ̄)</span>
            </span>
            <p className="text-2xl font-extrabold font-mono tabular-nums text-secondary mt-1">
              {mc.kendallTauMedio.toFixed(4)}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Concordância ordinal par a par
            </p>
          </div>

          <div className="pits-block p-3.5 flex flex-col justify-between">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase flex items-center gap-1">
              <Layers size={13} className="text-hydro" /> Estab. Quadrante
            </span>
            <p className="text-2xl font-extrabold font-mono tabular-nums text-hydro mt-1">
              {mc.estabilidadeMediaQuadrantePct.toFixed(1)}%
            </p>
            <p className="text-[11px] text-muted-foreground">
              Média dos 10 municípios-piloto
            </p>
          </div>
        </div>
      </div>

      {/* Tabela de estabilidade de postos + Gráfico Sobol do município ativo */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-7 overflow-x-auto border border-border/60 rounded-xl">
          <table className="w-full text-xs">
            <thead className="bg-muted/50">
              <tr className="border-b border-border text-muted-foreground">
                <th className="text-left py-2 px-2.5 font-semibold">Oficial</th>
                <th className="text-left py-2 px-2.5 font-semibold">Município</th>
                <th className="text-center py-2 px-2.5 font-semibold">[P5, P95]</th>
                <th className="text-right py-2 px-2.5 font-semibold">Top 3</th>
                <th className="text-right py-2 px-2.5 font-semibold">Estab. Quad.</th>
                <th className="text-right py-2 px-2.5 font-semibold">PEL P5–P95 (MWh)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {mc.municipios.map((row) => {
                const isActive = row.codigoIBGE === m.codigoIBGE;
                const fullMun = allMunicipios.find((item) => item.codigoIBGE === row.codigoIBGE);
                return (
                  <tr
                    key={row.codigoIBGE}
                    onClick={() => fullMun && setSelectedMunicipio(fullMun)}
                    className={`cursor-pointer transition-colors ${
                      isActive ? "bg-primary/10 font-medium" : "hover:bg-muted/30"
                    }`}
                  >
                    <td className="py-2 px-2.5 font-mono tabular-nums font-bold">{row.rankBase}º</td>
                    <td className="py-2 px-2.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (fullMun) setSelectedMunicipio(fullMun);
                        }}
                        className="text-left hover:text-primary rounded"
                      >
                        {row.municipio}
                      </button>
                    </td>
                    <td className="py-2 px-2.5 text-center font-mono tabular-nums">
                      [{row.rankP5}º, {row.rankP95}º]
                    </td>
                    <td className="py-2 px-2.5 text-right font-mono tabular-nums">{row.probTop3Pct.toFixed(0)}%</td>
                    <td className="py-2 px-2.5 text-right font-mono tabular-nums text-secondary font-semibold">
                      {row.estabilidadeQuadrantePct.toFixed(1)}%
                    </td>
                    <td className="py-2 px-2.5 text-right font-mono tabular-nums text-[11px] text-muted-foreground whitespace-nowrap">
                      {fmt(row.pelP5MWh)} – {fmt(row.pelP95MWh)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="xl:col-span-5 pits-block p-3.5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold mb-0.5">
              Decomposição de Variância (Sobol S_T) — {m.municipio}
            </h3>
            <p className="text-[11px] text-muted-foreground mb-3">
              Participação (%) de cada fator na variância do IPSE bruto (estimador Jansen, N={sobol.amostrasBase}).
            </p>
            <PitsBarChart
              data={sobolChartData}
              xKey="fator"
              layout="vertical"
              yLabelWidth={78}
              xUnit="%"
              height={225}
              bars={[
                {
                  key: "participacao",
                  name: "Participação S_T (%)",
                  color: "hsl(var(--primary))",
                },
              ]}
            />
          </div>
          <p className="text-[11px] text-muted-foreground mt-2">
            Fator dominante: <strong>{sobol.fatores[0]?.rotulo}</strong> ({sobol.fatores[0]?.participacaoSTPct}% de S_T).
          </p>
        </div>
      </div>

      <FonteInfo
        instituicao="OCDE/JRC (2008); Saltelli (2010); Jansen (1999) — Auditoria PITS"
        ano={2026}
        dataConsulta="15/12/2026"
        tabela="calcSensibilidade.ts + docs/SENSIBILIDADE_IPSE.md (ΔIPSE = 0)"
      />
    </div>
  );
}
