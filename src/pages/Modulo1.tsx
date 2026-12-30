import { usePits } from "@/context/PitsContext";
import MapBiomasChart from "@/components/MapBiomasChart";
import AlertasDesmatamento from "@/components/AlertasDesmatamento";
import IndicadorExplicado from "@/components/IndicadorExplicado";
import { Leaf, TreePine, Droplets, Mountain, ExternalLink } from "lucide-react";
import { PitsBarChart } from "@/components/charts/PitsCharts";
import FonteInfo from "@/components/FonteInfo";
import Detalhes from "@/components/Detalhes";
import { especiesNativasCaatinga } from "@/data/municipiosData";

/** Referência legal da Reserva Legal no Bioma Caatinga por imóvel (Lei 12.651/2012, Art. 12, II) */
const RESERVA_LEGAL_CAATINGA_PCT = 20;

const biomassaComparacao = [
  { faixa: "0–20%", biomassa: 8.5, min: 0, max: 20 },
  { faixa: "20–40%", biomassa: 16.2, min: 20, max: 40 },
  { faixa: "40–60%", biomassa: 24.8, min: 40, max: 60 },
  { faixa: "60–80%", biomassa: 29.5, min: 60, max: 80 },
  { faixa: ">80%", biomassa: 34.5, min: 80, max: 100 },
];

