interface IPSEGaugeProps {
  /** Valor normalizado do IPSE (0 a 1) para posicionamento no arco */
  value: number | null | undefined;
  /** Valor bruto do IPSE em GJ/ano */
  rawIpse?: number | null;
  /** Rótulo da lente analítica ativa */
  lensLabel?: string;
  /** Equação exibida abaixo do valor */
  equationLabel?: string;
  size?: number;
}

export default function IPSEGauge({
  value,
  rawIpse,
  lensLabel = "IPSE Normalizado (0–1, relativo ao grupo)",
  equationLabel = "PEL / IVS*",
  size = 180,
}: IPSEGaugeProps) {
  const isAvailable = value !== null && value !== undefined && !isNaN(value);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const progress = isAvailable ? Math.min(Math.max(value, 0), 1) : 0;
  const offset = circumference * (1 - progress * 0.75);

  const getColor = (v: number) => {
    if (v < 0.3) return "hsl(var(--gauge-red))";
    if (v < 0.6) return "hsl(var(--gauge-yellow))";
    return "hsl(var(--gauge-green))";
  };

  const label = !isAvailable
    ? "Não calculável"
    : value < 0.3
    ? "Baixo (rel.)"
    : value < 0.6
    ? "Moderado (rel.)"
    : "Alto (rel.)";

  const formatRaw = (val: number) => {
    if (val >= 1_000_000) {
      return `${(val / 1_000_000).toFixed(2)}M GJ/ano`;
    }
    if (val >= 1_000) {
      return `${(val / 1_000).toFixed(0)}k GJ/ano`;
    }
    return `${val.toFixed(0)} GJ/ano`;
  };

  const ariaDescription = isAvailable
    ? `${lensLabel}: ${value.toFixed(2)} (${label})${
        rawIpse !== undefined && rawIpse !== null
          ? `, bruto ${formatRaw(rawIpse)} (${equationLabel})`
          : ""
      }`
    : `${lensLabel}: Dados indisponíveis`;

  return (
    <div className="flex flex-col items-center text-center">
      <svg
        width={size}
        height={Math.round(size * 0.84)}
        viewBox="0 0 100 84"
        role="img"
        aria-label={ariaDescription}
        className="block"
      >
        <circle
          cx="50"
          cy="46"
          r={radius}
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * 0.25}
          strokeLinecap="round"
          transform="rotate(135 50 46)"
        />
        {isAvailable && (
          <circle
            cx="50"
            cy="46"
            r={radius}
            fill="none"
            stroke={getColor(value)}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform="rotate(135 50 46)"
            className="transition-all duration-1000 ease-out motion-reduce:transition-none"
          />
        )}
        <text
          x="50"
          y="43"
          textAnchor="middle"
          className="fill-foreground text-[19px] font-bold tracking-tight tabular-nums"
        >
          {isAvailable ? value.toFixed(2) : "N/C"}
        </text>
        <text
          x="50"
          y="56"
          textAnchor="middle"
          className="fill-muted-foreground text-[7.5px] font-semibold uppercase tracking-wider"
        >
          {label}
        </text>
      </svg>
      <div className="mt-1 text-center">
        <p className="text-xs font-semibold text-foreground tracking-tight">{lensLabel}</p>
        {!isAvailable ? (
          <p className="text-[11px] text-muted-foreground italic mt-0.5">Dados indisponíveis</p>
        ) : (
          rawIpse !== undefined &&
          rawIpse !== null && (
            <p className="text-[10px] text-muted-foreground mt-0.5 font-medium tabular-nums">
              Bruto: {formatRaw(rawIpse)} ({equationLabel})
            </p>
          )
        )}
      </div>
    </div>
  );
}
