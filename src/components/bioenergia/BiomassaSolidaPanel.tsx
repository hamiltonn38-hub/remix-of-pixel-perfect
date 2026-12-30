import { useState, useMemo, useEffect } from "react";
import { usePits } from "@/context/PitsContext";
import { calcSimulacaoBiomassaSolida } from "@/lib/calcBioenergia";
import {
  TECNOLOGIAS_BIOMASSA_SOLIDA,
  type TecnologiaBiomassaId,
} from "@/data/bioenergiaParametrosData";
import { EPE_CONSUMO_RESIDENCIAL_CE_KWH_MES, REGIMES_PEL } from "@/lib/calcPits";
import { PitsBarChart } from "@/components/charts/PitsCharts";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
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
  Gauge,
  Trees,
  Sun,
  ExternalLink,
  AlertTriangle,
  Download,
  FileJson,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import FonteInfo from "@/components/FonteInfo";
import {
  buildBiomassaScenarioCSV,
  buildBioenergiaScenarioJSON,
  downloadTextFile,
} from "@/lib/exportBioenergia";

interface BiomassaSolidaPanelProps {
  escala: "municipal" | "local";
}

function fmt(val: number, digits = 0): string {
  return val.toLocaleString("pt-BR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export default function BiomassaSolidaPanel({ escala }: BiomassaSolidaPanelProps) {
  const { selectedMunicipio: m, litParams, regimePEL } = usePits();

  const [areaNativaHa, setAreaNativaHa] = useState<number>(
    escala === "municipal" ? m.area_nativa_ha : 150
  );
  const [fracaoManejo, setFracaoManejo] = useState<number>(
    escala === "municipal" ? litParams.f_i : 0.2
  );
  const [produtividadeNativa, setProdutividadeNativa] = useState<number>(
    escala === "municipal" ? litParams.Y_i : 2.1
  );
  const [areaSafHa, setAreaSafHa] = useState<number>(
    escala === "municipal" ? m.area_saf_ha : 10
  );
  const [produtividadeSaf, setProdutividadeSaf] = useState<number>(10.0);
  const [pciMJkg, setPciMJkg] = useState<number>(litParams.PCI);
  const [tecnologiaId, setTecnologiaId] = useState<TecnologiaBiomassaId>("gasificacao_ice");

  // Sincroniza premissas locais quando município, regimePEL ou escala muda (sem mutar PitsContext: ΔIPSE = 0)
  useEffect(() => {
    if (escala === "municipal") {
      setAreaNativaHa(m.area_nativa_ha);
      setAreaSafHa(m.area_saf_ha);
      setFracaoManejo(litParams.f_i);
      setProdutividadeNativa(litParams.Y_i);
      setPciMJkg(litParams.PCI);
    } else {
      setAreaNativaHa(150);
      setFracaoManejo(0.2);
      setProdutividadeNativa(2.1);
      setAreaSafHa(10);
      setProdutividadeSaf(10.0);
      setPciMJkg(16.5);
    }
  }, [escala, m.codigoIBGE, m.area_nativa_ha, m.area_saf_ha, litParams.f_i, litParams.Y_i, litParams.PCI, regimePEL]);

  const resultado = useMemo(
    () =>
      calcSimulacaoBiomassaSolida({
        areaNativaHa,
        fracaoManejo,
        produtividadeNativa,
        areaSafHa,
        produtividadeSaf,
        pciMJkg,
        tecnologiaId,
      }),
    [areaNativaHa, fracaoManejo, produtividadeNativa, areaSafHa, produtividadeSaf, pciMJkg, tecnologiaId]
  );

  const tecMeta = useMemo(
    () => TECNOLOGIAS_BIOMASSA_SOLIDA.find((t) => t.id === tecnologiaId) ?? TECNOLOGIAS_BIOMASSA_SOLIDA[0],
    [tecnologiaId]
  );

  const chartData = useMemo(() => {
    if (!resultado) return [];
    const labels: Record<TecnologiaBiomassaId, string> = {
      gasificacao_ice: "Gaseif. + ICE",
      ciclo_rankine: "Rankine Vapor",
      chp_biomassa: "CHP Biomassa",
      termico_eficiente: "Térmica Efic.",
    };
    return resultado.comparativoTecnologias.map((t) => ({
      tecnologia: labels[t.tecnologiaId],
      min: t.energia_util_total_mwh_ano.min,
      tipico: t.energia_util_total_mwh_ano.tipico,
      max: t.energia_util_total_mwh_ano.max,
    }));
  }, [resultado]);

  return (
    <div className="space-y-6">
      {/* Entradas e Seletor Tecnológico */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="pits-card lg:col-span-7 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="pits-section-title text-base">
                {escala === "municipal"
                  ? `Base Florestal & SAF — ${m.municipio}`
                  : "Base Florestal Local / Cooperativa (Editável)"}
              </h2>
              <p className="text-xs text-muted-foreground">
                {escala === "municipal"
                  ? `MapBiomas Col. 11 + Censo Agro 2017 • Regime global: ${REGIMES_PEL[regimePEL].shortLabel}`
                  : "Parâmetros físicos locais editáveis pelo usuário (ΔIPSE = 0)"}
              </p>
            </div>
            {escala === "municipal" && (
              <span className="pits-badge pits-badge-warning shrink-0 inline-flex items-center gap-1">
                <Sun size={12} /> Solar rural: {fmt(m.energia_solar_estab_pct, 1)}% estab.
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label htmlFor="bio-area-nativa" className="text-[11px] font-medium text-muted-foreground">
                Área Caatinga elegível (ha)
              </label>
              <Input
                id="bio-area-nativa"
                type="number"
                min={0}
                value={areaNativaHa}
                onChange={(e) => setAreaNativaHa(Math.max(0, Number(e.target.value) || 0))}
                className="h-8 font-mono text-xs"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="bio-yi-nativa" className="text-[11px] font-medium text-muted-foreground">
                Produtividade Y_i (t MS/ha/ano)
              </label>
              <Input
                id="bio-yi-nativa"
                type="number"
                min={0}
                step={0.1}
                value={produtividadeNativa}
                onChange={(e) => setProdutividadeNativa(Math.max(0, Number(e.target.value) || 0))}
                className="h-8 font-mono text-xs"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="bio-area-saf" className="text-[11px] font-medium text-muted-foreground">
                Área de SAFs (ha)
              </label>
              <Input
                id="bio-area-saf"
                type="number"
                min={0}
                value={areaSafHa}
                onChange={(e) => setAreaSafHa(Math.max(0, Number(e.target.value) || 0))}
                className="h-8 font-mono text-xs"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="bio-ysaf" className="text-[11px] font-medium text-muted-foreground">
                Produtividade SAF (t MS/ha/ano)
              </label>
              <Input
                id="bio-ysaf"
                type="number"
                min={0}
                step={0.5}
                value={produtividadeSaf}
                onChange={(e) => setProdutividadeSaf(Math.max(0, Number(e.target.value) || 0))}
                className="h-8 font-mono text-xs"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <div className="flex justify-between text-xs mb-1">
                <span>Fração rotativa PMFS (f_i)</span>
                <span className="font-mono tabular-nums font-bold text-secondary">
                  {(fracaoManejo * 100).toFixed(0)}%
                </span>
              </div>
              <Slider
                aria-label="Fração rotativa sob manejo florestal sustentável"
                value={[Math.round(fracaoManejo * 100)]}
                min={5}
                max={100}
                step={5}
                onValueChange={([v]) => setFracaoManejo(v / 100)}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Poder Calorífico Inferior da Biomassa Seca (PCI)</span>
              <span className="font-mono tabular-nums font-bold">{fmt(pciMJkg, 1)} MJ/kg</span>
            </div>
            <Slider
              aria-label="Poder calorífico inferior da biomassa seca em MJ por kg"
              value={[pciMJkg]}
              min={15}
              max={18}
              step={0.1}
              onValueChange={([v]) => setPciMJkg(v)}
            />
          </div>
        </div>

        {/* Painel Direito: Tecnologia de Conversão */}
        <div className="pits-card lg:col-span-5 space-y-3">
          <h2 className="pits-section-title text-base">
            Tecnologia de Conversão Energética
          </h2>
          <Select
            value={tecnologiaId}
            onValueChange={(v) => setTecnologiaId(v as TecnologiaBiomassaId)}
          >
            <SelectTrigger aria-label="Tecnologia de conversão energética de biomassa sólida" className="text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TECNOLOGIAS_BIOMASSA_SOLIDA.map((t) => (
                <SelectItem key={t.id} value={t.id} className="text-xs">
                  {t.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground leading-relaxed">{tecMeta.descricao}</p>
          <div className="p-3 rounded-lg bg-muted/30 border border-border/60 text-xs space-y-1">
            <p>
              <strong>Condições:</strong> {tecMeta.condicoes}
            </p>
            <p className="text-muted-foreground flex items-center gap-1 flex-wrap">
              <span>Referência: {tecMeta.referencia}</span>
              <a
                href={tecMeta.doi_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-primary hover:underline"
              >
                Fonte <ExternalLink size={11} />
              </a>
            </p>
          </div>
          {escala === "municipal" && (
            <p className="text-[11px] text-muted-foreground">
              Contexto híbrido (Censo Agro 2017):{" "}
              <strong>{fmt(m.energia_solar_estab_pct, 1)}%</strong> dos estabelecimentos rurais em{" "}
              {m.municipio} já declaram energia solar — base para complementaridade solar + bioenergia.
            </p>
          )}
        </div>
      </div>

      {!resultado ? (
        <div className="pits-card text-center py-10 space-y-2">
          <AlertTriangle className="mx-auto text-accent-readable" size={28} />
          <h3 className="font-semibold text-base">Nenhuma biomassa sólida configurada</h3>
          <p className="text-xs text-muted-foreground">
            Informe área nativa sob PMFS ou área de SAF positiva para calcular o potencial energético.
          </p>
        </div>
      ) : (
        <>
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="pits-card space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="pits-label">Biomassa Seca Anual</span>
                <Trees size={16} className="text-secondary" />
              </div>
              <p className="pits-metric font-mono">
                {fmt(resultado.biomassa_total_seca_t_ano, 1)}{" "}
                <span className="text-xs font-normal text-muted-foreground">t MS/ano</span>
              </p>
              <p className="text-xs text-muted-foreground">
                Nativa PMFS: <strong className="font-mono">{fmt(resultado.biomassa_nativa_seca_t_ano, 1)}</strong> t • SAF:{" "}
                <strong className="font-mono">{fmt(resultado.biomassa_saf_seca_t_ano, 1)}</strong> t
              </p>
            </div>

            <div className="pits-card space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="pits-label">Energia Primária</span>
                <Gauge size={16} className="text-primary" />
              </div>
              <p className="pits-metric font-mono">
                {fmt(resultado.energia_quimica_primaria_mwh_ano, 1)}{" "}
                <span className="text-xs font-normal text-muted-foreground">MWh/ano</span>
              </p>
              <p className="text-xs text-muted-foreground">
                Equivalente a{" "}
                <strong className="font-mono">{fmt(resultado.energia_quimica_primaria_gj_ano, 0)}</strong> GJ/ano (PCI {fmt(pciMJkg, 1)} MJ/kg)
              </p>
            </div>

            <div className="pits-card space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="pits-label">Geração Elétrica</span>
                <Zap size={16} className="text-primary" />
              </div>
              {resultado.selecionada.geracao_eletrica_mwh_ano.tipico > 0 ? (
                <>
                  <p className="pits-metric font-mono">
                    {fmt(resultado.selecionada.geracao_eletrica_mwh_ano.tipico, 1)}{" "}
                    <span className="text-xs font-normal text-muted-foreground">MWhₑ/ano</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Potência (FC 80%):{" "}
                    <strong className="font-mono">
                      {fmt(resultado.selecionada.potencia_eletrica_kw.tipico, 1)} kWₑ
                    </strong>
                  </p>
                </>
              ) : (
                <>
                  <p className="text-base font-bold text-muted-foreground pt-1">
                    Não se aplica (rota térmica)
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Conversão integral voltada a calor útil para cocção/secagem.
                  </p>
                </>
              )}
            </div>

            <div className="pits-card space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="pits-label">Energia Útil Total</span>
                <Flame size={16} className="text-accent-readable" />
              </div>
              <p className="pits-metric font-mono">
                {fmt(resultado.selecionada.energia_util_total_mwh_ano.tipico, 1)}{" "}
                <span className="text-xs font-normal text-muted-foreground">MWh/ano</span>
              </p>
              <p className="text-xs text-muted-foreground">
                Eficiência global típica:{" "}
                <strong className="font-mono">{resultado.selecionada.eficiencia_total_pct.tipico}%</strong>
              </p>
              {resultado.selecionada.domicilios_ref_epe_ce.tipico > 0 && (
                <p className="text-[11px] text-muted-foreground">
                  Ref. EPE-CE: ~{fmt(resultado.selecionada.domicilios_ref_epe_ce.tipico)} domicílios ({EPE_CONSUMO_RESIDENCIAL_CE_KWH_MES} kWh/mês)
                </p>
              )}
            </div>
          </div>

          {/* Gráfico comparativo das 4 tecnologias */}
          <div className="pits-card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="pits-section-title text-base mb-0.5">
                  Comparativo Tecnológico — Energia Útil Total (MWh/ano)
                </h3>
                <p className="text-xs text-muted-foreground">
                  Faixas Conservador / Típico / Otimista por rota tecnológica (IEA Bioenergy / IRENA / FAO)
                </p>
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
                      areaNativaHa,
                      fracaoManejo,
                      produtividadeNativa,
                      areaSafHa,
                      pciMJkg,
                    };
                    const csv = buildBiomassaScenarioCSV(meta, resultado);
                    const slug = escala === "municipal" ? m.municipio.toLowerCase().replace(/\s+/g, "_") : "escala_local";
                    downloadTextFile(csv, `pits_biomassa_${slug}.csv`, "text/csv;charset=utf-8;");
                    toast.success("Cenário de biomassa sólida exportado em CSV!");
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
                      areaNativaHa,
                      fracaoManejo,
                      produtividadeNativa,
                      areaSafHa,
                      pciMJkg,
                    };
                    const json = buildBioenergiaScenarioJSON("biomassa_solida", meta, resultado);
                    const slug = escala === "municipal" ? m.municipio.toLowerCase().replace(/\s+/g, "_") : "escala_local";
                    downloadTextFile(json, `pits_biomassa_${slug}.json`, "application/json;charset=utf-8;");
                    toast.success("Cenário de biomassa sólida exportado em JSON!");
                  }}
                >
                  <FileJson size={13} className="mr-1" /> Exportar JSON
                </Button>
              </div>
            </div>
            <PitsBarChart
              data={chartData}
              xKey="tecnologia"
              yUnit=" MWh"
              height={250}
              showLegend
              bars={[
                { key: "min", name: "Conservador", color: "hsl(var(--muted-foreground))" },
                { key: "tipico", name: "Típico", color: "hsl(var(--secondary))" },
                { key: "max", name: "Otimista", color: "hsl(var(--accent))" },
              ]}
            />
          </div>

          {/* Tabela comparativa das 4 tecnologias */}
          <div className="pits-card space-y-3">
            <h3 className="pits-section-title text-base">
              Tabela Comparativa por Tecnologia (Biomassa Lenhosa Seca)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="py-2 pr-3 font-semibold">Tecnologia</th>
                    <th className="py-2 px-3 font-semibold">η Elétrica</th>
                    <th className="py-2 px-3 font-semibold">η Total</th>
                    <th className="py-2 px-3 font-semibold">Elétrica Típica (MWh/ano)</th>
                    <th className="py-2 px-3 font-semibold">Calor Útil (MWh/ano)</th>
                    <th className="py-2 px-3 font-semibold">Potência (kWₑ)</th>
                    <th className="py-2 pl-3 font-semibold">Fonte</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {resultado.comparativoTecnologias.map((row) => {
                    const meta = TECNOLOGIAS_BIOMASSA_SOLIDA.find((t) => t.id === row.tecnologiaId)!;
                    const active = row.tecnologiaId === tecnologiaId;
                    return (
                      <tr key={row.tecnologiaId} className={active ? "bg-primary/5 font-medium" : ""}>
                        <td className="py-2.5 pr-3">{row.nome}</td>
                        <td className="py-2.5 px-3 font-mono tabular-nums">{row.eficiencia_eletrica_pct.tipico}%</td>
                        <td className="py-2.5 px-3 font-mono tabular-nums">{row.eficiencia_total_pct.tipico}%</td>
                        <td className="py-2.5 px-3 font-mono tabular-nums">
                          {fmt(row.geracao_eletrica_mwh_ano.tipico, 1)}
                        </td>
                        <td className="py-2.5 px-3 font-mono tabular-nums">{fmt(row.calor_util_mwh_ano.tipico, 1)}</td>
                        <td className="py-2.5 px-3 font-mono tabular-nums">{fmt(row.potencia_eletrica_kw.tipico, 1)}</td>
                        <td className="py-2.5 pl-3">
                          <a
                            href={meta.doi_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-primary hover:underline"
                          >
                            Ref. <ExternalLink size={11} />
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <FonteInfo
              instituicao="IEA Bioenergy / IRENA / FAO / MapBiomas Col. 11"
              ano="2025–2026"
              dataConsulta="14/12/2026"
              tabela="calcBioenergia.ts + bioenergia_parametros.csv (ΔIPSE = 0)"
              selo={escala === "municipal" ? "MapBiomas" : undefined}
            />
          </div>
        </>
      )}
    </div>
  );
}
