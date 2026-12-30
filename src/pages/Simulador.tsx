import { useState, useMemo, useCallback, useEffect } from "react";
import { usePits } from "@/context/PitsContext";
import { Slider } from "@/components/ui/slider";
import { PitsLineChart } from "@/components/charts/PitsCharts";
import { ArrowUp, ArrowDown, Save, Trash2, Eye, BookOpen, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { calcMediana, gjToMwh, REGIMES_PEL } from "@/lib/calcPits";
import {
  calcProjecaoSimulada,
  DEFAULT_CENARIO_VARS,
  type CenarioVars,
} from "@/lib/calcSimulador";
import FonteInfo from "@/components/FonteInfo";
import Detalhes from "@/components/Detalhes";
import IndicadorExplicado from "@/components/IndicadorExplicado";
import ParetoOtimizadorCard from "@/components/simulador/ParetoOtimizadorCard";

interface CenarioSalvo {
  nome: string;
  vars: CenarioVars;
  cor: string;
}

const CORES_CENARIOS = ["hsl(var(--secondary))", "hsl(var(--hydro))", "hsl(var(--accent))"];
const NOMES_DEFAULT = ["Cenário A", "Cenário B", "Cenário C"];

export default function Simulador() {
  const {
    selectedMunicipio: m,
    allMunicipios,
    litParams,
    ivsWeights,
    droughtPenalty,
    lenteAnalitica,
    regimePEL,
  } = usePits();

  const [horizonte, setHorizonte] = useState(10);
  const anoInicial = useMemo(() => new Date().getFullYear(), []);
  const [vars, setVars] = useState<CenarioVars>({ ...DEFAULT_CENARIO_VARS });

  const [cenariosSalvos, setCenariosSalvos] = useState<CenarioSalvo[]>(() => {
    try {
      const stored = localStorage.getItem("pits_cenariosSalvos_v2");
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore storage errors
    }
    return [];
  });
  const [comparando, setComparando] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("pits_cenariosSalvos_v2", JSON.stringify(cenariosSalvos));
    } catch {
      // ignore
    }
  }, [cenariosSalvos]);

  const setVar = (key: keyof CenarioVars, val: number) =>
    setVars((p) => ({ ...p, [key]: val }));

  const simContext = useMemo(() => {
    const valoresLente = allMunicipios.map((mu) =>
      lenteAnalitica === "inclusao" ? mu.IPSE_inclusao : mu.IPSE
    );
    return {
      litParams,
      ivsWeights,
      droughtPenalty,
      lenteAnalitica,
      refMinIPSE: Math.min(...valoresLente),
      refMaxIPSE: Math.max(...valoresLente),
      medianaPel: calcMediana(allMunicipios.map((mu) => mu.PEL)),
      medianaIvs: calcMediana(allMunicipios.map((mu) => mu.IVS)),
    };
  }, [allMunicipios, litParams, ivsWeights, droughtPenalty, lenteAnalitica]);

  const projecao = useMemo(
    () => calcProjecaoSimulada(m, vars, horizonte, anoInicial, simContext),
    [m, vars, horizonte, anoInicial, simContext]
  );

  const chartData = useMemo(() => {
    if (!comparando || cenariosSalvos.length === 0) return projecao;
    const base: Record<string, number>[] = projecao.map((p) => ({
      ano: p.ano,
      base: p.base,
      simulado: p.simulado,
      meta: p.meta,
    }));
    cenariosSalvos.forEach((c, idx) => {
      const proj = calcProjecaoSimulada(m, c.vars, horizonte, anoInicial, simContext);
      proj.forEach((p, i) => {
        base[i][`cenario_${idx}`] = p.simulado;
      });
    });
    return base;
  }, [projecao, cenariosSalvos, comparando, horizonte, m, anoInicial, simContext]);

  const salvarCenario = useCallback(() => {
    if (cenariosSalvos.length >= 3) {
      toast.error("Máximo de 3 cenários salvos simultâneos");
      return;
    }
    const idx = cenariosSalvos.length;
    setCenariosSalvos((prev) => [
      ...prev,
      {
        nome: NOMES_DEFAULT[idx],
        vars: { ...vars },
        cor: CORES_CENARIOS[idx],
      },
    ]);
    toast.success(`${NOMES_DEFAULT[idx]} salvo!`);
  }, [cenariosSalvos, vars]);

  const removerCenario = (idx: number) => {
    setCenariosSalvos((prev) => prev.filter((_, i) => i !== idx));
    toast.info("Cenário removido");
  };

  const carregarCenario = (c: CenarioSalvo) => {
    setVars({ ...c.vars });
    toast.info(`Carregado: ${c.nome}`);
  };

  const impactoFinal = projecao[projecao.length - 1];
  const deltaNorm = Number((impactoFinal.simulado - impactoFinal.base).toFixed(3));
  const deltaPelMwh = Number((impactoFinal.pelSimuladoMWh - gjToMwh(impactoFinal.pelBaseGJ)).toFixed(0));
  const deltaIvs = Number((impactoFinal.ivsSimulado - impactoFinal.ivsBase).toFixed(4));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">Simulador Físico de Cenários ("E se?")</h1>
          <p className="text-sm text-muted-foreground">
            Simulação biofísica e socioeconômica — {m.municipio} ({anoInicial}–{anoInicial + horizonte}) • Regime: {REGIMES_PEL[regimePEL].shortLabel} • Lente: {lenteAnalitica === "inclusao" ? "Inclusão Social" : "Prontidão"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <IndicadorExplicado
            titulo="Simulador Físico de Planejamento Municipal"
            compact
            oQueMede="Testa o efeito acumulado de políticas municipais reais (restauração de Caatinga, novos SAFs, substituição de lenha PEVS, PSA de conservação e redução de carências do IVS) ao longo de 5, 10 ou 20 anos."
            oQueIndicaAqui={`Em ${m.municipio}, as metas configuradas elevam o PEL em ${deltaPelMwh >= 0 ? "+" : ""}${deltaPelMwh.toLocaleString("pt-BR")} MWh/ano, alteram o IVS em ${deltaIvs.toFixed(4)} e poupam ${impactoFinal.lenhaPoupadaM3Ano.toLocaleString("pt-BR")} m³/ano de lenha.`}
            comoAfetaPlanejamento={[
              "Permite testar combinações de política social (saneamento/renda) e ambiental (PMFS/SAFs/PSA) para deslocar o município para um quadrante superior.",
            ]}
            formula="PEL_sim = PEL(A_nativa_sim, Y_i, f_i) + PEL(A_SAF, 10, 1.0) | IVS_sim = Σ w_k·(C_k - ΔC_k)"
            fonte="Dados reais de MapBiomas Col. 11, IBGE Censo 2022, PEVS 2025 e Censo Agro 2017"
            limitacoes="Projeção paramétrica do tipo 'E se?': os ritmos anuais escolhidos dependem de execução orçamentária, assistência técnica e licenciamento ambiental."
          />
          <Button type="button" size="sm" variant="outline" onClick={() => setVars({ ...DEFAULT_CENARIO_VARS })}>
            <RotateCcw size={14} className="mr-1" /> Resetar Sliders
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Controles Físicos */}
        <div className="pits-card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="pits-section-title">Intervenções de Política Pública</h2>
            <Button size="sm" variant="outline" onClick={salvarCenario} disabled={cenariosSalvos.length >= 3}>
              <Save size={14} className="mr-1" /> Salvar
            </Button>
          </div>

          {/* 1. Restauração da Caatinga */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Restauração da Caatinga (ha/ano)</span>
              <span className="font-mono font-bold text-secondary">{vars.reflorestamento_ha_ano} ha/ano</span>
            </div>
            <Slider
              aria-label="Restauração da Caatinga em hectares por ano"
              value={[vars.reflorestamento_ha_ano]}
              min={0}
              max={500}
              step={10}
              onValueChange={([v]) => setVar("reflorestamento_ha_ano", v)}
            />
            <p className="text-[10px] text-muted-foreground mt-0.5">
              Acumulado: {impactoFinal.areaNativaSimuladaHa.toLocaleString("pt-BR")} ha nativos no ano {anoInicial + horizonte} (limitado à área do município).
            </p>
          </div>

          {/* 2. Expansão de SAFs */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Implantação de Novos SAFs (ha/ano)</span>
              <span className="font-mono tabular-nums font-bold text-secondary">{vars.safs_ha_ano} ha/ano</span>
            </div>
            <Slider
              aria-label="Implantação de novos SAFs em hectares por ano"
              value={[vars.safs_ha_ano]}
              min={0}
              max={300}
              step={10}
              onValueChange={([v]) => setVar("safs_ha_ano", v)}
            />
            <p className="text-[10px] text-muted-foreground mt-0.5">
              Base atual: {m.area_saf_ha.toLocaleString("pt-BR")} ha em {m.total_estabelecimentos.toLocaleString("pt-BR")} estabelecimentos. Novos SAFs adicionam {impactoFinal.areaSafAcumuladaHa.toLocaleString("pt-BR")} ha produtivos (Y=10 t/ha/ano).
            </p>
          </div>

          {/* 3. Substituição de Lenha Predatória (conectado ao PEVS real!) */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Substituição de Lenha s/ Manejo (%)</span>
              <span className="font-mono tabular-nums font-bold text-accent-readable">{vars.reducaoLenha_pct}%</span>
            </div>
            <Slider
              aria-label="Substituição de lenha sem manejo em percentual"
              value={[vars.reducaoLenha_pct]}
              min={0}
              max={80}
              step={5}
              onValueChange={([v]) => setVar("reducaoLenha_pct", v)}
            />
            <p className="text-[10px] text-muted-foreground mt-0.5">
              Sobre {m.lenha_pevs_m3_ano.toLocaleString("pt-BR")} m³/ano (IBGE PEVS): poupa{" "}
              <strong>{impactoFinal.lenhaPoupadaM3Ano.toLocaleString("pt-BR")} m³/ano</strong> (~{impactoFinal.areaPoupadaLenhaHaAno} ha/ano de estoque).
            </p>
          </div>

          {/* 4. Fundo PSA + Custo/ha editável */}
          <div className="space-y-2 pt-2 border-t border-border/50">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Fundo de PSA Conservação (R$/ano)</span>
                <span className="font-mono tabular-nums font-bold text-primary">
                  R$ {(vars.psa_recursos_ano / 1000).toFixed(0)}k/ano
                </span>
              </div>
              <Slider
                aria-label="Fundo de PSA conservação em reais por ano"
                value={[vars.psa_recursos_ano]}
                min={0}
                max={500000}
                step={25000}
                onValueChange={([v]) => setVar("psa_recursos_ano", v)}
              />
            </div>
            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-muted-foreground">Premissa custo PSA (editável)</span>
                <span className="font-mono tabular-nums font-semibold">R$ {vars.psa_custo_ha_ano}/ha/ano</span>
              </div>
              <Slider
                aria-label="Premissa de custo anual de PSA por hectare"
                value={[vars.psa_custo_ha_ano]}
                min={100}
                max={800}
                step={50}
                onValueChange={([v]) => setVar("psa_custo_ha_ano", v)}
              />
              <p className="text-[10px] text-muted-foreground mt-0.5">
                Protege até {impactoFinal.areaProtegidaPsaHa.toLocaleString("pt-BR")} ha contra supressão ({impactoFinal.desmatamentoEvitadoAcumHa.toFixed(1)} ha de desmatamento evitado).
              </p>
            </div>
          </div>

          {/* 5. Metas Sociais (Redução direta das 4 carências do IVS) */}
          <div className="space-y-2.5 pt-2 border-t border-border/50">
            <p className="text-xs font-semibold text-foreground">
              Metas de Infraestrutura Social no Horizonte (redução em p.p. no IVS)
            </p>
            {[
              { key: "reducao_esgoto_pp" as const, label: "Esgotamento adequado", atual: m.carencias.esgoto },
              { key: "reducao_agua_pp" as const, label: "Rede geral de água", atual: m.carencias.agua },
              { key: "reducao_lixo_pp" as const, label: "Coleta direta de lixo", atual: m.carencias.lixo },
              { key: "reducao_renda_pp" as const, label: "Inclusão produtiva / renda", atual: m.carencias.renda },
            ].map((item) => (
              <div key={item.key}>
                <div className="flex justify-between text-[11px] mb-0.5">
                  <span>{item.label} (atual {(item.atual * 100).toFixed(0)}%)</span>
                  <span className="font-mono tabular-nums font-bold text-success">-{vars[item.key]} p.p.</span>
                </div>
                <Slider
                  aria-label={`Redução de carência: ${item.label} em pontos percentuais`}
                  value={[vars[item.key]]}
                  min={0}
                  max={Math.max(5, Math.round(item.atual * 100))}
                  step={1}
                  onValueChange={([v]) => setVar(item.key, v)}
                />
              </div>
            ))}
          </div>

          {/* Horizonte */}
          <div className="pt-2 border-t border-border/50">
            <p className="text-xs font-semibold mb-2">Horizonte Temporal</p>
            <div className="grid grid-cols-3 gap-2">
              {[5, 10, 20].map((h) => (
                <button
                  key={h}
                  type="button"
                  aria-pressed={horizonte === h}
                  onClick={() => setHorizonte(h)}
                  className={`py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    horizonte === h
                      ? "bg-primary text-primary-foreground shadow"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {h} anos
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Gráfico e Resultados */}
        <div className="pits-card lg:col-span-2 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="pits-section-title">
                Projeção do IPSE Normalizado ({lenteAnalitica === "inclusao" ? "Lente Inclusão" : "Lente Prontidão"})
              </h2>
              <p className="text-xs text-muted-foreground">
                Normalizado frente aos extremos atuais do grupo dos 10 municípios (sem travamento no zero)
              </p>
            </div>
            {cenariosSalvos.length > 0 && (
              <Button size="sm" variant={comparando ? "default" : "outline"} onClick={() => setComparando(!comparando)}>
                <Eye size={14} className="mr-1" /> {comparando ? "Ocultar Cenários" : "Comparar Salvos"}
              </Button>
            )}
          </div>

          <PitsLineChart
            data={chartData}
            xKey="ano"
            height={300}
            yDomain={[0, 1]}
            showLegend
            lines={[
              { key: "base", name: `Linha de Base (${m.municipio})`, color: "hsl(var(--muted-foreground))", strokeWidth: 2 },
              { key: "simulado", name: "Cenário Simulado", color: "hsl(var(--primary))", strokeWidth: 3 },
              { key: "meta", name: "Patamar Referência (0,60)", color: "hsl(var(--accent))", strokeWidth: 1.5, strokeDasharray: "4 4" },
              ...(comparando
                ? cenariosSalvos.map((c, idx) => ({
                    key: `cenario_${idx}`,
                    name: c.nome,
                    color: c.cor,
                  }))
                : []),
            ]}
          />

          {/* Mudança de Quadrante */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="pits-block p-3">
              <p className="text-[10px] uppercase font-bold text-muted-foreground">Quadrante Inicial ({anoInicial})</p>
              <p className="font-bold text-foreground mt-0.5">{m.quadrante.titulo}</p>
              <p className="text-muted-foreground">{m.quadrante.resumo}</p>
            </div>
            <div className={`p-3 rounded-xl border ${impactoFinal.quadrante.badgeClass}`}>
              <p className="text-[10px] uppercase font-bold">Quadrante Projetado ({anoInicial + horizonte})</p>
              <p className="font-bold mt-0.5">{impactoFinal.quadrante.titulo}</p>
              <p className="opacity-90">{impactoFinal.quadrante.resumo}</p>
            </div>
          </div>

          <Detalhes titulo="Ver equações e premissas físicas do simulador">
            <div className="pits-block p-3 text-xs text-muted-foreground flex items-start gap-2">
              <BookOpen size={16} className="text-primary shrink-0 mt-0.5" />
              <div className="space-y-1 leading-relaxed">
                <p>
                  <strong>1. Separação mata nativa vs. SAF:</strong> a restauração amplia <code>A_nativa</code> sob o regime ativo (<code>Y_i={litParams.Y_i}</code>, <code>f_i={litParams.f_i}</code>). Novos SAFs geram PEL adicional apenas sobre sua área acumulada (10 t/ha/ano).
                </p>
                <p>
                  <strong>2. Lenha PEVS e PSA:</strong> redução de lenha atua sobre os {m.lenha_pevs_m3_ano.toLocaleString("pt-BR")} m³/ano reais do IBGE PEVS (densidade 0,73 t/m³; estoque 34,5 t/ha). PSA atua evitando perda de vegetação nativa, sem criar floresta instantânea.
                </p>
                <p>
                  <strong>3. Carências sociais (IVS):</strong> reduções em pontos percentuais incidem diretamente sobre os valores reais do Censo 2022.
                </p>
              </div>
            </div>
          </Detalhes>
        </div>
      </div>

      {/* Cenários Salvos */}
      {cenariosSalvos.length > 0 && (
        <div className="pits-card">
          <h2 className="pits-section-title mb-3">Cenários Salvos ({cenariosSalvos.length}/3)</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {cenariosSalvos.map((c, idx) => {
              const proj = calcProjecaoSimulada(m, c.vars, horizonte, anoInicial, simContext);
              const fin = proj[proj.length - 1];
              return (
                <div key={idx} className="pits-block p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: c.cor }} />
                      <span className="font-semibold text-xs text-foreground">{c.nome}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => carregarCenario(c)} className="text-xs text-primary hover:underline font-medium rounded px-1">
                        Carregar
                      </button>
                      <button
                        type="button"
                        onClick={() => removerCenario(idx)}
                        className="text-xs text-destructive hover:underline ml-2 rounded p-0.5"
                        aria-label={`Remover ${c.nome}`}
                      >
                        <Trash2 size={12} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="text-[11px] text-muted-foreground space-y-0.5">
                    <p>Restauração: {c.vars.reflorestamento_ha_ano} ha/ano • SAFs: {c.vars.safs_ha_ano} ha/ano</p>
                    <p>Lenha substituída: {c.vars.reducaoLenha_pct}% • PSA: R$ {(c.vars.psa_recursos_ano / 1000).toFixed(0)}k/ano</p>
                  </div>
                  <div className="pt-2 border-t border-border/40 flex justify-between items-center text-xs">
                    <span>IPSE ({anoInicial + horizonte}):</span>
                    <span className="font-bold font-mono text-primary">{fin.simulado.toFixed(3)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Impact cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: `IPSE Projetado (${anoInicial + horizonte})`,
            value: impactoFinal.simulado.toFixed(3),
            delta: `${deltaNorm >= 0 ? "+" : ""}${deltaNorm.toFixed(3)} pts`,
            sub: `Base: ${impactoFinal.base.toFixed(3)}`,
            isGood: deltaNorm >= 0,
            arrowUp: deltaNorm >= 0,
          },
          {
            label: "PEL Projetado (MWh/ano)",
            value: impactoFinal.pelSimuladoMWh.toLocaleString("pt-BR", { maximumFractionDigits: 0 }),
            delta: `${deltaPelMwh >= 0 ? "+" : ""}${deltaPelMwh.toLocaleString("pt-BR")} MWh`,
            sub: "Energia sustentável anual",
            isGood: deltaPelMwh >= 0,
            arrowUp: deltaPelMwh >= 0,
          },
          {
            label: "IVS Projetado (0–1)",
            value: impactoFinal.ivsSimulado.toFixed(4),
            delta: `${deltaIvs > 0 ? "+" : ""}${deltaIvs.toFixed(4)}`,
            sub: "Menor valor = menor carência",
            isGood: impactoFinal.ivsSimulado <= impactoFinal.ivsBase,
            arrowUp: deltaIvs > 0,
          },
          {
            label: "Lenha Poupada (PEVS)",
            value: `${(impactoFinal.lenhaPoupadaM3Ano / 1000).toFixed(1)}k m³/ano`,
            delta: `${impactoFinal.areaPoupadaLenhaHaAno} ha/ano`,
            sub: "Pressão evitada na Caatinga",
            isGood: impactoFinal.lenhaPoupadaM3Ano > 0,
            arrowUp: impactoFinal.lenhaPoupadaM3Ano >= 0,
          },
        ].map((card) => (
          <div key={card.label} className="pits-card text-center flex flex-col justify-between">
            <div>
              <p className="pits-label text-[11px]">{card.label}</p>
              <p className="pits-metric text-xl sm:text-2xl mt-1">{card.value}</p>
              <div
                className={`flex items-center justify-center gap-1 text-xs font-semibold mt-0.5 ${
                  card.isGood ? "text-success" : "text-destructive"
                }`}
              >
                {card.arrowUp ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                <span>{card.delta}</span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-1">{card.sub}</p>
            </div>
            <FonteInfo
              instituicao="Simulador Físico PITS"
              ano={anoInicial + horizonte}
              dataConsulta="11/10/2026"
              tabela="Projeção física sobre base auditada"
            />
          </div>
        ))}
      </div>
      {/* Otimizador Multiobjetivo — Fronteira de Pareto */}
      <ParetoOtimizadorCard
        municipio={m}
        horizonte={horizonte}
        anoInicial={anoInicial}
        simContext={simContext}
        onAplicarPortfolio={(newVars, rotulo) => {
          setVars({ ...newVars });
          toast.success(`Portfólio Pareto aplicado: ${rotulo}`);
        }}
      />
    </div>
  );
}
