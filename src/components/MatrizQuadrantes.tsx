import { useMemo } from "react";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from "recharts";
import { usePits } from "@/context/PitsContext";
import { calcMediana, gjToMwh } from "@/lib/calcPits";
import IndicadorExplicado from "@/components/IndicadorExplicado";
import FonteInfo from "@/components/FonteInfo";

export default function MatrizQuadrantes() {
  const { allMunicipios, selectedMunicipio, setSelectedMunicipio } = usePits();

  const { data, medPelMwh, medIvs } = useMemo(() => {
    const pts = allMunicipios.map((mu) => ({
      codigoIBGE: mu.codigoIBGE,
      municipio: mu.municipio,
      pelMwh: Math.round(gjToMwh(mu.PEL)),
      ivs: Number(mu.IVS.toFixed(4)),
      quadrante: mu.quadrante.titulo,
      ipseNorm: mu.IPSE_norm,
      ipseInclusaoNorm: mu.IPSE_inclusao_norm,
      coberturaPct: mu.cobertura_nativa_pct,
      isSelected: mu.codigoIBGE === selectedMunicipio.codigoIBGE,
    }));

    return {
      data: pts,
      medPelMwh: Math.round(calcMediana(pts.map((p) => p.pelMwh))),
      medIvs: Number(calcMediana(pts.map((p) => p.ivs)).toFixed(4)),
    };
  }, [allMunicipios, selectedMunicipio.codigoIBGE]);

  return (
    <div className="pits-card space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="pits-section-title">
            Matriz de Planejamento Territorial (Oferta Energética × Vulnerabilidade Social)
          </h2>
          <p className="text-xs text-muted-foreground">
            Cada ponto é um município. Clique em um ponto para selecioná-lo. As linhas pontilhadas marcam as medianas do grupo.
          </p>
        </div>
        <IndicadorExplicado
          titulo="Matriz de Quadrantes (PEL × IVS)"
          oQueMede="Cruza o Potencial Energético Local (PEL em MWh/ano, eixo horizontal) com o Índice de Vulnerabilidade Social (IVS de 0 a 1, eixo vertical) para os 10 municípios."
          oQueIndicaAqui={`${selectedMunicipio.municipio} está no quadrante "${selectedMunicipio.quadrante.titulo}" (${selectedMunicipio.quadrante.resumo}).`}
          comoAfetaPlanejamento={[
            "Canto superior direito (Alto PEL + Alto IVS): Prioridade de Inclusão — levar saneamento, cocção limpa e manejo comunitário junto com a bioenergia.",
            "Canto inferior direito (Alto PEL + Baixo IVS): Pronto para Escala — infraestrutura mais consolidada permite estruturar cadeias produtivas certificadas.",
            "Canto superior esquerdo (Baixo PEL + Alto IVS): Urgência Social — focar em água, esgoto, resíduos, renda e restauração antes de explorar biomassa.",
            "Canto inferior esquerdo (Baixo PEL + Baixo IVS): Conservação e Eficiência — foco em solar distribuída, eficiência e proteção dos remanescentes.",
          ]}
          formula="Eixo X: PEL (MWh/ano) = PEL (GJ/ano) ÷ 3,6 | Eixo Y: IVS (0–1) = Σ w_k·C_k | Divisores: Medianas do grupo"
          fonte="PITS sobre MapBiomas Coleção 11 e IBGE Censo Demográfico 2022"
          limitacoes="As medianas separam os 10 municípios entre si; estar abaixo da mediana de IVS não significa ausência de carências absolutas."
        />
      </div>

      {/* Legenda rápida dos 4 quadrantes */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-[11px]">
        <div className="p-2 rounded-lg border border-destructive/25 bg-destructive/5">
          <p className="font-semibold text-destructive">Sup. Esq.: Urgência Social</p>
          <p className="text-muted-foreground">Menor PEL + Maior IVS</p>
        </div>
        <div className="p-2 rounded-lg border border-primary/30 bg-primary/5">
          <p className="font-semibold text-primary">Sup. Dir.: Prioridade de Inclusão</p>
          <p className="text-muted-foreground">Maior PEL + Maior IVS</p>
        </div>
        <div className="p-2 rounded-lg border border-hydro/25 bg-hydro/5">
          <p className="font-semibold text-hydro">Inf. Esq.: Conservação & Eficiência</p>
          <p className="text-muted-foreground">Menor PEL + Menor IVS</p>
        </div>
        <div className="p-2 rounded-lg border border-success/30 bg-success/5">
          <p className="font-semibold text-success">Inf. Dir.: Pronto para Escala</p>
          <p className="text-muted-foreground">Maior PEL + Menor IVS</p>
        </div>
      </div>

      <div className="w-full h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 20, right: 24, bottom: 20, left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis
              type="number"
              dataKey="pelMwh"
              name="PEL (MWh/ano)"
              tick={{ fontSize: 11 }}
              stroke="hsl(var(--muted-foreground))"
              tickFormatter={(v) => `${(Number(v) / 1000).toFixed(0)}k`}
              label={{
                value: "Potencial Energético Local — PEL (MWh/ano) →",
                position: "insideBottom",
                offset: -10,
                fontSize: 11,
                fill: "hsl(var(--muted-foreground))",
              }}
            />
            <YAxis
              type="number"
              dataKey="ivs"
              name="IVS (0–1)"
              domain={[0, 0.55]}
              tick={{ fontSize: 11 }}
              stroke="hsl(var(--muted-foreground))"
              label={{
                value: "Vulnerabilidade (IVS) ↑",
                angle: -90,
                position: "insideLeft",
                fontSize: 11,
                fill: "hsl(var(--muted-foreground))",
              }}
            />
            <ReferenceLine
              x={medPelMwh}
              stroke="hsl(var(--muted-foreground))"
              strokeDasharray="4 4"
              label={{ value: "Mediana PEL", position: "top", fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
            />
            <ReferenceLine
              y={medIvs}
              stroke="hsl(var(--muted-foreground))"
              strokeDasharray="4 4"
              label={{ value: "Mediana IVS", position: "insideTopRight", fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
            />
            <Tooltip
              cursor={{ strokeDasharray: "3 3" }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload;
                return (
                  <div className="rounded-lg border border-border bg-card p-3 text-xs shadow-md space-y-1">
                    <p className="font-bold text-foreground">{d.municipio}</p>
                    <p className="text-primary font-semibold">{d.quadrante}</p>
                    <p className="text-muted-foreground">
                      PEL: <strong className="text-foreground">{d.pelMwh.toLocaleString("pt-BR")} MWh/ano</strong>
                    </p>
                    <p className="text-muted-foreground">
                      IVS: <strong className="text-foreground">{d.ivs.toFixed(4)}</strong>
                    </p>
                    <p className="text-muted-foreground">
                      Veg. Nativa: <strong className="text-foreground">{d.coberturaPct}%</strong>
                    </p>
                  </div>
                );
              }}
            />
            <Scatter
              data={data}
              onClick={(node: { codigoIBGE?: string; payload?: { codigoIBGE?: string } }) => {
                const code = node?.codigoIBGE ?? node?.payload?.codigoIBGE;
                const found = allMunicipios.find((mu) => mu.codigoIBGE === code);
                if (found) setSelectedMunicipio(found);
              }}
              className="cursor-pointer"
            >
              {data.map((entry) => (
                <Cell
                  key={entry.codigoIBGE}
                  fill={entry.isSelected ? "hsl(var(--primary))" : "hsl(var(--secondary))"}
                  stroke={entry.isSelected ? "hsl(var(--foreground))" : "hsl(var(--card))"}
                  strokeWidth={entry.isSelected ? 2.5 : 1.5}
                  r={entry.isSelected ? 9 : 6}
                />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      {/* Diagnóstico do quadrante ativo */}
      <div className={`p-3 rounded-xl border text-xs space-y-1 ${selectedMunicipio.quadrante.badgeClass}`}>
        <p className="font-bold">
          {selectedMunicipio.municipio}: {selectedMunicipio.quadrante.titulo}
        </p>
        <p className="text-foreground/90">{selectedMunicipio.quadrante.acaoPlanejamento}</p>
      </div>

      <FonteInfo
        instituicao="PITS / MapBiomas Col. 11 e IBGE Censo 2022"
        ano={2026}
        dataConsulta="11/10/2026"
        tabela="Cruzamento territorial de PEL (Eq. 2) e IVS (Eq. 4)"
      />
    </div>
  );
}
