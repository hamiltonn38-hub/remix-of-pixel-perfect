import { LucideIcon } from "lucide-react";
import FonteInfo from "./FonteInfo";
import IndicadorExplicado, { type IndicadorExplicadoProps } from "./IndicadorExplicado";

interface SubIndexCardProps {
  label: string;
  acronym: string;
  value: number | null | undefined;
  icon: LucideIcon;
  /** Se true, valor baixo é positivo (verde) e valor alto é crítico (vermelho) — ex: IVS */
  inverted?: boolean;
  resumo?: string;
  explicacao?: Omit<IndicadorExplicadoProps, "compact">;
  fonte?: string;
  variavelManifest?: string;
  codigoIBGE?: string;
  ano?: number | string;
  dataConsulta?: string;
  tabela?: string;
}

export default function SubIndexCard({
  label,
  acronym,
  value,
  icon: Icon,
  inverted = false,
  resumo,
  explicacao,
  fonte,
  variavelManifest,
  codigoIBGE,
  ano,
  dataConsulta = "11/10/2026",
  tabela,
}: SubIndexCardProps) {
  const isAvailable = value !== null && value !== undefined && !isNaN(value);
  const pct = isAvailable ? Math.round(Math.min(1, Math.max(0, value)) * 100) : 0;

  const getBarColor = (v: number) => {
    if (inverted) {
      if (v < 0.25) return "bg-success";
      if (v <= 0.45) return "bg-accent";
      return "bg-destructive";
    }
    if (v < 0.3) return "bg-destructive";
    if (v < 0.6) return "bg-accent";
    return "bg-success";
  };

  return (
    <div className="pits-card flex flex-col justify-between gap-3">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="p-2 rounded-lg bg-primary/10 border border-primary/20 shrink-0">
              <Icon size={18} className="text-primary" />
            </div>
            <p className="text-xs font-bold text-foreground/80 truncate">{acronym}</p>
          </div>
          {explicacao && <IndicadorExplicado {...explicacao} compact />}
        </div>
        <p className="text-sm font-semibold leading-tight break-words">{label}</p>

        {resumo && (
          <p className="text-[11px] text-muted-foreground leading-snug">{resumo}</p>
        )}
      </div>

      <div>
        <div className="flex justify-between items-baseline mb-1">
          {isAvailable ? (
            <>
              <span className="pits-metric text-2xl tabular-nums">{value.toFixed(2)}</span>
              <span className="text-xs text-muted-foreground tabular-nums">
                {pct}% {inverted && <span className="text-[10px]">(carência)</span>}
              </span>
            </>
          ) : (
            <span className="text-xs text-muted-foreground italic">Dados indisponíveis</span>
          )}
        </div>

        <div
          role="progressbar"
          aria-label={`${label} (${acronym})`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={isAvailable ? pct : undefined}
          className="w-full h-2 bg-muted rounded-full overflow-hidden border border-border/40"
        >
          {isAvailable && (
            <div
              className={`h-full rounded-full transition-all duration-700 motion-reduce:transition-none ${getBarColor(value)}`}
              style={{ width: `${pct}%` }}
            />
          )}
        </div>

        {variavelManifest ? (
          <FonteInfo variavel={variavelManifest} codigoIBGE={codigoIBGE} />
        ) : fonte ? (
          <FonteInfo instituicao={fonte} ano={ano ?? 2025} dataConsulta={dataConsulta} tabela={tabela} />
        ) : null}
      </div>
    </div>
  );
}
