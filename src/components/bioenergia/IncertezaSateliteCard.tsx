import { useState } from "react";
import type { IntervaloProbabilistico, SobolFatorResult } from "@/lib/calcSensibilidade";
import { Activity, ChevronDown, ChevronUp, ShieldCheck } from "lucide-react";

interface MetricaProbabilisticaItem {
  rotulo: string;
  unidade: string;
  intervalo: IntervaloProbabilistico;
  casasDecimais?: number;
}

interface IncertezaSateliteCardProps {
  titulo: string;
  subtitulo: string;
  corTema?: "primary" | "hydro";
  amostrasBase?: number;
  totalAvaliacoes?: number;
  seed?: number;
  metricas: MetricaProbabilisticaItem[];
  fatoresSobol: SobolFatorResult[];
  indisponivel?: boolean;
}

function fmtNum(val: number, digits = 1): string {
  return val.toLocaleString("pt-BR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export default function IncertezaSateliteCard({
  titulo,
  subtitulo,
  corTema = "primary",
  amostrasBase,
  totalAvaliacoes,
  seed = 42,
  metricas,
  fatoresSobol,
  indisponivel = false,
}: IncertezaSateliteCardProps) {
  const [aberto, setAberto] = useState(false);

  const accentText = corTema === "hydro" ? "text-hydro" : "text-primary";
  const accentBg = corTema === "hydro" ? "bg-hydro" : "bg-primary";
  const accentBorder = corTema === "hydro" ? "border-hydro/30" : "border-primary/25";
  const accentSoftBg = corTema === "hydro" ? "bg-hydro/5" : "bg-primary/5";

  return (
    <div className={`pits-card border ${accentBorder} space-y-3`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <div className={`p-2 rounded-lg ${accentSoftBg} ${accentText} shrink-0 mt-0.5`}>
            <Activity size={17} aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-foreground">{titulo}</h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-mono tabular-nums">
                EVO-002 • ΔIPSE = 0
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">{subtitulo}</p>
          </div>
        </div>

        <button
          type="button"
          aria-expanded={aberto}
          onClick={() => setAberto((prev) => !prev)}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md border border-border bg-muted/40 hover:bg-muted text-xs font-semibold text-foreground transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span>{aberto ? "Ocultar análise probabilística" : "Explorar [P5, P50, P95] e Sobol"}</span>
          {aberto ? <ChevronUp size={14} aria-hidden="true" /> : <ChevronDown size={14} aria-hidden="true" />}
        </button>
      </div>

      {aberto && (
        <div className="pt-3 border-t border-border/60 space-y-4">
          {indisponivel || metricas.length === 0 ? (
            <div className="p-4 rounded-lg bg-muted/30 border border-border/60 text-xs text-muted-foreground text-center">
              <strong className="text-foreground">Dados indisponíveis</strong> — não há substrato ou série municipal válida para propagação Monte Carlo.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground bg-muted/30 rounded-md px-3 py-2 border border-border/50">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck size={14} className="text-secondary shrink-0" aria-hidden="true" />
                  Distribuição Triangular Truncada sobre faixas auditadas (suporte compacto — sem violação termodinâmica/estequiométrica).
                </span>
                <span className="font-mono tabular-nums">
                  Mulberry32 (seed {seed}) • N={amostrasBase ?? 512} • {(totalAvaliacoes ?? 0).toLocaleString("pt-BR")} avaliações
                </span>
              </div>

              {/* Intervalos Probabilísticos [P5, P50, P95] vs Extremos Determinísticos */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {metricas.map((m) => {
                  const d = m.casasDecimais ?? 1;
                  const iv = m.intervalo;
                  const span = Math.max(1e-9, iv.detMax - iv.detMin);
                  const leftPct = Math.max(0, Math.min(100, ((iv.p5 - iv.detMin) / span) * 100));
                  const widthPct = Math.max(2, Math.min(100 - leftPct, ((iv.p95 - iv.p5) / span) * 100));
                  const medPct = Math.max(0, Math.min(100, ((iv.p50 - iv.detMin) / span) * 100));

                  return (
                    <div
                      key={m.rotulo}
                      className="p-3 rounded-lg border border-border/60 bg-card/60 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-muted-foreground">{m.rotulo}</span>
                        <span className="text-[10px] font-mono text-muted-foreground">{m.unidade}</span>
                      </div>

                      <div className="flex items-baseline justify-between gap-2 tabular-nums">
                        <div>
                          <span className="text-[10px] text-muted-foreground block">Mediana (P50)</span>
                          <span className={`text-lg font-extrabold font-mono ${accentText}`}>
                            {fmtNum(iv.p50, d)}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-muted-foreground block">Intervalo 90% [P5 – P95]</span>
                          <span className="text-xs font-mono font-semibold text-foreground">
                            {fmtNum(iv.p5, d)} – {fmtNum(iv.p95, d)}
                          </span>
                        </div>
                      </div>

                      {/* Barra visual comparando [P5, P95] dentro do envelope determinístico [detMin, detMax] */}
                      <div className="space-y-1">
                        <div
                          className="relative h-2.5 rounded-full bg-muted overflow-hidden"
                          role="img"
                          aria-label={`Faixa P5 a P95 de ${fmtNum(iv.p5, d)} a ${fmtNum(iv.p95, d)} ${m.unidade} dentro dos extremos determinísticos ${fmtNum(iv.detMin, d)} a ${fmtNum(iv.detMax, d)}`}
                        >
                          <div
                            className={`absolute top-0 bottom-0 rounded-full opacity-75 ${accentBg}`}
                            style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                          />
                          <div
                            className="absolute top-0 bottom-0 w-0.5 bg-foreground"
                            style={{ left: `${medPct}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] text-muted-foreground font-mono tabular-nums">
                          <span>Mín det.: {fmtNum(iv.detMin, d)}</span>
                          <span>Máx det.: {fmtNum(iv.detMax, d)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Decomposição de Variância Sobol / Jansen */}
              {fatoresSobol.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Decomposição de Variância Global — Índices de Sobol / Jansen (S₁ e Sₜ)
                    </h4>
                    <span className="text-[10px] text-muted-foreground">
                      Quanto maior Sₜ%, mais o parâmetro domina a incerteza do resultado
                    </span>
                  </div>

                  <div className="space-y-2">
                    {fatoresSobol.map((f) => (
                      <div key={f.fator} className="space-y-1">
                        <div className="flex items-center justify-between text-xs gap-2">
                          <span className="font-medium text-foreground">{f.rotulo}</span>
                          <span className="font-mono tabular-nums text-[11px] text-muted-foreground">
                            S₁={f.s1.toFixed(2)} • Sₜ={f.sT.toFixed(2)} •{" "}
                            <strong className="text-foreground">{f.participacaoSTPct.toFixed(1)}%</strong>
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <div
                            className={`h-full rounded-full ${accentBg}`}
                            style={{ width: `${Math.max(2, Math.min(100, f.participacaoSTPct))}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
