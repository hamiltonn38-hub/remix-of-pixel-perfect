import { useState, useMemo } from "react";
import { usePits } from "@/context/PitsContext";
import { gjToMwh } from "@/lib/calcPits";
import { getMapBiomasMunicipio } from "@/data/mapbiomas";
import MatrizQuadrantes from "@/components/MatrizQuadrantes";
import CorredoresBioenergeticosCard from "@/components/geoespacial/CorredoresBioenergeticosCard";
import IndicadorExplicado from "@/components/IndicadorExplicado";
import FonteInfo from "@/components/FonteInfo";
import { ArrowLeftRight, ArrowUpDown, CheckCircle2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type SortField = "IPSE" | "IPSE_inclusao" | "PEL" | "IVS" | "cobertura_nativa_pct" | "lenha_pevs_m3_ano" | "populacao";

export default function Comparador() {
  const { allMunicipios, selectedMunicipio, setSelectedMunicipio, lenteAnalitica } = usePits();

  const [munA, setMunA] = useState<string>(selectedMunicipio.codigoIBGE);
  const [munB, setMunB] = useState<string>(
    selectedMunicipio.codigoIBGE === "2302800" ? "2312908" : "2302800" // Canindé ou Sobral
  );
  const [munC, setMunC] = useState<string>(
    selectedMunicipio.codigoIBGE === "2307304" ? "2304103" : "2307304" // Juazeiro do Norte ou Crateús
  );
  const [sortBy, setSortBy] = useState<SortField>(
    lenteAnalitica === "inclusao" ? "IPSE_inclusao" : "IPSE"
  );

  const selecionados = useMemo(() => {
    const codes = [munA, munB, munC].filter((c) => c !== "none");
    return codes
      .map((c) => allMunicipios.find((m) => m.codigoIBGE === c))
      .filter((m): m is NonNullable<typeof m> => Boolean(m));
  }, [allMunicipios, munA, munB, munC]);

  const tabelaOrdenada = useMemo(() => {
    return [...allMunicipios].sort((a, b) => {
      if (sortBy === "IVS") return a.IVS - b.IVS;
      return (b[sortBy] as number) - (a[sortBy] as number);
    });
  }, [allMunicipios, sortBy]);

  const linhasComparacao = [
    {
      label: "População (Censo 2022)",
      fn: (m: typeof selectedMunicipio) => `${m.populacao.toLocaleString("pt-BR")} hab.`,
    },
    {
      label: "Área Territorial",
      fn: (m: typeof selectedMunicipio) => `${m.area_km2.toLocaleString("pt-BR")} km²`,
    },
    {
      label: "Rendimento Mediano (Censo 2022)",
      fn: (m: typeof selectedMunicipio) => `R$ ${m.economia_ibge.rendimento_mediano_mensal_2022_brl.toLocaleString("pt-BR")}/mês`,
    },
    {
      label: "PIB per Capita (IBGE)",
      fn: (m: typeof selectedMunicipio) =>
        m.economia_ibge.pib_per_capita_reais !== null && m.economia_ibge.pib_per_capita_reais !== undefined
          ? `R$ ${m.economia_ibge.pib_per_capita_reais.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}`
          : "Dados indisponíveis",
    },
    {
      label: "Quadrante de Planejamento",
      fn: (m: typeof selectedMunicipio) => m.quadrante.titulo,
    },
    {
      label: "PEL (Potencial Energético Local)",
      fn: (m: typeof selectedMunicipio) => `${gjToMwh(m.PEL).toLocaleString("pt-BR", { maximumFractionDigits: 0 })} MWh/ano`,
    },
    {
      label: "IPSE Prontidão (PEL / IVS*)",
      fn: (m: typeof selectedMunicipio) => `${m.IPSE_norm.toFixed(3)} (${(m.IPSE / 1e6).toFixed(2)}M GJ/ano)`,
    },
    {
      label: "IPSE Inclusão Social (PEL × IVS*)",
      fn: (m: typeof selectedMunicipio) => `${m.IPSE_inclusao_norm.toFixed(3)} (${(m.IPSE_inclusao / 1e3).toFixed(0)}k GJ/ano)`,
    },
    {
      label: "IVS (Vulnerabilidade Social 0–1)",
      fn: (m: typeof selectedMunicipio) => `${m.IVS.toFixed(4)}`,
    },
    {
      label: "  • Sem rede geral de água",
      fn: (m: typeof selectedMunicipio) => `${(m.carencias.agua * 100).toFixed(1)}%`,
    },
    {
      label: "  • Esgotamento inadequado",
      fn: (m: typeof selectedMunicipio) => `${(m.carencias.esgoto * 100).toFixed(1)}%`,
    },
    {
      label: "  • Sem coleta direta de lixo",
      fn: (m: typeof selectedMunicipio) => `${(m.carencias.lixo * 100).toFixed(1)}%`,
    },
    {
      label: "  • Déficit rendimento vs. SM 2022",
      fn: (m: typeof selectedMunicipio) => `${(m.carencias.renda * 100).toFixed(1)}%`,
    },
    {
      label: "Vegetação Nativa (MapBiomas 2025)",
      fn: (m: typeof selectedMunicipio) => `${m.cobertura_nativa_pct}% (${m.area_nativa_ha.toLocaleString("pt-BR")} ha)`,
    },
    {
      label: "Variação Nativa 1985 → 2025 (40 anos)",
      fn: (m: typeof selectedMunicipio) => {
        const mb = getMapBiomasMunicipio(m.codigoIBGE);
        const s = mb?.serie_vegetacao_nativa_completa;
        if (!s || s.length === 0) return "Dados indisponíveis";
        const p85 = s[0].pct;
        const p25 = s[s.length - 1].pct;
        const diff = (p25 - p85).toFixed(1);
        return `${p85}% → ${p25}% (${Number(diff) >= 0 ? "+" : ""}${diff} p.p.)`;
      },
    },
    {
      label: "Alertas SAD-Caatinga (MapBiomas)",
      fn: (m: typeof selectedMunicipio) => `${m.alertas_desmatamento} alertas (${m.area_desmatamento_alertas_ha.toFixed(1)} ha)`,
    },
    {
      label: "Lenha Extraída (IBGE PEVS 2025)",
      fn: (m: typeof selectedMunicipio) => `${m.lenha_pevs_m3_ano.toLocaleString("pt-BR")} m³/ano`,
    },
    {
      label: "Estabelecimentos c/ SAFs (Censo Agro 2017)",
      fn: (m: typeof selectedMunicipio) => `${m.safs_pct}% (${m.area_saf_ha.toLocaleString("pt-BR")} ha)`,
    },
    {
      label: "Orientação Técnica Rural (Censo Agro)",
      fn: (m: typeof selectedMunicipio) => `${m.orientacao_tecnica_pct}%`,
    },
    {
      label: "Energia Solar Rural (Censo Agro)",
      fn: (m: typeof selectedMunicipio) => `${m.energia_solar_estab_pct}%`,
    },
    {
      label: "Rebanhos PPM (Bovinos + Caprinos + Ovinos)",
      fn: (m: typeof selectedMunicipio) =>
        `${(m.pecuaria_ppm.bovino + m.pecuaria_ppm.caprino + m.pecuaria_ppm.ovino).toLocaleString("pt-BR")} cab.`,
    },
    {
      label: "IQM Resíduos Sólidos (IPECE 2026)",
      fn: (m: typeof selectedMunicipio) => `${m.iqm_residuos.toFixed(2)}`,
    },
    {
      label: "Normal Pluviométrica 1991–2020 (INMET)",
      fn: (m: typeof selectedMunicipio) =>
        m.clima_normal_mm !== null ? `${m.clima_normal_mm} mm (${m.clima_normal_estacao?.estacao})` : "Dados indisponíveis",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ArrowLeftRight size={22} className="text-primary" />
            Comparador Territorial — 10 Municípios-Piloto
          </h1>
          <p className="text-sm text-muted-foreground">
            Compare indicadores reais lado a lado e visualize prioridades de investimento na Matriz de Quadrantes
          </p>
        </div>
        <IndicadorExplicado
          titulo="Comparador Intermunicipal"
          oQueMede="Reúne em uma única visão os 10 municípios do Ceará com todas as variáveis oficiais auditadas (IBGE, MapBiomas, INMET, IFN-CE e IPECE)."
          oQueIndicaAqui="Permite comparar por que municípios como Canindé (mais mata nativa e maior IVS) e Sobral (menor IVS) mudam de posição entre as lentes de Prontidão e Inclusão Social."
          comoAfetaPlanejamento={[
            "Evita decisões baseadas em um único número agregado ao mostrar onde estão as carências reais (água, esgoto, lixo, renda).",
            "Permite escolher onde priorizar infraestrutura social antes de projetos energéticos e onde escalar cadeias produtivas sustentáveis.",
          ]}
          fonte="Bases consolidadas em data/processed/municipios_processed.json e data/MANIFEST.json"
          limitacoes="Os valores normalizados (0–1) são relativos apenas aos 10 municípios-piloto desta amostra."
        />
      </div>

      {/* Matriz de Quadrantes */}
      <MatrizQuadrantes />

      {/* Comparação Lado a Lado (2 ou 3 municípios) */}
      <div className="pits-card space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="pits-section-title">Comparação Direta (Lado a Lado)</h2>
            <p className="text-xs text-muted-foreground">
              Selecione até 3 municípios para contrastar potencial energético, carências sociais e estrutura agroecológica
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <Select value={munA} onValueChange={setMunA}>
              <SelectTrigger aria-label="Selecionar 1º município para comparação" className="h-9 text-xs">
                <SelectValue placeholder="Município 1" />
              </SelectTrigger>
              <SelectContent>
                {allMunicipios.map((mu) => (
                  <SelectItem key={mu.codigoIBGE} value={mu.codigoIBGE} className="text-xs">
                    {mu.municipio}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={munB} onValueChange={setMunB}>
              <SelectTrigger aria-label="Selecionar 2º município para comparação" className="h-9 text-xs">
                <SelectValue placeholder="Município 2" />
              </SelectTrigger>
              <SelectContent>
                {allMunicipios.map((mu) => (
                  <SelectItem key={mu.codigoIBGE} value={mu.codigoIBGE} className="text-xs">
                    {mu.municipio}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={munC} onValueChange={setMunC}>
              <SelectTrigger aria-label="Selecionar 3º município para comparação (opcional)" className="h-9 text-xs">
                <SelectValue placeholder="Município 3 (opcional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none" className="text-xs text-muted-foreground">
                  — Sem 3º município —
                </SelectItem>
                {allMunicipios.map((mu) => (
                  <SelectItem key={mu.codigoIBGE} value={mu.codigoIBGE} className="text-xs">
                    {mu.municipio}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="text-left py-2.5 px-3">Indicador Auditado</th>
                {selecionados.map((mu, slotIdx) => (
                  <th key={`${slotIdx}-${mu.codigoIBGE}`} className="text-right py-2.5 px-3 font-bold text-foreground">
                    <button
                      type="button"
                      onClick={() => setSelectedMunicipio(mu)}
                      className="hover:text-primary inline-flex items-center gap-1"
                      title="Definir como município ativo"
                    >
                      {mu.municipio}
                      {mu.codigoIBGE === selectedMunicipio.codigoIBGE && (
                        <CheckCircle2 size={12} className="text-primary" />
                      )}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {linhasComparacao.map((row) => (
                <tr key={row.label} className="border-b border-border/40 hover:bg-muted/30">
                  <td className="py-2 px-3 font-medium text-foreground">{row.label}</td>
                  {selecionados.map((mu, slotIdx) => (
                    <td key={`${slotIdx}-${mu.codigoIBGE}`} className="py-2 px-3 text-right font-mono tabular-nums text-foreground/90">
                      {row.fn(mu)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabela Geral Ordenável dos 10 Municípios */}
      <div className="pits-card space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="pits-section-title flex items-center gap-2">
              <ArrowUpDown size={16} className="text-primary" />
              Panorama Completo dos 10 Municípios-Piloto
            </h2>
            <p className="text-xs text-muted-foreground">
              Clique em qualquer linha para ativar o município em toda a plataforma
            </p>
          </div>
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortField)}>
            <SelectTrigger aria-label="Critério de ordenação da tabela de municípios" className="w-full sm:w-60 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="IPSE" className="text-xs">Ordenar por: IPSE Prontidão (PEL/IVS*)</SelectItem>
              <SelectItem value="IPSE_inclusao" className="text-xs">Ordenar por: IPSE Inclusão (PEL×IVS*)</SelectItem>
              <SelectItem value="PEL" className="text-xs">Ordenar por: PEL (Oferta de Biomassa)</SelectItem>
              <SelectItem value="IVS" className="text-xs">Ordenar por: Menor IVS</SelectItem>
              <SelectItem value="cobertura_nativa_pct" className="text-xs">Ordenar por: % Vegetação Nativa</SelectItem>
              <SelectItem value="lenha_pevs_m3_ano" className="text-xs">Ordenar por: Extração de Lenha (PEVS)</SelectItem>
              <SelectItem value="populacao" className="text-xs">Ordenar por: População (Censo 2022)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="text-left py-2 px-2">#</th>
                <th className="text-left py-2 px-2">Município</th>
                <th className="text-right py-2 px-2">Veg. Nativa</th>
                <th className="text-right py-2 px-2">PEL (MWh/ano)</th>
                <th className="text-right py-2 px-2">IVS</th>
                <th className="text-right py-2 px-2">Prontidão (0–1)</th>
                <th className="text-right py-2 px-2">Inclusão (0–1)</th>
                <th className="text-left py-2 px-2">Quadrante</th>
              </tr>
            </thead>
            <tbody>
              {tabelaOrdenada.map((mu, idx) => {
                const isSel = mu.codigoIBGE === selectedMunicipio.codigoIBGE;
                return (
                  <tr
                    key={mu.codigoIBGE}
                    onClick={() => setSelectedMunicipio(mu)}
                    className={`border-b border-border/40 cursor-pointer transition-colors ${
                      isSel ? "bg-primary/10 font-semibold" : "hover:bg-muted/40"
                    }`}
                  >
                    <td className="py-2 px-2 tabular-nums">{idx + 1}</td>
                    <td className="py-2 px-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedMunicipio(mu);
                        }}
                        className="text-left hover:text-primary rounded"
                      >
                        {mu.municipio}
                      </button>
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums">{mu.cobertura_nativa_pct}%</td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums">
                      {gjToMwh(mu.PEL).toLocaleString("pt-BR", { maximumFractionDigits: 0 })}
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums">{mu.IVS.toFixed(4)}</td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums text-primary">{mu.IPSE_norm.toFixed(3)}</td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums text-secondary">{mu.IPSE_inclusao_norm.toFixed(3)}</td>
                    <td className="py-2 px-2 text-[11px]">{mu.quadrante.titulo}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <FonteInfo
          instituicao="PITS / IBGE, MapBiomas Col. 11, INMET, SFB/IFN-CE, IPECE"
          ano={2026}
          dataConsulta="11/10/2026"
          tabela="Base consolidada e auditada no MANIFEST.json"
        />
      </div>

      {/* Inteligência Geoespacial: Clusters LISA + Corredores Bioenergéticos Cooperativos */}
      <CorredoresBioenergeticosCard />
    </div>
  );
}