export default function Modulo1() {
  const { selectedMunicipio: m } = usePits();
  const coberturaReal = m.cobertura_nativa_pct;
  const metaCumprida = coberturaReal >= RESERVA_LEGAL_CAATINGA_PCT;

  const faixaAtual =
    biomassaComparacao.find((b) => coberturaReal >= b.min && coberturaReal <= b.max) ??
    biomassaComparacao[biomassaComparacao.length - 1];

  const precipValorDisplay = m.clima_2024_valida && m.precipitacao_anual_mm !== null
    ? `${m.precipitacao_anual_mm} mm (2024)`
    : m.clima_normal_mm !== null
    ? `${m.clima_normal_mm} mm/ano (Normal)`
    : "Dados indisponíveis";

  const precipSub = m.clima_2024_valida && m.estacao_inmet
    ? `2024 válido (${m.clima_2024_completude_pct}%) • Est. ${m.estacao_inmet.codigo} (${m.estacao_inmet.distanciaKm} km)`
    : m.clima_normal_estacao
    ? `Normal 1991–2020 (${m.clima_normal_estacao.estacao}) • 2024 incompleto (${m.clima_2024_completude_pct}%)`
    : "Sem série completa em 2024";

  const usosAgro = m.utilizacao_terras_ha;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Módulo I — Biofísico-Ecológico</h1>
        <p className="text-sm text-muted-foreground">
          Planejamento de paisagens multifuncionais, integridade ecológica e conservação da Caatinga em {m.municipio}
        </p>
      </div>

      {/* Indicadores Biofísicos Auditados */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Índice de Biomassa (IB)",
            value: m.IB.toFixed(2),
            sub: "Vegetação nativa proporcional",
            icon: TreePine,
            variavel: "cobertura_vegetal_nativa_2025",
            explicacao: {
              sigla: "IB",
              titulo: "Índice de Biomassa / Cobertura Nativa",
              oQueMede: "Proporção da área municipal ocupada por formações florestais, savânicas e campestres da Caatinga.",
              oQueIndicaAqui: `${m.municipio} tem ${(m.IB * 100).toFixed(0)}% do território com vegetação nativa (${m.area_nativa_ha.toLocaleString("pt-BR")} ha).`,
              comoAfetaPlanejamento: [
                "Orienta zoneamento entre áreas para conservação integral, PMFS e restauração ecológica.",
              ],
              fonte: "MapBiomas Brasil Coleção 11 (2025)",
            },
          },
          {
            label: "Densidade de Biomassa",
            value: `${m.estoque_biomassa_t_ha} t/ha`,
            sub: `Estoque total: ${(m.estoque_biomassa_total_t / 1e6).toFixed(2)}M t`,
            icon: Leaf,
            variavel: "biomassa_densidade_t_ha",
            explicacao: {
              titulo: "Densidade Territorial de Biomassa Aérea",
              oQueMede: "Biomassa aérea média ponderada sobre todo o território municipal (adotando 34,5 t/ha nos remanescentes nativos segundo o IFN-CE).",
              oQueIndicaAqui: `Em ${m.municipio}, a média distribuída pelo município é ${m.estoque_biomassa_t_ha} t/ha, totalizando ${m.estoque_biomassa_total_t.toLocaleString("pt-BR")} toneladas de biomassa aérea nativa.`,
              comoAfetaPlanejamento: [
                "Indica o estoque físico existente — NÃO é a taxa anual que pode ser colhida (o corte sustentável anual sob PMFS gira em torno de 2,1 t/ha/ano).",
              ],
              fonte: "SFB / Inventário Florestal Nacional do Ceará (IFN-CE) & Sampaio & Silva (2005)",
              limitacoes: "Valor médio regional aplicado de forma homogênea às fitofisionomias do município; projetos locais exigem inventário florestal em campo.",
            },
          },
          {
            label: "Vegetação Nativa",
            value: `${coberturaReal}%`,
            sub: `${m.area_nativa_ha.toLocaleString("pt-BR")} ha (Col. 11)`,
            icon: Mountain,
            variavel: "cobertura_vegetal_nativa_2025",
            explicacao: {
              titulo: "Cobertura de Vegetação Nativa",
              oQueMede: "Soma das classes nativas da Caatinga no município (Florestal + Savânica + Campestre).",
              oQueIndicaAqui: `${m.municipio} mantém ${coberturaReal}% (${m.area_nativa_ha.toLocaleString("pt-BR")} ha) de vegetação nativa em 2025.`,
              comoAfetaPlanejamento: [
                "Serve de base para o cálculo do PEL e permite acompanhar se o município está perdendo ou recuperando Caatinga ao longo de 1985–2025.",
              ],
              fonte: "MapBiomas Brasil Coleção 11 (2025)",
            },
          },
          {
            label: "Regime Pluviométrico (INMET)",
            value: precipValorDisplay,
            sub: precipSub,
            icon: Droplets,
            variavel: m.clima_2024_valida ? "precipitacao_anual_2024" : "normal_pluviometrica_1991_2020",
            explicacao: {
              titulo: "Precipitação e Critério WMO de Completude",
              oQueMede: "Chuva anual acumulada (quando a estação automática tem ≥ 80% das 8.784 horas medidas) ou Normal Climatológica 1991–2020 de referência.",
              oQueIndicaAqui: m.clima_2024_valida
                ? `Em 2024 choveu ${m.precipitacao_anual_mm} mm (${m.clima_2024_completude_pct}% de registros válidos), frente à normal de ${m.clima_normal_mm} mm.`
                : `A estação mais próxima teve apenas ${m.clima_2024_completude_pct}% de horas medidas em 2024 (abaixo de 80%). Por rigor científico, exibimos a Normal Climatológica 1991–2020 (${m.clima_normal_mm} mm/ano).`,
              comoAfetaPlanejamento: [
                "Define a janela de plantio de SAFs e o risco hídrico (δ_seca) no modelo socioenergético.",
              ],
              fonte: "INMET — Normais Climatológicas 1991–2020 (N208) & BDMEP 2024",
            },
          },
        ].map((ind) => (
          <div key={ind.label} className="pits-card flex flex-col justify-between text-center">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <ind.icon size={20} className="text-secondary" />
                <IndicadorExplicado {...ind.explicacao} compact />
              </div>
              <p className="pits-label text-[11px]">{ind.label}</p>
              <p className="pits-metric text-xl sm:text-2xl">{ind.value}</p>
              <p className="text-[11px] text-muted-foreground">{ind.sub}</p>
            </div>
            <FonteInfo variavel={ind.variavel} codigoIBGE={m.codigoIBGE} />
          </div>
        ))}
      </div>

      {/* Referência Legal da Reserva Legal + Uso da Terra Censo Agro */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="pits-card space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="pits-section-title">
              Referência Legal: Reserva Legal por Imóvel (≥ {RESERVA_LEGAL_CAATINGA_PCT}%)
            </h2>
            <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${metaCumprida ? "bg-success/15 text-success border-success/30" : "bg-destructive/15 text-destructive border-destructive/30"}`}>
              {metaCumprida ? "Cobertura municipal acima de 20%" : "Abaixo de 20%"}
            </span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            O Art. 12, II da Lei Federal nº 12.651/2012 (Código Florestal) exige <strong>20% de Reserva Legal por imóvel rural</strong> na Caatinga. O município possui {coberturaReal}% de remanescentes nativos totais, mas o cumprimento real depende da distribuição em cada imóvel no CAR.
          </p>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div
                role="progressbar"
                aria-label="Percentual municipal de vegetação nativa"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.min(100, Math.round(coberturaReal))}
                className="w-full h-3 bg-muted rounded-full overflow-hidden border border-border/50"
              >
                <div
                  className="h-full rounded-full bg-secondary transition-all duration-700 motion-reduce:transition-none"
                  style={{ width: `${Math.min(100, coberturaReal)}%` }}
                />
              </div>
            </div>
            <span className="text-sm font-mono tabular-nums font-extrabold text-secondary">{coberturaReal}%</span>
          </div>
          <FonteInfo
            instituicao="Lei Federal nº 12.651/2012 / MapBiomas"
            ano={2025}
            dataConsulta="11/10/2026"
            tabela="Código Florestal (Art. 12, II) e Coleção 11"
            url="https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/lei/l12651.htm"
          />
        </div>

        {/* Uso da Terra nos Estabelecimentos (Censo Agro 2017 — dado real antes oculto) */}
        <div className="pits-card space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="pits-section-title">Uso da Terra nos Estabelecimentos Rurais (Censo Agro 2017)</h2>
            <IndicadorExplicado
              titulo="Uso da Terra Agropecuária (IBGE)"
              compact
              oQueMede="Distribuição das áreas declaradas dentro dos estabelecimentos agropecuários do município (em hectares)."
              oQueIndicaAqui={`Em ${m.municipio}, há ${usosAgro.matas_naturais.toLocaleString("pt-BR")} ha de matas naturais em propriedades rurais e ${usosAgro.pastagens_naturais.toLocaleString("pt-BR")} ha de pastagens naturais.`}
              comoAfetaPlanejamento={[
                "Ajuda a identificar onde há maior espaço para restauração produtiva (pastagens degradadas) sem converter matas naturais.",
              ]}
              fonte="IBGE Censo Agropecuário 2017 (Tabela 6881 — Utilização das terras)"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {[
              { label: "Matas Naturais", val: usosAgro.matas_naturais },
              { label: "Pastagem Natural", val: usosAgro.pastagens_naturais },
              { label: "Pastagem Plantada", val: usosAgro.pastagens_plantadas },
              { label: "Lavouras", val: usosAgro.lavouras },
            ].map((u) => (
              <div key={u.label} className="pits-block p-2.5 text-center">
                <p className="text-[10px] text-muted-foreground">{u.label}</p>
                <p className="font-bold font-mono text-sm text-foreground mt-0.5">
                  {u.val.toLocaleString("pt-BR")} ha
                </p>
              </div>
            ))}
          </div>
          <FonteInfo
            instituicao="IBGE Censo Agropecuário 2017"
            ano={2017}
            dataConsulta="11/10/2026"
            tabela="Tabela 6881 — Utilização das terras (ha)"
            selo="IBGE"
          />
        </div>
      </div>

      {/* MapBiomas Coleção 11 */}
      <MapBiomasChart />

      {/* Alertas de Desmatamento — MapBiomas Alerta */}
      <AlertasDesmatamento />

      {/* Gráfico Alometria de Biomassa */}
      <div className="pits-card space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="pits-section-title">Referência Alométrica: Estoque de Biomassa Aérea por Faixa</h2>
            <p className="text-xs text-muted-foreground">
              Curva empírica regional para a Caatinga (Sampaio & Silva, 2005 / IFN-CE). {m.municipio} ({coberturaReal}% nativo) enquadra-se na faixa <strong>{faixaAtual.faixa}</strong> (~{faixaAtual.biomassa} t/ha).
            </p>
          </div>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-secondary/15 text-secondary border border-secondary/25 font-mono font-semibold">
            Faixa de {m.municipio}: {faixaAtual.faixa}
          </span>
        </div>
        <PitsBarChart
          data={biomassaComparacao}
          xKey="faixa"
          yUnit=" t/ha"
          height={240}
          bars={[{ key: "biomassa", name: "Biomassa Média de Referência (t/ha)", color: "hsl(var(--secondary))" }]}
        />
        <FonteInfo
          instituicao="Acta Botanica Brasilica / Serviço Florestal Brasileiro"
          ano={2025}
          dataConsulta="11/10/2026"
          tabela="Sampaio & Silva (2005, DOI: 10.1590/S0102-33062005000400028) / IFN-CE"
          url="https://doi.org/10.1590/S0102-33062005000400028"
          selo="SFB"
        />
      </div>

      {/* Estrutura Oficial do PNDBio (Decreto Federal nº 12.044/2024) */}
      <div className="pits-card border-l-4 border-l-secondary space-y-3">
        <div className="flex items-center gap-2">
          <Leaf size={18} className="text-secondary" />
          <h2 className="pits-section-title">Estratégia Nacional de Bioeconomia (PNDBio) — Conservação e Biomassa</h2>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          O <strong>PNDBio</strong> (Decreto Federal nº 12.044/2024) organiza a política federal de bioeconomia em <strong>3 eixos estruturantes e 8 missões estratégicas</strong>.
        </p>
        <Detalhes titulo="Ver eixos, missões e links">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              {
                eixo: "Eixo 1 — Sociobioeconomia e Ativos Ambientais",
                missao: "Missão 2 — Territórios e Conservação",
                desc: "Conservação da integridade ecológica dos biomas, restauração florestal da Caatinga e fortalecimento das cadeias da sociobiodiversidade.",
              },
              {
                eixo: "Eixo 3 — Produção Sustentável de Biomassa",
                missao: "Missão 6 — Produção de Biomassa Sustentável",
                desc: "Planos de manejo florestal sustentável (PMFS), certificação de origem lenhosa e transição energética justa em paisagens semiáridas.",
              },
            ].map((item) => (
              <div key={item.missao} className="pits-block p-3 space-y-1">
                <span className="text-[10px] uppercase font-bold text-secondary">{item.eixo}</span>
                <h4 className="text-xs font-semibold text-foreground">{item.missao}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href="https://www.gov.br/mma/pt-br/assuntos/bioeconomia"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-secondary hover:underline font-medium"
            >
              <ExternalLink size={12} /> Portal da Estratégia Nacional de Bioeconomia (gov.br/mma)
            </a>
            <a
              href="https://brasil.mapbiomas.org/downloads/estatisticas/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-secondary hover:underline font-medium"
            >
              <ExternalLink size={12} /> Estatísticas Municipais MapBiomas Brasil
            </a>
          </div>
        </Detalhes>
        <FonteInfo
          instituicao="Ministério do Meio Ambiente e Mudança do Clima (MMA)"
          ano={2026}
          dataConsulta="11/10/2026"
          tabela="Decreto Federal nº 12.044/2024 (PNDBio)"
          url="https://www.gov.br/mma/pt-br/assuntos/bioeconomia"
        />
      </div>

      {/* Espécies Nativas da Caatinga */}
      <div className="pits-card space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="pits-section-title">Espécies Nativas da Caatinga para Manejo Florestal Sustentável e Restauração</h2>
            <p className="text-xs text-muted-foreground">
              Nomenclatura taxonômica botânica aceita conforme Flora e Funga do Brasil (JBRJ)
            </p>
          </div>
          <span className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground font-mono self-start sm:self-auto shrink-0">
            Flora do Brasil / JBRJ
          </span>
        </div>
        <Detalhes titulo={`Ver tabela de espécies (${especiesNativasCaatinga.length})`}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-foreground/80">
                  <th className="text-left py-2 px-3">Espécie</th>
                  <th className="text-left py-2 px-3">Nome Científico Aceito</th>
                  <th className="text-left py-2 px-3">Família Botânica</th>
                  <th className="text-left py-2 px-3">Origem Ecológica</th>
                  <th className="text-left py-2 px-3">Potencial e Uso Regional</th>
                </tr>
              </thead>
              <tbody>
                {especiesNativasCaatinga.map((e) => (
                  <tr key={e.especie} className="border-b border-border/50 hover:bg-muted/50 transition-colors">
                    <td className="py-2.5 px-3 font-medium">{e.especie}</td>
                    <td className="py-2.5 px-3 italic text-xs text-foreground font-medium">{e.nomeCientifico}</td>
                    <td className="py-2.5 px-3 text-xs">{e.familia}</td>
                    <td className="py-2.5 px-3 text-xs">
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-success/15 text-success">
                        {e.origem}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-xs text-muted-foreground">{e.uso}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Detalhes>
        <FonteInfo
          instituicao="Jardim Botânico do Rio de Janeiro (Flora e Funga do Brasil)"
          ano={2026}
          dataConsulta="11/10/2026"
          tabela="Base Taxonômica Oficial (floradobrasil.jbrj.gov.br)"
          url="https://floradobrasil.jbrj.gov.br/"
        />
      </div>
    </div>
  );
}
