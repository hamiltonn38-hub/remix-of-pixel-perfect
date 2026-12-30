import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { usePits } from "@/context/PitsContext";
import {
  calcSimulacaoBiogas,
  CONSTANTES_BIOENERGIA,
  type RebanhoBioenergiaInput,
} from "@/lib/calcBioenergia";
import {
  PRESETS_ESCALA_LOCAL,
  MANEJO_BASE_IPCC,
  type SistemaManejoBaseId,
} from "@/data/bioenergiaParametrosData";
import { EPE_CONSUMO_RESIDENCIAL_CE_KWH_MES } from "@/lib/calcPits";
import { PitsBarChart } from "@/components/charts/PitsCharts";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Flame,
  Zap,
  Droplets,
  Container,
  Thermometer,
  Gauge,
  Leaf,
  AlertTriangle,
  RotateCcw,
  ArrowUpRight,
  Info,
  Download,
  FileJson,
} from "lucide-react";
import { toast } from "sonner";
import FonteInfo from "@/components/FonteInfo";
import IncertezaSateliteCard from "@/components/bioenergia/IncertezaSateliteCard";
import { calcIncertezaBiogasMC } from "@/lib/calcSensibilidade";
import {
  buildBiogasScenarioCSV,
  buildBioenergiaScenarioJSON,
  downloadTextFile,
} from "@/lib/exportBioenergia";

interface BiogasPanelProps {
  escala: "municipal" | "local";
}

