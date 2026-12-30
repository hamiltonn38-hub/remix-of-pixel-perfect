import { useState, useMemo } from "react";
import { usePits } from "@/context/PitsContext";
import {
  calcAnaliseEspacialMoranLISA,
  calcCorredoresBioenergeticos,
  VARIAVEIS_ESPACIAIS,
  type VariavelEspacialId,
} from "@/lib/calcGeoespacial";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import IndicadorExplicado from "@/components/IndicadorExplicado";
import FonteInfo from "@/components/FonteInfo";
import { Network, MapPinned, Route, Info } from "lucide-react";

function fmt(val: number, digits = 0): string {
  return val.toLocaleString("pt-BR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export default function CorredoresBioenergeticosCard() {
  const { selectedMunicipio: m, allMunicipios, setSelectedMunicipio } = usePits();

  const [variavel, setVariavel] = useState<VariavelEspacialId>("pel_mwh");
  const [raioMaxKm, setRaioMaxKm] = useState<number>(120);

  const analise = useMemo(
    () =>
      calcAnaliseEspacialMoranLISA(allMunicipios, {
        variavel,
        kVizinhos: 3,
        permutacoes: 999,
        seed: 42,
      }),
    [allMunicipios, variavel]
  );

  const corredores = useMemo(
    () => calcCorredoresBioenergeticos(allMunicipios, raioMaxKm),
    [allMunicipios, raioMaxKm]
  );

  const vizinhosAtivo = corredores.vizinhosPorMunicipio[m.codigoIBGE]?.slice(0, 3) ?? [];

  return (
    <div className="pits-card space-y-5 border-hydro/30">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
        <div>
          <h2 className="pits-section-title flex items-center gap-2">
            <Network size={19} className="text-hydro shrink-0" />
            Inteligência Geoespacial — Clusters LISA (Moran&apos;s I) &amp; Corredores Bioenergéticos
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Autocorrelação espacial sobre centróides e malhas oficiais do IBGE + detecção de sinergias cooperativas por distância geodésica.
          </p>
        </div>

        <IndicadorExplicado
          titulo="Estatística Espacial (Moran's I / LISA) e Corredores"
          compact
          oQueMede="Mede se municípios próximos geograficamente compartilham níveis semelhantes de biomassa, biogás ou vulnerabilidade social (Moran Global I e Local LISA — Anselin, 1995) e identifica pares dentro de um raio logístico para centrais cooperativas."
          oQueIndicaAqui={`Para ${analise.rotuloVariavel}, o Índice de Moran Global é ${analise.moranGlobalI.toFixed(4)} (E[I] = ${analise.esperadoE_I.toFixed(4)}, pseudo-p = ${analise.pseudoPGlobal.toFixed(3)}). Em ${m.municipio}, os vizinhos mais próximos na amostra são ${vizinhosAtivo.map((v) => `${v.municipio} (${v.distanciaKm} km)`).join(", ")}.`}
          comoAfetaPlanejamento={[
            "Permite planejar consórcios intermunicipais de biogás e gaseificação reduzindo custo de frete de biomassa/dejetos.",
            "Validação cruzada independente executada via PySAL (EPSG:31984 — SIRGAS 2000 UTM 24S) em docs/ANALISE_ESPACIAL.md.",
          ]}
          formula="I = (1/n) Σ z_i · (Wz)_i | d_Haversine = 2R · arcsin(√[sin²(Δφ/2) + cos φ₁ cos φ₂ sin²(Δλ/2)])"
          fonte="IBGE Malhas v3 (malhas_ibge.json); Anselin (1995); PySAL (SIRGAS 2000 EPSG:31984)"
          limitacoes={analise.avisoAmostral}
        />
      </div>

      {/* Controles + 3 KPIs Espaciais */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-5 pits-block p-3.5 space-y-3">
          <div className="space-y-1">
            <label htmlFor="select-variavel-lisa" className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block">
              Variável Territorial para Moran / LISA
            </label>
            <Select value={variavel} onValueChange={(v) => setVariavel(v as VariavelEspacialId)}>
              <SelectTrigger id="select-variavel-lisa" aria-label="Variável territorial para análise Moran e LISA" className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {VARIAVEIS_ESPACIAIS.map((v) => (
                  <SelectItem key={v.id} value={v.id} className="text-xs">
                    {v.rotulo}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Raio Logístico de Corredor</span>
              <span className="font-mono tabular-nums font-bold text-hydro">{raioMaxKm} km</span>
            </div>
            <Slider
              aria-label="Raio logístico máximo de corredor em quilômetros"
              value={[raioMaxKm]}
              min={50}
              max={180}
              step={10}
              onValueChange={([v]) => setRaioMaxKm(v)}
            />
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="pits-block p-3.5 flex flex-col justify-between">
            <span className="text-[11px] font-semibold uppercase text-muted-foreground flex items-center gap-1">
              <MapPinned size={13} className="text-primary" /> Moran Global (I)
            </span>
            <p className="text-2xl font-extrabold font-mono tabular-nums text-primary mt-1">
              {analise.moranGlobalI >= 0 ? "+" : ""}
              {analise.moranGlobalI.toFixed(4)}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Esperado E[I]: <strong className="font-mono tabular-nums">{analise.esperadoE_I.toFixed(4)}</strong>
            </p>
          </div>

          <div className="pits-block p-3.5 flex flex-col justify-between">
            <span className="text-[11px] font-semibold uppercase text-muted-foreground">
              Pseudo-p ({analise.permutacoes} perm.)
            </span>
            <p className="text-2xl font-extrabold font-mono tabular-nums text-secondary mt-1">
              {analise.pseudoPGlobal.toFixed(3)}
            </p>
            <p className="text-[11px] text-muted-foreground">
              z-score: <strong className="font-mono tabular-nums">{analise.zScorePermutacao.toFixed(2)}</strong> (exploratório n={analise.n})
            </p>
          </div>

          <div className="pits-block p-3.5 flex flex-col justify-between">
            <span className="text-[11px] font-semibold uppercase text-muted-foreground flex items-center gap-1">
              <Route size={13} className="text-hydro" /> Corredores ≤ {raioMaxKm} km
            </span>
            <p className="text-2xl font-extrabold font-mono tabular-nums text-hydro mt-1">
              {corredores.corredores.length}
            </p>
            <p className="text-[11px] text-muted-foreground">
              de {corredores.totalParesAvaliados} pares geodésicos avaliados
            </p>
          </div>
        </div>
      </div>

      {/* Nota metodológica honesta */}
      <div className="p-2.5 rounded-lg border border-border/70 bg-muted/30 text-xs flex items-start gap-2 text-muted-foreground">
        <Info size={15} className="text-hydro shrink-0 mt-0.5" />
        <span>
          <strong className="text-foreground">{analise.interpretacaoGlobal}</strong> {analise.avisoAmostral}
        </span>
      </div>

      {/* Tabelas: LISA (esquerda) + Corredores Bioenergéticos (direita) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* LISA */}
        <div className="xl:col-span-6 border border-border/60 rounded-xl overflow-hidden">
          <div className="px-3 py-2 bg-muted/40 border-b border-border/60 text-xs font-semibold">
            Decomposição LISA — {analise.rotuloVariavel}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="text-left py-2 px-2.5">Município</th>
                  <th className="text-right py-2 px-2.5">Valor</th>
                  <th className="text-right py-2 px-2.5">I_i</th>
                  <th className="text-left py-2 px-2.5">Cluster LISA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {[...analise.itens]
                  .sort((a, b) => b.valor - a.valor)
                  .map((row) => {
                    const isCurrent = row.codigoIBGE === m.codigoIBGE;
                    const targetMun = allMunicipios.find((mu) => mu.codigoIBGE === row.codigoIBGE);
                    return (
                      <tr
                        key={row.codigoIBGE}
                        onClick={() => targetMun && setSelectedMunicipio(targetMun)}
                        className={`cursor-pointer transition-colors ${
                          isCurrent ? "bg-primary/10 font-medium" : "hover:bg-muted/30"
                        }`}
                      >
                        <td className="py-2 px-2.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (targetMun) setSelectedMunicipio(targetMun);
                            }}
                            className="text-left hover:text-primary font-inherit rounded"
                          >
                            {row.municipio}
                          </button>
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono tabular-nums">
                          {variavel === "ivs"
                            ? row.valor.toFixed(4)
                            : variavel === "densidade_biomassa"
                            ? fmt(row.valor, 1)
                            : fmt(row.valor, 0)}
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono tabular-nums">
                          {row.moranLocalI >= 0 ? "+" : ""}
                          {row.moranLocalI.toFixed(3)}
                        </td>
                        <td className="py-2 px-2.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              row.quadrante === "HL" ? "text-accent-foreground" : "text-white"
                            }`}
                            style={{ backgroundColor: row.corHex }}
                          >
                            {row.quadrante}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Corredores Bioenergéticos Cooperativos */}
        <div className="xl:col-span-6 border border-border/60 rounded-xl overflow-hidden flex flex-col">
          <div className="px-3 py-2 bg-muted/40 border-b border-border/60 text-xs font-semibold">
            Corredores Bioenergéticos Cooperativos (≤ {raioMaxKm} km — {corredores.corredores.length} pares)
          </div>
          <div className="overflow-x-auto max-h-[430px] overflow-y-auto">
            {corredores.corredores.length === 0 ? (
              <p className="p-6 text-center text-xs text-muted-foreground">
                Nenhum par intermunicipal dentro de {raioMaxKm} km. Amplie o raio logístico no controle acima.
              </p>
            ) : (
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="text-left py-2 px-2.5">Corredor</th>
                    <th className="text-right py-2 px-2.5">Distância</th>
                    <th className="text-right py-2 px-2.5">PEL (MWh/ano)</th>
                    <th className="text-right py-2 px-2.5">CH₄ (Nm³/ano)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {corredores.corredores.map((cor) => {
                    const touchesActive =
                      cor.origemIBGE === m.codigoIBGE || cor.destinoIBGE === m.codigoIBGE;
                    return (
                      <tr
                        key={cor.id}
                        className={touchesActive ? "bg-hydro/10 font-medium" : "hover:bg-muted/20"}
                      >
                        <td className="py-2 px-2.5">
                          <div>
                            {cor.origemNome} ↔ {cor.destinoNome}
                          </div>
                          <div className="text-[10px] text-muted-foreground">{cor.perfilSinergia}</div>
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono tabular-nums whitespace-nowrap">
                          {cor.distanciaKm.toFixed(1)} km
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono tabular-nums">
                          {fmt(cor.pelCombinadoMWh, 0)}
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono tabular-nums">
                          {fmt(cor.ch4CombinadoNm3Ano, 0)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      <FonteInfo
        instituicao="IBGE Malhas v3 + Anselin (1995) + Validação PySAL (SIRGAS 2000 EPSG:31984)"
        ano={2026}
        dataConsulta="15/12/2026"
        tabela="calcGeoespacial.ts + docs/ANALISE_ESPACIAL.md (ΔIPSE = 0)"
      />
    </div>
  );
}
