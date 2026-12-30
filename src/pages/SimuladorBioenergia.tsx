import { useState, useMemo } from "react";
import { usePits } from "@/context/PitsContext";
import { CONSTANTES_BIOENERGIA } from "@/lib/calcBioenergia";
import { TODOS_PARAMETROS_BIOENERGIA } from "@/data/bioenergiaParametrosData";
import BiogasPanel from "@/components/bioenergia/BiogasPanel";
import BiomassaSolidaPanel from "@/components/bioenergia/BiomassaSolidaPanel";
import IndicadorExplicado from "@/components/IndicadorExplicado";
import FonteInfo from "@/components/FonteInfo";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import {
  Flame,
  Trees,
  BookOpen,
  AlertTriangle,
  Building2,
  Home,
  ExternalLink,
  Search,
} from "lucide-react";

export default function SimuladorBioenergia() {
  const { selectedMunicipio: m } = usePits();
  const [escala, setEscala] = useState<"municipal" | "local">("municipal");
  const [filtroParam, setFiltroParam] = useState<string>("");

  const parametrosFiltrados = useMemo(() => {
    const q = filtroParam.trim().toLowerCase();
    if (!q) return TODOS_PARAMETROS_BIOENERGIA;
    return TODOS_PARAMETROS_BIOENERGIA.filter(
      (p) =>
        p.parametro.toLowerCase().includes(q) ||
        p.tecnologia.toLowerCase().includes(q) ||
        p.materia_prima.toLowerCase().includes(q) ||
        p.referencia.toLowerCase().includes(q)
    );
  }, [filtroParam]);

  return (
    <div className="space-y-6">
      {/* Cabeçalho da Página */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Flame className="text-primary shrink-0" size={24} />
            Simulador Bioenergético (Biogás &amp; Geração de Energia)
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {escala === "municipal" ? `Escala Municipal — ${m.municipio}` : "Escala Local — Propriedade / Cooperativa"} • Modelagem física isolada do IPSE (ΔIPSE = 0)
          </p>
        </div>

        <IndicadorExplicado
          titulo="Simulador Bioenergético (Biogás & Biomassa Sólida)"
          compact
          oQueMede="Estima o potencial teórico-tecnológico de geração de biogás (biodigestão anaeróbia de dejetos e co-digestão de palma), dimensionamento do biodigestor, demanda de água de diluição, usos finais alternativos (eletricidade, CHP, térmico/GLP/lenha, biometano) e conversão de biomassa lenhosa seca (PMFS + SAFs)."
          oQueIndicaAqui={`Em ${m.municipio}, os dados oficiais do IBGE PPM (${m.pecuaria_ppm.ano}) e do MapBiomas Col. 11 permitem dimensionar o potencial físico em faixas Conservador / Típico / Otimista, comparando escalas municipais ou locais sem alterar o IPSE oficial.`}
          comoAfetaPlanejamento={[
            "Permite avaliar se a demanda hídrica de diluição da biodigestão é compatível com o balanço pluvial local antes de propor centrais de biogás.",
            "Compara rotas mutuamente exclusivas de uso final (eletricidade, cogeração, cocção rural poupando lenha PEVS ou biometano para H₂).",
          ]}
          formula="V_CH4 = Σ(N_s · VS_s · 365 · B0_s) · f_coleta · η_bio | V_útil = Q_afluente · TRH | E_el = E_quim · η_e"
          fonte="IPCC (2019); ASABE D384.2; ISO 6976; CIBiogás / IEA Bioenergy; EPE BEN; MCTI SIRENE (2025)"
          limitacoes="Versão focada estritamente no balanço físico, energético, hídrico e ambiental (não estima custos de investimento/operação nem logística de coleta)."
        />
      </div>

      {/* Aviso Metodológico Obrigatório */}
      <div className="p-3 rounded-lg pits-alert-warning text-xs flex items-center gap-2.5 font-medium">
        <AlertTriangle size={17} className="shrink-0" aria-hidden="true" />
        <span>
          <strong>Aviso Metodológico Obrigatório:</strong> {CONSTANTES_BIOENERGIA.AVISO_METODOLOGICO}
        </span>
      </div>

      {/* Seletor de Escala (Municipal vs Local) */}
      <div className="pits-card p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs text-muted-foreground">
          <strong className="text-foreground">Modo de Análise:</strong> alterne entre o inventário oficial de{" "}
          <strong>{m.municipio}</strong> ou parâmetros editáveis de uma propriedade/cooperativa.
        </div>
        <div className="flex flex-col sm:flex-row rounded-lg border border-border bg-muted/40 p-1 gap-1 w-full sm:w-auto">
          <button
            type="button"
            aria-pressed={escala === "municipal"}
            onClick={() => setEscala("municipal")}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              escala === "municipal"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Building2 size={14} aria-hidden="true" />
            <span>Escala Municipal — {m.municipio}</span>
          </button>
          <button
            type="button"
            aria-pressed={escala === "local"}
            onClick={() => setEscala("local")}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              escala === "local"
                ? "bg-secondary text-secondary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Home size={14} aria-hidden="true" />
            <span>Escala Local — Propriedade / Cooperativa</span>
          </button>
        </div>
      </div>

      {/* Abas Principais */}
      <Tabs defaultValue="biogas" className="space-y-4">
        <TabsList className="grid w-full grid-cols-1 md:grid-cols-3 h-auto gap-1">
          <TabsTrigger value="biogas" className="flex items-center justify-center gap-2 py-2 px-3 text-xs sm:text-sm whitespace-normal text-center leading-tight">
            <Flame size={15} className="shrink-0" aria-hidden="true" />
            <span>Biogás &amp; Biodigestão</span>
          </TabsTrigger>
          <TabsTrigger value="biomassa" className="flex items-center justify-center gap-2 py-2 px-3 text-xs sm:text-sm whitespace-normal text-center leading-tight">
            <Trees size={15} className="shrink-0" aria-hidden="true" />
            <span>Biomassa Sólida (Elétrica &amp; Térmica)</span>
          </TabsTrigger>
          <TabsTrigger value="parametros" className="flex items-center justify-center gap-2 py-2 px-3 text-xs sm:text-sm whitespace-normal text-center leading-tight">
            <BookOpen size={15} className="shrink-0" aria-hidden="true" />
            <span>Catálogo Auditado &amp; Proveniência</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="biogas">
          <BiogasPanel escala={escala} />
        </TabsContent>

        <TabsContent value="biomassa">
          <BiomassaSolidaPanel escala={escala} />
        </TabsContent>

        <TabsContent value="parametros">
          <div className="pits-card space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="pits-section-title text-base">
                  Parâmetros Físico-Químicos e de Conversão Auditados ({TODOS_PARAMETROS_BIOENERGIA.length} registros)
                </h2>
                <p className="text-xs text-muted-foreground">
                  Extraídos de data/literature/bioenergia_parametros.csv com referências institucionais e DOIs verificados.
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search size={14} className="absolute left-2.5 top-2.5 text-muted-foreground" />
                <Input
                  type="text"
                  aria-label="Filtrar parâmetro ou fonte no catálogo auditado"
                  placeholder="Filtrar parâmetro ou fonte..."
                  value={filtroParam}
                  onChange={(e) => setFiltroParam(e.target.value)}
                  className="pl-8 h-8 text-xs"
                />
              </div>
            </div>

            <div className="overflow-x-auto max-h-[460px] overflow-y-auto border border-border/60 rounded-lg">
              <table className="w-full text-xs">
                <thead className="bg-muted/60 sticky top-0">
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="py-2 px-3 font-semibold">Parâmetro</th>
                    <th className="py-2 px-3 font-semibold">Tecnologia / Substrato</th>
                    <th className="py-2 px-3 font-semibold">Mín / Típico / Máx</th>
                    <th className="py-2 px-3 font-semibold">Unidade</th>
                    <th className="py-2 px-3 font-semibold">Referência</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {parametrosFiltrados.map((item, idx) => (
                    <tr key={`${item.parametro}-${idx}`} className="hover:bg-muted/20">
                      <td className="py-2 px-3 font-mono text-[11px]">{item.parametro}</td>
                      <td className="py-2 px-3">
                        <div className="font-medium">{item.tecnologia}</div>
                        <div className="text-[11px] text-muted-foreground">{item.materia_prima}</div>
                      </td>
                      <td className="py-2 px-3 font-mono whitespace-nowrap">
                        {item.minimo ?? "—"} / <strong>{item.tipico ?? "—"}</strong> / {item.maximo ?? "—"}
                      </td>
                      <td className="py-2 px-3 text-muted-foreground">{item.unidade}</td>
                      <td className="py-2 px-3">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span>{item.referencia}</span>
                          <a
                            href={item.doi_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-0.5 text-primary hover:underline"
                          >
                            Link <ExternalLink size={11} />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <FonteInfo
              instituicao="IPCC (2019) / ASABE D384.2 / CIBiogás / IEA Bioenergy / EPE BEN / MCTI SIRENE"
              ano="2025–2026"
              dataConsulta="14/12/2026"
              tabela="bioenergia_parametros.csv + IBGE PPM & MapBiomas Col. 11"
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