function fmt(val: number, digits = 0): string {
  return val.toLocaleString("pt-BR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export default function BiogasPanel({ escala }: BiogasPanelProps) {
  const { selectedMunicipio: m } = usePits();

  const defaultPreset = PRESETS_ESCALA_LOCAL[0];

  const [localRebanho, setLocalRebanho] = useState<RebanhoBioenergiaInput>({
    bovino: defaultPreset.bovino,
    suino: defaultPreset.suino,
    caprino: defaultPreset.caprino,
    ovino: defaultPreset.ovino,
    galinaceos: defaultPreset.galinaceos,
  });
  const [incluirGalinaceos, setIncluirGalinaceos] = useState<boolean>(false);
  const [fatorColeta, setFatorColeta] = useState<number>(escala === "municipal" ? 0.15 : defaultPreset.fatorColeta);
  const [eficienciaBiodigestor, setEficienciaBiodigestor] = useState<number>(0.65);
  const [fracaoCH4Biogas, setFracaoCH4Biogas] = useState<number>(0.60);
  const [trhDias, setTrhDias] = useState<number>(30);
  const [codigestaoPalmaHa, setCodigestaoPalmaHa] = useState<number>(
    escala === "municipal" ? 0 : defaultPreset.codigestaoPalmaHa
  );
  const [manejoBase, setManejoBase] = useState<SistemaManejoBaseId>("pasto_seco");

  // Ajusta defaults coerentes ao alternar entre Escala Municipal e Escala Local
  useEffect(() => {
    if (escala === "municipal") {
      setFatorColeta(0.15);
      setCodigestaoPalmaHa(0);
      setIncluirGalinaceos(false);
      setManejoBase("pasto_seco");
    } else {
      setFatorColeta(defaultPreset.fatorColeta);
      setCodigestaoPalmaHa(defaultPreset.codigestaoPalmaHa);
      setIncluirGalinaceos(defaultPreset.incluirGalinaceos);
      setManejoBase(defaultPreset.manejoBase);
    }
  }, [escala, defaultPreset]);

  const activeRebanho: RebanhoBioenergiaInput = useMemo(
    () =>
      escala === "municipal"
        ? {
            bovino: m.pecuaria_ppm.bovino,
            suino: m.pecuaria_ppm.suino,
            caprino: m.pecuaria_ppm.caprino,
            ovino: m.pecuaria_ppm.ovino,
            galinaceos: m.pecuaria_ppm.galinaceos,
          }
        : localRebanho,
    [escala, m.pecuaria_ppm, localRebanho]
  );

  const resultado = useMemo(
    () =>
      calcSimulacaoBiogas({
        rebanho: activeRebanho,
        incluirGalinaceos,
        fatorColeta,
        eficienciaBiodigestor,
        fracaoCH4Biogas,
        trhDias,
        tsAlvo: 0.08,
        codigestaoPalmaHa,
        manejoBase,
      }),
    [
      activeRebanho,
      incluirGalinaceos,
      fatorColeta,
      eficienciaBiodigestor,
      fracaoCH4Biogas,
      trhDias,
      codigestaoPalmaHa,
      manejoBase,
    ]
  );

  const incertezaBiogas = useMemo(
    () =>
      calcIncertezaBiogasMC(
        {
          rebanho: activeRebanho,
          incluirGalinaceos,
          fatorColeta,
          eficienciaBiodigestor,
          fracaoCH4Biogas,
          trhDias,
          tsAlvo: 0.08,
          codigestaoPalmaHa,
          manejoBase,
        },
        { amostrasBase: 512, seed: 42 }
      ),
    [
      activeRebanho,
      incluirGalinaceos,
      fatorColeta,
      eficienciaBiodigestor,
      fracaoCH4Biogas,
      trhDias,
      codigestaoPalmaHa,
      manejoBase,
    ]
  );

  const aplicarPreset = (presetId: string) => {
    const p = PRESETS_ESCALA_LOCAL.find((item) => item.id === presetId);
    if (!p) return;
    setLocalRebanho({
      bovino: p.bovino,
      suino: p.suino,
      caprino: p.caprino,
      ovino: p.ovino,
      galinaceos: p.galinaceos,
    });
    setIncluirGalinaceos(p.incluirGalinaceos);
    setFatorColeta(p.fatorColeta);
    setCodigestaoPalmaHa(p.codigestaoPalmaHa);
    setManejoBase(p.manejoBase);
  };

  const resetarLocal = () => aplicarPreset(defaultPreset.id);

  const updateLocalCount = (key: keyof RebanhoBioenergiaInput, raw: string) => {
    const parsed = Math.max(0, Math.floor(Number(raw) || 0));
    setLocalRebanho((prev) => ({ ...prev, [key]: parsed }));
  };

  const substratoChartData = useMemo(() => {
    if (!resultado) return [];
    const rows = resultado.detalhePorEspecie.map((d) => ({
      substrato: d.especie,
      ch4: d.ch4_recuperavel_nm3_ano,
    }));
    if (resultado.palma_ch4_nm3_ano.tipico > 0) {
      rows.push({
        substrato: "Palma (co-dig.)",
        ch4: resultado.palma_ch4_nm3_ano.tipico,
      });
    }
    return rows;
  }, [resultado]);

  const rotasChartData = useMemo(() => {
    if (!resultado) return [];
    const r = resultado.rotasUsoFinal;
    return [
      {
        rota: "Elétrica (Otto)",
        min: r.eletrica.geracao_mwh_ano.min,
        tipico: r.eletrica.geracao_mwh_ano.tipico,
        max: r.eletrica.geracao_mwh_ano.max,
      },
      {
        rota: "Cogeração CHP",
        min: r.chp.energia_total_mwh_ano.min,
        tipico: r.chp.energia_total_mwh_ano.tipico,
        max: r.chp.energia_total_mwh_ano.max,
      },
      {
        rota: "Térmica Útil",
        min: r.termica.energia_util_mwh_ano.min,
        tipico: r.termica.energia_util_mwh_ano.tipico,
        max: r.termica.energia_util_mwh_ano.max,
      },
      {
        rota: "Biometano (ANP)",
        min: r.biometano.energia_mwh_ano.min,
        tipico: r.biometano.energia_mwh_ano.tipico,
        max: r.biometano.energia_mwh_ano.max,
      },
    ];
  }, [resultado]);

  const manejoInfo = MANEJO_BASE_IPCC[manejoBase];

  return (
    <div className="space-y-6">
      {/* Bloco de Entradas (Municipal vs Local) + Parâmetros Operacionais */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Painel Esquerdo: Substrato (Rebanho + Palma) */}
        <div className="pits-card lg:col-span-5 space-y-4">
          {escala === "municipal" ? (
            <>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="pits-section-title text-base">
                    Rebanho Municipal — {m.municipio}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Efetivo oficial IBGE PPM ({m.pecuaria_ppm.ano}) • Dados auditados
                  </p>
                </div>
                <span className="pits-badge pits-badge-success shrink-0">IBGE PPM</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-2.5 rounded-lg bg-muted/40 border border-border/60">
                  <span className="text-muted-foreground block text-[11px]">Bovinos</span>
                  <strong className="font-mono text-sm">{fmt(m.pecuaria_ppm.bovino)}</strong>
                </div>
                <div className="p-2.5 rounded-lg bg-muted/40 border border-border/60">
                  <span className="text-muted-foreground block text-[11px]">Suínos</span>
                  <strong className="font-mono text-sm">{fmt(m.pecuaria_ppm.suino)}</strong>
                </div>
                <div className="p-2.5 rounded-lg bg-muted/40 border border-border/60">
                  <span className="text-muted-foreground block text-[11px]">Caprinos</span>
                  <strong className="font-mono text-sm">{fmt(m.pecuaria_ppm.caprino)}</strong>
                </div>
                <div className="p-2.5 rounded-lg bg-muted/40 border border-border/60">
                  <span className="text-muted-foreground block text-[11px]">Ovinos</span>
                  <strong className="font-mono text-sm">{fmt(m.pecuaria_ppm.ovino)}</strong>
                </div>
                <div className="p-2.5 rounded-lg bg-muted/40 border border-border/60 col-span-2 sm:col-span-2">
                  <span className="text-muted-foreground block text-[11px]">
                    Galináceos (opcional)
                  </span>
                  <strong className="font-mono text-sm">{fmt(m.pecuaria_ppm.galinaceos)}</strong>
                </div>
              </div>

              {/* Status empírico real de biodigestores instalados (Regra 2c) */}
              <div className="p-2.5 rounded-lg border border-border/70 bg-muted/30 text-xs flex items-start gap-2">
                <Info size={15} className="text-primary shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Biodigestores instalados em campo: </span>
                  {m.biodigestores_instalados === null ? (
                    <span className="text-muted-foreground">
                      Dados indisponíveis (sem cadastro oficial de campo — Regra 2c)
                    </span>
                  ) : (
                    <span className="font-mono font-bold">{fmt(m.biodigestores_instalados)}</span>
                  )}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="pits-section-title text-base">
                    Escala Local — Propriedade / Cooperativa
                  </h2>
                  <p className="text-[11px] text-accent-readable font-medium">
                    Cenário de entrada editável pelo usuário (não representa dado oficial de campo)
                  </p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={resetarLocal}>
                  <RotateCcw size={13} className="mr-1" /> Resetar
                </Button>
              </div>

              {/* Presets rápidos */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Perfis de referência (editáveis)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PRESETS_ESCALA_LOCAL.map((p) => (
                    <Button
                      key={p.id}
                      type="button"
                      size="sm"
                      variant="outline"
                      className="text-xs h-7 px-2.5"
                      onClick={() => aplicarPreset(p.id)}
                    >
                      {p.nome}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Inputs numéricos */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {(
                  [
                    ["bovino", "Bovinos (cab.)"],
                    ["suino", "Suínos (cab.)"],
                    ["caprino", "Caprinos (cab.)"],
                    ["ovino", "Ovinos (cab.)"],
                    ["galinaceos", "Galináceos (cab.)"],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="space-y-1">
                    <label htmlFor={`input-${key}`} className="text-[11px] font-medium text-muted-foreground">
                      {label}
                    </label>
                    <Input
                      id={`input-${key}`}
                      type="number"
                      min={0}
                      value={localRebanho[key] ?? 0}
                      onChange={(e) => updateLocalCount(key, e.target.value)}
                      className="h-8 font-mono text-xs"
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Switch opt-in de galináceos */}
          <div className="p-2.5 rounded-lg border border-border/60 bg-muted/20 flex items-start justify-between gap-3">
            <div className="space-y-0.5">
              <label htmlFor="switch-galinaceos" className="text-xs font-semibold cursor-pointer">
                Incluir Galináceos (cama de frango)
              </label>
              <p className="text-[11px] text-muted-foreground leading-snug">
                Exige maior diluição hídrica (25% TS fresco) e manejo específico de sólidos secos/nitrogênio.
              </p>
            </div>
            <Switch
              id="switch-galinaceos"
              checked={incluirGalinaceos}
              onCheckedChange={setIncluirGalinaceos}
            />
          </div>
        </div>

        {/* Painel Direito: Parâmetros Operacionais e Manejo IPCC */}
        <div className="pits-card lg:col-span-7 space-y-4">
          <h2 className="pits-section-title text-base">
            Parâmetros de Biodigestão, Co-digestão &amp; Manejo Base
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Fator de coleta */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Fator de coleta / estabulação</span>
                <span className="font-mono font-bold text-primary">
                  {(fatorColeta * 100).toFixed(0)}%
                </span>
              </div>
              <Slider
                aria-label="Fator de coleta ou estabulação de dejetos"
                value={[fatorColeta * 100]}
                min={5}
                max={85}
                step={5}
                onValueChange={([v]) => setFatorColeta(v / 100)}
              />
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {escala === "municipal"
                  ? "Padrão regional semiárido extensivo: 15% (faixa 5%–50%)."
                  : "Em confinamento parcial ou baias coletivas pode atingir 45%–80%."}
              </p>
            </div>

            {/* Eficiência do biodigestor */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Eficiência do biodigestor (η_bio)</span>
                <span className="font-mono tabular-nums font-bold text-secondary">
                  {(eficienciaBiodigestor * 100).toFixed(0)}%
                </span>
              </div>
              <Slider
                aria-label="Eficiência de conversão do biodigestor"
                value={[eficienciaBiodigestor * 100]}
                min={45}
                max={80}
                step={5}
                onValueChange={([v]) => setEficienciaBiodigestor(v / 100)}
              />
              <p className="text-[10px] text-muted-foreground mt-0.5">
                Fração de conversão sobre o potencial bioquímico B₀ (padrão 65%).
              </p>
            </div>

            {/* Fração CH4 */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Teor de CH₄ no biogás bruto</span>
                <span className="font-mono tabular-nums font-bold">
                  {(fracaoCH4Biogas * 100).toFixed(0)}%
                </span>
              </div>
              <Slider
                aria-label="Teor de metano no biogás bruto"
                value={[Math.round(fracaoCH4Biogas * 100)]}
                min={55}
                max={65}
                step={1}
                onValueChange={([v]) => setFracaoCH4Biogas(v / 100)}
              />
              <p className="text-[10px] text-muted-foreground mt-0.5">
                Faixa CIBiogás / IEA Task 37: 55%–65% CH₄ volumétrico.
              </p>
            </div>

            {/* TRH */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Tempo de Retenção Hidráulica (TRH)</span>
                <span className="font-mono tabular-nums font-bold text-hydro">{trhDias} dias</span>
              </div>
              <Slider
                aria-label="Tempo de retenção hidráulica em dias"
                value={[trhDias]}
                min={20}
                max={45}
                step={5}
                onValueChange={([v]) => setTrhDias(v)}
              />
              <p className="text-[10px] text-muted-foreground mt-0.5">
                Regime mesofílico semiárido: 20–45 dias (padrão 30 dias).
              </p>
            </div>

            {/* Co-digestão Palma Forrageira */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Co-digestão Palma Forrageira (ha)</span>
                <span className="font-mono tabular-nums font-bold text-secondary">
                  {fmt(codigestaoPalmaHa)} ha
                </span>
              </div>
              <Slider
                aria-label="Área de co-digestão de palma forrageira em hectares"
                value={[codigestaoPalmaHa]}
                min={0}
                max={escala === "municipal" ? 500 : 50}
                step={escala === "municipal" ? 10 : 1}
                onValueChange={([v]) => setCodigestaoPalmaHa(v)}
              />
              <p className="text-[10px] text-muted-foreground mt-0.5">
                Cultivo agrícola (15 t MS/ha/ano; 91% umidade in natura — reduz água externa).
              </p>
            </div>

            {/* Sistema de Manejo Base IPCC */}
            <div className="space-y-1.5">
              <label htmlFor="select-manejo-ipcc" className="text-xs font-semibold block">
                Sistema de Manejo Base (IPCC Table 10.17 — MCF)
              </label>
              <Select
                value={manejoBase}
                onValueChange={(v) => setManejoBase(v as SistemaManejoBaseId)}
              >
                <SelectTrigger id="select-manejo-ipcc" aria-label="Sistema de manejo base IPCC" className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(MANEJO_BASE_IPCC).map((item) => (
                    <SelectItem key={item.id} value={item.id} className="text-xs">
                      {item.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[10px] text-muted-foreground leading-snug">
                {manejoInfo.descricao}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Estado vazio se usuário zerar tudo */}
      {!resultado ? (
        <div className="pits-card text-center py-10 space-y-2">
          <AlertTriangle className="mx-auto text-accent-readable" size={28} />
          <h3 className="font-semibold text-base">Nenhum substrato informado</h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            Informe ao menos um efetivo pecuário positivo ou área de palma forrageira para calcular o balanço de biogás, água de diluição e energia.
          </p>
        </div>
      ) : (
        <>
          {/* 4 KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="pits-card space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="pits-label">Biogás Bruto &amp; CH₄</span>
                <Flame size={16} className="text-primary" />
              </div>
              <p className="pits-metric font-mono">
                {fmt(resultado.biogas_bruto_nm3_ano.tipico)}{" "}
                <span className="text-xs font-normal text-muted-foreground">Nm³/ano</span>
              </p>
              <p className="text-xs text-muted-foreground">
                Diário: <strong className="font-mono">{fmt(resultado.biogas_bruto_nm3_dia.tipico, 1)}</strong> Nm³/dia • CH₄:{" "}
                <strong className="font-mono">{fmt(resultado.ch4_recuperavel_nm3_ano.tipico)}</strong> Nm³/ano
              </p>
              <p className="text-[11px] text-muted-foreground font-mono">
                Faixa: {fmt(resultado.biogas_bruto_nm3_ano.min)} – {fmt(resultado.biogas_bruto_nm3_ano.max)} Nm³/ano
              </p>
            </div>

            <div className="pits-card space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="pits-label">Energia Química Primária</span>
                <Gauge size={16} className="text-secondary" />
              </div>
              <p className="pits-metric font-mono">
                {fmt(resultado.energia_quimica_bruta_mwh_ano.tipico, 1)}{" "}
                <span className="text-xs font-normal text-muted-foreground">MWh/ano</span>
              </p>
              <p className="text-xs text-muted-foreground">
                Equivalente a{" "}
                <strong className="font-mono">{fmt(resultado.energia_quimica_bruta_gj_ano.tipico, 1)}</strong> GJ/ano (PCI 35,8 MJ/Nm³ CH₄)
              </p>
              <p className="text-[11px] text-muted-foreground font-mono">
                Faixa: {fmt(resultado.energia_quimica_bruta_mwh_ano.min, 1)} – {fmt(resultado.energia_quimica_bruta_mwh_ano.max, 1)} MWh/ano
              </p>
            </div>

            <div className="pits-card space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="pits-label">Dimensionamento Biodigestor</span>
                <Container size={16} className="text-primary" />
              </div>
              <p className="pits-metric font-mono">
                {fmt(resultado.dimensionamento.volume_util_m3, 1)}{" "}
                <span className="text-xs font-normal text-muted-foreground">m³ úteis</span>
              </p>
              <p className="text-xs text-muted-foreground">
                Carga afluente ({resultado.dimensionamento.ts_alvo_pct}% TS):{" "}
                <strong className="font-mono">{fmt(resultado.dimensionamento.carga_afluente_total_m3_dia, 2)}</strong> m³/dia
              </p>
              <p className="text-[11px] text-secondary font-medium">
                Biofertilizante: <span className="font-mono">{fmt(resultado.dimensionamento.biofertilizante_m3_ano, 0)}</span> m³/ano
              </p>
            </div>

            <div className="pits-card space-y-1.5 border-hydro/30 bg-hydro/5">
              <div className="flex items-center justify-between">
                <span className="pits-label text-hydro">Água de Diluição</span>
                <Droplets size={16} className="text-hydro" />
              </div>
              <p className="pits-metric font-mono text-hydro">
                {fmt(resultado.dimensionamento.demanda_agua_diluicao_m3_dia, 2)}{" "}
                <span className="text-xs font-normal text-muted-foreground">m³/dia</span>
              </p>
              <p className="text-xs text-muted-foreground">
                Anual: <strong className="font-mono">{fmt(resultado.dimensionamento.demanda_agua_diluicao_m3_ano, 0)}</strong> m³/ano
              </p>
              <p className="text-[11px] text-muted-foreground leading-snug">
                {m.clima_normal_mm !== null
                  ? `Alerta Semiárido (Normal INMET ${m.municipio}: ${fmt(m.clima_normal_mm, 1)} mm/ano). `
                  : "Alerta Semiárido: verificar disponibilidade hídrica local. "}
                Palma úmida (~91%) reduz diluição externa.
              </p>
            </div>
          </div>

          {/* 4 Rotas Mutuamente Exclusivas de Uso Final */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="pits-section-title">
                  Rotas Alternativas de Uso Final do Biogás
                </h3>
                <span className="text-xs font-medium text-accent-readable">
                  Rotas alternativas sobre 100% do mesmo biogás — não somar entre si
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="text-xs h-8"
                  onClick={() => {
                    const meta = {
                      escala,
                      municipio: m.municipio,
                      codigoIBGE: escala === "municipal" ? m.codigoIBGE : undefined,
                      manejoBase,
                      incluirGalinaceos,
                      codigestaoPalmaHa,
                    };
                    const csv = buildBiogasScenarioCSV(meta, resultado);
                    const slug = escala === "municipal" ? m.municipio.toLowerCase().replace(/\s+/g, "_") : "escala_local";
                    downloadTextFile(csv, `pits_biogas_${slug}.csv`, "text/csv;charset=utf-8;");
                    toast.success("Cenário de biogás exportado em CSV!");
                  }}
                >
                  <Download size={13} className="mr-1" /> Exportar CSV
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="text-xs h-8"
                  onClick={() => {
                    const meta = {
                      escala,
                      municipio: m.municipio,
                      codigoIBGE: escala === "municipal" ? m.codigoIBGE : undefined,
                      manejoBase,
                      incluirGalinaceos,
                      codigestaoPalmaHa,
                    };
                    const json = buildBioenergiaScenarioJSON("biogas", meta, resultado);
                    const slug = escala === "municipal" ? m.municipio.toLowerCase().replace(/\s+/g, "_") : "escala_local";
                    downloadTextFile(json, `pits_biogas_${slug}.json`, "application/json;charset=utf-8;");
                    toast.success("Cenário de biogás exportado em JSON!");
                  }}
                >
                  <FileJson size={13} className="mr-1" /> Exportar JSON
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {/* 1. Eletricidade Otto */}
              <div className="pits-card space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                    <Zap size={14} /> 1. Eletricidade (Otto)
                  </span>
                  <span className="text-[10px] font-mono bg-muted px-1.5 py-0.5 rounded">
                    η {resultado.rotasUsoFinal.eletrica.eficiencia_eletrica_pct.tipico}%
                  </span>
                </div>
                <p className="text-2xl font-extrabold font-mono">
                  {fmt(resultado.rotasUsoFinal.eletrica.geracao_mwh_ano.tipico, 1)}{" "}
                  <span className="text-xs font-normal text-muted-foreground">MWhₑ/ano</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  Potência instalável (FC 80%):{" "}
                  <strong className="font-mono">
                    {fmt(resultado.rotasUsoFinal.eletrica.potencia_instalavel_kw.tipico, 1)} kWₑ
                  </strong>
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Faixa: {fmt(resultado.rotasUsoFinal.eletrica.geracao_mwh_ano.min, 1)} –{" "}
                  {fmt(resultado.rotasUsoFinal.eletrica.geracao_mwh_ano.max, 1)} MWh/ano
                </p>
                <p className="text-[11px] text-muted-foreground pt-1 border-t border-border/50">
                  Escala de referência EPE-CE: ~
                  <strong className="font-mono">
                    {fmt(resultado.rotasUsoFinal.eletrica.domicilios_ref_epe_ce.tipico)}
                  </strong>{" "}
                  domicílios (média {EPE_CONSUMO_RESIDENCIAL_CE_KWH_MES} kWh/mês)
                </p>
              </div>

              {/* 2. Cogeração CHP */}
              <div className="pits-card space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-secondary flex items-center gap-1.5">
                    <Flame size={14} /> 2. Cogeração (CHP)
                  </span>
                  <span className="text-[10px] font-mono bg-muted px-1.5 py-0.5 rounded">
                    η_total {resultado.rotasUsoFinal.chp.eficiencia_total_pct.tipico}%
                  </span>
                </div>
                <p className="text-2xl font-extrabold font-mono">
                  {fmt(resultado.rotasUsoFinal.chp.energia_total_mwh_ano.tipico, 1)}{" "}
                  <span className="text-xs font-normal text-muted-foreground">MWh/ano</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  Elétrica:{" "}
                  <strong className="font-mono">
                    {fmt(resultado.rotasUsoFinal.chp.geracao_eletrica_mwh_ano.tipico, 1)}
                  </strong>{" "}
                  + Calor útil:{" "}
                  <strong className="font-mono">
                    {fmt(resultado.rotasUsoFinal.chp.calor_util_mwh_ano.tipico, 1)}
                  </strong>{" "}
                  MWh
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Faixa: {fmt(resultado.rotasUsoFinal.chp.energia_total_mwh_ano.min, 1)} –{" "}
                  {fmt(resultado.rotasUsoFinal.chp.energia_total_mwh_ano.max, 1)} MWh/ano (≤ 85%)
                </p>
              </div>

              {/* 3. Uso Térmico & Cocção Rural */}
              <div className="pits-card space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-accent-readable flex items-center gap-1.5">
                    <Thermometer size={14} /> 3. Térmica &amp; Cocção
                  </span>
                  <span className="text-[10px] font-mono bg-muted px-1.5 py-0.5 rounded">
                    η 60%
                  </span>
                </div>
                <p className="text-2xl font-extrabold font-mono">
                  {fmt(resultado.rotasUsoFinal.termica.botijoes_glp_p13_ano.tipico)}{" "}
                  <span className="text-xs font-normal text-muted-foreground">P13/ano</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  Energia útil:{" "}
                  <strong className="font-mono">
                    {fmt(resultado.rotasUsoFinal.termica.energia_util_gj_ano.tipico, 1)} GJ/ano
                  </strong>
                </p>
                <p className="text-xs text-secondary font-medium">
                  Lenha Caatinga poupada:{" "}
                  <strong className="font-mono">
                    {fmt(resultado.rotasUsoFinal.termica.lenha_poupada_m3_ano.tipico, 1)} m³/ano
                  </strong>{" "}
                  (~{fmt(resultado.rotasUsoFinal.termica.area_estoque_caatinga_equivalente_ha.tipico, 2)} ha IFN-CE)
                </p>
                {escala === "municipal" && m.lenha_pevs_m3_ano > 0 && (
                  <p className="text-[11px] text-muted-foreground pt-1 border-t border-border/50">
                    Equivale a{" "}
                    <strong className="font-mono">
                      {fmt(
                        Math.min(
                          100,
                          (resultado.rotasUsoFinal.termica.lenha_poupada_m3_ano.tipico /
                            m.lenha_pevs_m3_ano) *
                            100
                        ),
                        1
                      )}
                      %
                    </strong>{" "}
                    da extração PEVS ({fmt(m.lenha_pevs_m3_ano)} m³/ano).
                  </p>
                )}
              </div>

              {/* 4. Biometano & Ponte H2 */}
              <div className="pits-card space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-hydro flex items-center gap-1.5">
                    <Leaf size={14} /> 4. Biometano (ANP 886)
                  </span>
                  <span className="text-[10px] font-mono bg-muted px-1.5 py-0.5 rounded">
                    Rec. {resultado.rotasUsoFinal.biometano.recuperacao_pct.tipico}%
                  </span>
                </div>
                <p className="text-2xl font-extrabold font-mono">
                  {fmt(resultado.rotasUsoFinal.biometano.volume_nm3_ano.tipico)}{" "}
                  <span className="text-xs font-normal text-muted-foreground">Nm³/ano</span>
                </p>
                <p className="text-xs text-muted-foreground">
                  Energia purificada:{" "}
                  <strong className="font-mono">
                    {fmt(resultado.rotasUsoFinal.biometano.energia_mwh_ano.tipico, 1)} MWh/ano
                  </strong>
                </p>
                <div className="pt-1 border-t border-border/50">
                  <Link
                    to="/modulo-2"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-hydro hover:underline"
                  >
                    Integrar com Rota B de H₂ (Módulo II)
                    <ArrowUpRight size={12} />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* 2 Gráficos Recharts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="pits-card">
              <h3 className="pits-section-title text-base mb-1">
                Contribuição de CH₄ Recuperável por Substrato
              </h3>
              <p className="text-xs text-muted-foreground mb-3">
                Parcela anual de metano (Nm³/ano) por espécie e co-digestão
              </p>
              <PitsBarChart
                data={substratoChartData}
                xKey="substrato"
                layout="vertical"
                yLabelWidth={110}
                xUnit=" Nm³"
                height={240}
                bars={[
                  {
                    key: "ch4",
                    name: "CH₄ recuperável (Nm³/ano)",
                    color: "hsl(var(--secondary))",
                  },
                ]}
              />
            </div>

            <div className="pits-card">
              <h3 className="pits-section-title text-base mb-1">
                Comparativo Energético por Rota de Uso Final
              </h3>
              <p className="text-xs text-muted-foreground mb-3">
                Faixas Conservador / Típico / Otimista em MWh/ano (rotas alternativas)
              </p>
              <PitsBarChart
                data={rotasChartData}
                xKey="rota"
                yUnit=" MWh"
                height={240}
                showLegend
                bars={[
                  { key: "min", name: "Conservador", color: "hsl(var(--muted-foreground))" },
                  { key: "tipico", name: "Típico", color: "hsl(var(--primary))" },
                  { key: "max", name: "Otimista", color: "hsl(var(--accent))" },
                ]}
              />
            </div>
          </div>

          {/* Análise Probabilística Monte Carlo e Sensibilidade Sobol/Jansen (EVO-002) */}
          <IncertezaSateliteCard
            titulo="Análise Probabilística (Monte Carlo) & Sensibilidade Global (Sobol/Jansen) — Biogás"
            subtitulo="Compara a faixa probabilística [P5, P50, P95] com os extremos determinísticos e identifica qual parâmetro domina a incerteza da geração elétrica."
            corTema="primary"
            amostrasBase={incertezaBiogas?.amostrasBase}
            totalAvaliacoes={incertezaBiogas?.totalAvaliacoes}
            seed={incertezaBiogas?.seed}
            indisponivel={!incertezaBiogas}
            metricas={
              incertezaBiogas
                ? [
                    {
                      rotulo: "Geração Elétrica (Ciclo Otto)",
                      unidade: "MWh/ano",
                      intervalo: incertezaBiogas.eletricaMWh,
                      casasDecimais: 1,
                    },
                    {
                      rotulo: "Metano Recuperável (CH₄)",
                      unidade: "Nm³/ano",
                      intervalo: incertezaBiogas.ch4RecuperavelNm3,
                      casasDecimais: 0,
                    },
                  ]
                : []
            }
            fatoresSobol={incertezaBiogas?.fatoresSobol ?? []}
          />

          {/* Balanço Ambiental Transparente (tCO2e/ano) */}
          <div className="pits-card space-y-3">
            <div>
              <h3 className="pits-section-title text-base">
                Balanço Ambiental Transparente (Emissões Evitadas em tCO₂e/ano)
              </h3>
              <p className="text-xs text-muted-foreground">
                Métricas apresentadas separadamente por mecanismo físico — sem inflar créditos em pasto extensivo (IPCC MCF).
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-3.5 rounded-xl border border-border/70 bg-muted/20 space-y-1">
                <span className="text-xs font-semibold text-muted-foreground">
                  Substituição de GLP (IPCC 2006)
                </span>
                <p className="text-xl font-bold font-mono">
                  {fmt(resultado.balancoAmbiental.mitigacao_substituicao_glp_tco2_ano.tipico, 2)} tCO₂/ano
                </p>
                <p className="text-[11px] text-muted-foreground font-mono">
                  Faixa: {fmt(resultado.balancoAmbiental.mitigacao_substituicao_glp_tco2_ano.min, 2)} –{" "}
                  {fmt(resultado.balancoAmbiental.mitigacao_substituicao_glp_tco2_ano.max, 2)}
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-border/70 bg-muted/20 space-y-1">
                <span className="text-xs font-semibold text-muted-foreground">
                  Substituição Elétrica SIN (MCTI 2025)
                </span>
                <p className="text-xl font-bold font-mono">
                  {fmt(resultado.balancoAmbiental.mitigacao_substituicao_sin_tco2_ano.tipico, 2)} tCO₂/ano
                </p>
                <p className="text-[11px] text-muted-foreground font-mono">
                  Faixa: {fmt(resultado.balancoAmbiental.mitigacao_substituicao_sin_tco2_ano.min, 2)} –{" "}
                  {fmt(resultado.balancoAmbiental.mitigacao_substituicao_sin_tco2_ano.max, 2)}
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-secondary/30 bg-secondary/5 space-y-1">
                <span className="text-xs font-semibold text-secondary">
                  Captura de CH₄ no Manejo ({manejoBase === "pasto_seco" ? "MCF 1,5%" : "MCF 75%"})
                </span>
                <p className="text-xl font-bold font-mono text-secondary">
                  {fmt(resultado.balancoAmbiental.mitigacao_ch4_manejo_tco2e_ano.tipico, 2)} tCO₂e/ano
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {manejoBase === "pasto_seco"
                    ? "Pasto seco emite pouco CH₄ basal (1%–2%): ganho principal vem da energia gerada."
                    : "Manejo líquido descoberto (>25 °C) captura 70%–80% de CH₄ espontâneo."}
                </p>
              </div>
            </div>
            <FonteInfo
              instituicao="IPCC (2019) / CIBiogás / EPE BEN / MCTI SIRENE (2025)"
              ano="2025–2026"
              dataConsulta="14/12/2026"
              tabela="calcBioenergia.ts + IBGE PPM (ΔIPSE = 0)"
              selo={escala === "municipal" ? "IBGE" : undefined}
            />
          </div>
        </>
      )}
    </div>
  );
}
