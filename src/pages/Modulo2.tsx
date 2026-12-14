import { usePits } from "@/context/PitsContext";
import { Recycle, Zap, Flame, TreePine, ExternalLink, BookOpen, AlertTriangle } from "lucide-react";
import { PitsBarChart } from "@/components/charts/PitsCharts";
import FonteInfo from "@/components/FonteInfo";
import Detalhes from "@/components/Detalhes";
import H2SimuladorCard from "@/components/H2SimuladorCard";
import IndicadorExplicado from "@/components/IndicadorExplicado";

// Experimento de campo em Taperoá/PB (Martins et al., 2013, DOI: 10.1590/S1415-43662013000600002)
const produtividadeData = [
  { sistema: "Tradicional (milho/feijão)", produtividade: 8.2 },
  { sistema: "SAF (lenha + cultivos)", produtividade: 29.5 },
];

const fluxos = [
  { de: "Resíduos agrícolas e palhadas", para: "Compostagem e ciclagem de matéria orgânica no solo", icon: Recycle, color: "text-secondary" },
  { de: "Dejetos da pecuária", para: "Biodigestores rurais → Biogás para cocção limpa + Biofertilizante", icon: Zap, color: "text-hydro" },
  { de: "Caatinga sob Plano de Manejo (PMFS)", para: "Corte seletivo autorizado com DOF/SINAFLOR → Lenha sustentável", icon: Flame, color: "text-primary" },
  { de: "Poda de forrageiras arbóreas nativas", para: "Ensilagem e suporte forrageiro para rebanhos na estiagem", icon: TreePine, color: "text-secondary" },
];

const sistemasManejo = [
  {
    nome: "Sistemas Agroflorestais da Caatinga (SAFs)",
    desc: "Consórcio de culturas agrícolas anuais com espécies arbóreas nativas (Sabiá - Mimosa caesalpiniifolia).",
    ressalvaBotanica: "Atenção: Gliricídia (Gliricidia sepium) e Leucena (Leucaena leucocephala) são espécies exóticas; a leucena possui forte comportamento invasor na Caatinga e exige controle rigoroso.",
    beneficio: "+260% de biomassa total acumulada (lenha + resíduos) comprovada em ensaios no Semiárido",
    referencia: "Martins et al. (2013, RBEAA/SciELO)",
  },
  {
    nome: "Integração Lavoura–Pecuária–Floresta (ILPF)",
    desc: "Combinação de faixas florestais nativas, forrageiras adaptadas e pastoreio rotacionado.",
    ressalvaBotanica: "Atenção: O capim-buffel (Cenchrus ciliaris) é gramínea exótica com comportamento invasor severo, demandando manejo para não suprimir a regeneração da Caatinga.",
    beneficio: "Conforto térmico animal e resiliência forrageira durante a seca",
    referencia: "EMBRAPA Semiárido (2020)",
  },
  {
    nome: "Manejo Florestal Sustentável da Caatinga (PMFS)",
    desc: "Exploração racional em talhões rotativos com ciclo de corte de 15 a 20 anos e proteção das matrizes.",
    ressalvaBotanica: "Espécies prioritárias exclusivamente nativas: Angico, Jurema-preta, Catingueira e Sabiá.",
    beneficio: "Regeneração garantida dos estoques lenhosos com rastreabilidade legal",
    referencia: "Associação Plantas do Nordeste (APNE) / SFB",
  },
  {
    nome: "Tecnologias Sociais de Cocção Limpa e Biodigestores",
    desc: "Substituição gradual de fogões rurais rudimentares de alto consumo por biodigestores e fogões ecoeficientes.",
    ressalvaBotanica: "Alívio direto da pressão extrativa predatória sobre os remanescentes de mata seca.",
    beneficio: "Redução expressiva na queima domiciliar de lenha sem manejo e eliminação da fumaça interna",
    referencia: "Rede Biomassa / UFC",
  },
];

export default function Modulo2() {
  const { selectedMunicipio: m } = usePits();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Módulo II — Integração Produtiva</h1>
        <p className="text-sm text-muted-foreground">
          Transição do extrativismo predatório para sistemas agroflorestais sustentáveis e biomassa circular em {m.municipio}
        </p>
      </div>

      {/* Indicadores Auditados de Integração Produtiva */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Sistemas Agroflorestais (SAFs)",
            value: `${m.safs_pct}%`,
            sub: `${m.area_saf_ha.toLocaleString("pt-BR")} ha em SAFs (${m.total_estabelecimentos.toLocaleString("pt-BR")} estab.)`,
            variavel: "safs_censoagro2017",
            explicacao: {
              titulo: "Adoção de Sistemas Agroflorestais (SAFs)",
              oQueMede: "Percentual e área dos estabelecimentos agropecuários que declaram cultivo em sistemas agroflorestais no Censo Agropecuário 2017.",
              oQueIndicaAqui: `Em ${m.municipio}, ${m.safs_pct}% dos estabelecimentos adotam SAFs (${m.area_saf_ha.toLocaleString("pt-BR")} ha).`,
              comoAfetaPlanejamento: [
                "Indica potencial imediato para expandir consórcios nativos com assistência técnica (ATER) e crédito rural.",
              ],
              fonte: "IBGE Censo Agropecuário 2017 (Tabela 6881)",
            },
          },
          {
            label: "Orientação Técnica Rural (ATER)",
            value: `${m.orientacao_tecnica_pct}%`,
            sub: `Adubação orgânica: ${m.adubacao_organica_pct}% • Solar: ${m.energia_solar_estab_pct}%`,
            variavel: "safs_censoagro2017",
            explicacao: {
              titulo: "Assistência Técnica e Práticas Conservacionistas",
              oQueMede: "Proporção de estabelecimentos rurais com acesso à orientação técnica (ATER), adubação orgânica e geração solar no Censo Agro 2017.",
              oQueIndicaAqui: `Apenas ${m.orientacao_tecnica_pct}% dos estabelecimentos de ${m.municipio} contam com orientação técnica rural.`,
              comoAfetaPlanejamento: [
                "Sem ATER, a transição de corte raso para PMFS e SAFs tende a estagnar. Deve ser priorizada nos programas municipais.",
              ],
              fonte: "IBGE Censo Agropecuário 2017 (Práticas Sustentáveis)",
            },
          },
          {
            label: "Extração Vegetal de Lenha",
            value: `${(m.lenha_pevs_m3_ano / 1000).toFixed(1)}k m³/ano`,
            sub: `Manejo florestal declarado: ${m.manejo_florestal_estab} estab. (Censo Agro)`,
            variavel: "lenha_extrativismo_vegetal",
            explicacao: {
              titulo: "Extração de Lenha (IBGE PEVS)",
              oQueMede: "Volume anual oficial de lenha nativa extraída no município segundo o IBGE PEVS.",
              oQueIndicaAqui: `${m.municipio} extrai ${m.lenha_pevs_m3_ano.toLocaleString("pt-BR")} m³/ano, mas apenas ${m.manejo_florestal_estab} estabelecimentos declararam manejo florestal no Censo Agro 2017.`,
              comoAfetaPlanejamento: [
                "Sinaliza urgência de substituir extração informal por PMFS licenciado e fogões ecoeficientes/biogás.",
              ],
              fonte: "IBGE PEVS 2025 (Tabela 289) & Censo Agro 2017",
            },
          },
          {
            label: "Conversão Térmica (Premissa PEL)",
            value: `${m.eficiencia_conversao_energetica_pct}%`,
            sub: "Premissa da literatura termoquímica (η = 0,25)",
            customFonte: "Literatura de Conversão Termoquímica / Artigo Modelo (Seção 4)",
            ano: 2026,
            explicacao: {
              titulo: "Eficiência de Conversão Termodinâmica (η)",
              oQueMede: "Fração da energia química primária da lenha convertida em energia útil em sistemas térmicos/elétricos simplificados.",
              oQueIndicaAqui: `Valor paramétrico configurado no modelo atual: ${m.eficiencia_conversao_energetica_pct}% (faixa da literatura de 20% a 30%).`,
              comoAfetaPlanejamento: [
                "Substituir fogões de barro (η ≈ 10–15%) por fogões ecoeficientes ou gaseificadores eleva η e reduz diretamente a demanda de lenha.",
              ],
              fonte: "Artigo Modelo (Seção 4) / IEA Bioenergy",
            },
          },
        ].map((ind) => (
          <div key={ind.label} className="pits-card flex flex-col justify-between text-center">
            <div className="space-y-1.5">
              <div className="flex justify-end">
                <IndicadorExplicado {...ind.explicacao} compact />
              </div>
              <p className="pits-label text-[11px]">{ind.label}</p>
              <p className="pits-metric text-xl sm:text-2xl">{ind.value}</p>
              <p className="text-[11px] text-muted-foreground">{ind.sub}</p>
            </div>
            {ind.variavel ? (
              <FonteInfo variavel={ind.variavel} codigoIBGE={m.codigoIBGE} />
            ) : (
              <FonteInfo instituicao={ind.customFonte!} ano={ind.ano!} dataConsulta="11/10/2026" />
            )}
          </div>
        ))}
      </div>

      {/* Rebanhos Reais (IBGE PPM) para Contexto de Biofertilizante e Biogás */}
      <div className="pits-card space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="pits-section-title">Efetivo Pecuário Municipal — Base para Biogás e Biofertilizante (IBGE PPM)</h2>
            <p className="text-xs text-muted-foreground">
              Dados oficiais de rebanhos de {m.municipio} ({m.pecuaria_ppm.ano}) usados como entrada física na Rota B de Biogás/H₂
            </p>
          </div>
          <IndicadorExplicado
            titulo="Rebanhos Municipais (IBGE PPM)"
            compact
            oQueMede="Número de cabeças de bovinos, caprinos, ovinos, suínos e galináceos levantados pela Pesquisa da Pecuária Municipal."
            oQueIndicaAqui={`Em ${m.municipio} há ${m.pecuaria_ppm.bovino.toLocaleString("pt-BR")} bovinos, ${m.pecuaria_ppm.ovino.toLocaleString("pt-BR")} ovinos, ${m.pecuaria_ppm.caprino.toLocaleString("pt-BR")} caprinos e ${m.pecuaria_ppm.suino.toLocaleString("pt-BR")} suínos.`}
            comoAfetaPlanejamento={[
              "Orienta onde faz sentido apoiar biodigestores rurais familiares (especialmente para caprinocultura/bovinocultura em confinamento noturno).",
            ]}
            fonte={`IBGE Pesquisa da Pecuária Municipal (${m.pecuaria_ppm.ano}, Tabela 3939)`}
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
          {[
            { label: "Bovinos", val: m.pecuaria_ppm.bovino },
            { label: "Ovinos", val: m.pecuaria_ppm.ovino },
            { label: "Caprinos", val: m.pecuaria_ppm.caprino },
            { label: "Suínos", val: m.pecuaria_ppm.suino },
            { label: "Galináceos", val: m.pecuaria_ppm.galinaceos },
          ].map((item) => (
            <div key={item.label} className="pits-block p-2.5 text-center">
              <p className="text-[10px] text-muted-foreground">{item.label}</p>
              <p className="font-bold font-mono text-sm text-foreground">{item.val.toLocaleString("pt-BR")}</p>
            </div>
          ))}
        </div>
        <FonteInfo variavel="rebanhos_ppm" codigoIBGE={m.codigoIBGE} selo="IBGE" />
      </div>

      {/* Fluxos Circulares Qualitativos da Biomassa */}
      <div className="pits-card space-y-3">
        <h2 className="pits-section-title">Fluxos Circulares de Biomassa no Território Semiárido</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {fluxos.map((f, i) => (
            <div key={i} className="pits-block flex items-center gap-3 p-3 hover:border-primary/40 transition-colors">
              <f.icon size={22} className={`${f.color} shrink-0`} />
              <div>
                <p className="text-sm font-semibold text-foreground">{f.de}</p>
                <p className="text-xs text-muted-foreground">→ {f.para}</p>
              </div>
            </div>
          ))}
        </div>
        <FonteInfo
          instituicao="Framework HAMILTON / Conceitual"
          ano={2026}
          dataConsulta="11/10/2026"
          tabela="Fluxos qualitativos de biomassa e agroecologia no Semiárido"
        />
      </div>

      {/* Produtividade com Citação Científica Conferida e Ressalvas */}
      <div className="pits-card space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="pits-section-title">Produtividade de Biomassa: SAFs vs Tradicional (Ensaio em Taperoá/PB)</h2>
            <p className="text-xs text-muted-foreground">
              Estudo experimental auditado no Semiárido (Cariri Paraibano) — Martins et al. (2013)
            </p>
          </div>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-secondary/15 text-secondary border border-secondary/25 font-semibold">
            +260% de biomassa total
          </span>
        </div>

        <PitsBarChart
          data={produtividadeData}
          xKey="sistema"
          height={200}
          layout="vertical"
          yLabelWidth={140}
          bars={[{ key: "produtividade", name: "Biomassa Total Acumulada (t/ha)", color: "hsl(var(--secondary))" }]}
        />

        <Detalhes titulo="Ver citação oficial e ressalvas metodológicas">
          <div className="pits-block p-3.5 text-xs text-muted-foreground space-y-2">
            <div className="flex items-center gap-2 font-semibold text-foreground">
              <BookOpen size={16} className="text-primary shrink-0" />
              <span>Referência Confirmada e Ressalvas Metodológicas Obrigatórias</span>
            </div>
            <p className="leading-relaxed">
              <strong>Citação Oficial:</strong> Martins, J.C.R., Menezes, R.S.C., Sampaio, E.V.S.B., Santos, A.F., Nagai, M.A. (2013). <em>Produtividade de biomassa em sistemas agroflorestais e tradicionais no Cariri Paraibano</em>. Revista Brasileira de Engenharia Agrícola e Ambiental (RBEAA), v. 17, n. 6, p. 581–587. DOI: 10.1590/S1415-43662013000600002.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1 text-[11px]">
              <div className="p-2 bg-background/60 rounded border border-border/50">
                <strong className="text-foreground">1. Biomassa Total:</strong> O incremento de 260% refere-se à biomassa total aérea (folhas, galhos e lenha podada de árvores somadas aos resíduos agrícolas).
              </div>
              <div className="p-2 bg-background/60 rounded border border-border/50">
                <strong className="text-foreground">2. Cultivos Anuais:</strong> O sistema tradicional produziu maior volume de grãos de milho e feijão do que o SAF durante o período monitorado.
              </div>
              <div className="p-2 bg-background/60 rounded border border-border/50">
                <strong className="text-foreground">3. Espécies Utilizadas:</strong> O ensaio avaliou gliricídia (exótica) e maniçoba, diferentes das espécies nativas prioritárias da Caatinga cearense.
              </div>
            </div>
          </div>
        </Detalhes>

        <FonteInfo
          instituicao="Revista Brasileira de Engenharia Agrícola e Ambiental (SciELO)"
          ano={2013}
          dataConsulta="11/10/2026"
          tabela="Martins et al. (2013, DOI: 10.1590/S1415-43662013000600002)"
          url="https://doi.org/10.1590/S1415-43662013000600002"
        />
      </div>

      {/* Simulação de Potencial de Hidrogênio */}
      <H2SimuladorCard />

      {/* Estrutura Oficial do PNDBio */}
      <div className="pits-card border-l-4 border-l-secondary space-y-3">
        <div className="flex items-center gap-2">
          <Recycle size={18} className="text-secondary" />
          <h2 className="pits-section-title">Estratégia Nacional de Bioeconomia (PNDBio) — Integração Produtiva</h2>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          O <strong>PNDBio</strong> (Decreto Federal nº 12.044/2024) prioriza a transição do extrativismo linear para cadeias agroindustriais de biomassa sustentável e bioinsumos:
        </p>
        <Detalhes titulo="Ver eixos, missões e link">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              {
                eixo: "Eixo 2 — Bioindustrialização Competitiva",
                missao: "Missão 4 — Aproveitamento Integral da Biomassa",
                desc: "Valorização de resíduos da agropecuária, biocombustíveis sólidos e geração descentralizada de bioenergia.",
              },
              {
                eixo: "Eixo 3 — Produção Sustentável de Biomassa",
                missao: "Missão 7 — Diversificação de Fontes de Biomassa",
                desc: "Diversificação das fontes de biomassa renovável no Semiárido com manejo sustentável e rotação de culturas.",
              },
            ].map((item) => (
              <div key={item.missao} className="pits-block p-3 space-y-1">
                <span className="text-[10px] uppercase font-bold text-secondary">{item.eixo}</span>
                <h4 className="text-xs font-semibold text-foreground">{item.missao}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
          <div className="flex gap-3 pt-2">
            <a
              href="https://www.gov.br/mma/pt-br/assuntos/bioeconomia"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-secondary hover:underline font-medium"
            >
              <ExternalLink size={12} /> Portal Oficial PNDBio (gov.br/mma)
            </a>
          </div>
        </Detalhes>
        <FonteInfo
          instituicao="Ministério do Meio Ambiente e Mudança do Clima (MMA)"
          ano={2026}
          dataConsulta="11/10/2026"
          tabela="Decreto Federal nº 12.044/2024 (Eixos 2 e 3)"
          url="https://www.gov.br/mma/pt-br/assuntos/bioeconomia"
        />
      </div>

      {/* Sistemas Produtivos e Ressalvas Ecológicas (sempre visíveis) */}
      <div className="pits-card space-y-3">
        <div>
          <h2 className="pits-section-title">Sistemas Produtivos e Tecnologias com Ressalvas Ecológicas</h2>
          <p className="text-xs text-muted-foreground">
            Diretrizes técnicas e alertas sobre espécies exóticas invasoras na Caatinga
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {sistemasManejo.map((s) => (
            <div
              key={s.nome}
              className="pits-block p-3.5 hover:border-primary/40 transition-colors space-y-2"
            >
              <h3 className="text-sm font-semibold">{s.nome}</h3>
              <div className="text-xs font-medium bg-secondary/10 p-2 rounded border border-secondary/25">
                <span className="text-secondary font-bold">Benefício Esperado: </span>
                {s.beneficio}
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{s.desc}</p>

              <div className="flex items-start gap-1.5 p-2 bg-amber-500/10 border border-amber-500/30 rounded text-[11px] text-amber-900 dark:text-amber-300">
                <AlertTriangle size={13} className="shrink-0 mt-0.5 text-amber-600" />
                <span>{s.ressalvaBotanica}</span>
              </div>

              <p className="text-[10px] text-muted-foreground italic">Base: {s.referencia}</p>
            </div>
          ))}
        </div>
        <FonteInfo
          instituicao="EMBRAPA Semiárido e Flora e Funga do Brasil"
          ano={2025}
          dataConsulta="11/10/2026"
          tabela="Diretrizes de manejo agroecológico e controle de espécies exóticas invasoras"
        />
      </div>
    </div>
  );
}
