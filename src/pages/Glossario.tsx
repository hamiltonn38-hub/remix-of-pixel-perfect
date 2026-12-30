import { useState, useMemo } from "react";
import { BookOpen, Search, Compass, ArrowRight, ShieldCheck, Layers } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import FonteInfo from "@/components/FonteInfo";

interface TermoGlossario {
  sigla: string;
  nome: string;
  categoria: "Modelo IPSE" | "Biofísico & Clima" | "Socioeconomia & Agroecologia" | "Hidrogênio & Energia" | "Governança & Políticas";
  oQueSignifica: string;
  comoLerNoPlanejamento: string;
  fonte: string;
}

const TERMOS: TermoGlossario[] = [
  {
    sigla: "IPSE",
    nome: "Índice de Potencial Socioenergético",
    categoria: "Modelo IPSE",
    oQueSignifica:
      "Indicador central da plataforma. Na Lente de Prontidão (fórmula do artigo: PEL ÷ IVS*), mede quanta energia renovável de biomassa o município oferece por unidade de vulnerabilidade social a superar. Na Lente de Inclusão (PEL × IVS*), destaca territórios com muita biomassa e maiores carências.",
    comoLerNoPlanejamento:
      "Nunca use o IPSE isoladamente: cruze sempre com os 4 quadrantes (PEL × IVS) para decidir entre escalar cadeias produtivas ou priorizar saneamento e inclusão social.",
    fonte: "Modelo Oficial PITS (Seção 3.1) + Análise de Sensibilidade v2",
  },
  {
    sigla: "PEL",
    nome: "Potencial Energético Local de Biomassa",
    categoria: "Modelo IPSE",
    oQueSignifica:
      "Energia primária teórica anual (em GJ/ano ou MWh/ano; 1 MWh = 3,6 GJ) estimada a partir da área de vegetação nativa (MapBiomas), multiplicada pela fração manejável (fᵢ), produtividade seca (Yᵢ), poder calorífico inferior (PCI) e eficiência de conversão (η).",
    comoLerNoPlanejamento:
      "No regime padrão (Caatinga sob PMFS), considera corte seletivo sustentável de 20% da área em ciclo de 15–20 anos e incremento de 2,1 t/ha/ano. O modo 'Teto do Artigo' reproduz a premissa de plantios adensados (10 t/ha/ano, fᵢ = 1).",
    fonte: "Gariglio et al. (2010) / SFB-RMFC e Drumond (2013)",
  },
  {
    sigla: "IVS",
    nome: "Índice de Vulnerabilidade Social Municipal",
    categoria: "Modelo IPSE",
    oQueSignifica:
      "Média ponderada (0 a 1) de 4 carências reais do Censo Demográfico 2022 do IBGE: falta de rede geral de água, esgotamento sanitário inadequado, ausência de coleta direta de lixo e déficit do rendimento mediano frente ao salário mínimo de 2022 (R$ 1.212).",
    comoLerNoPlanejamento:
      "DIREÇÃO: quanto MAIOR o IVS, PIOR a situação social. Um IVS alto exige priorizar infraestrutura básica, fogões limpos, biodigestores e geração de renda local.",
    fonte: "IBGE Censo Demográfico 2022 (Tabelas 6803, 6806, 6892 e 10299)",
  },
  {
    sigla: "IVS*",
    nome: "IVS Ajustado por Risco Climático e Piso Paramétrico",
    categoria: "Modelo IPSE",
    oQueSignifica:
      "Aplica sobre o IVS a penalidade de estiagem δ_seca (0% a 50%) e garante o piso mínimo ε_floor = 0,05 para evitar divisão por zero quando um município se aproxima da universalização.",
    comoLerNoPlanejamento:
      "Permite simular o agravamento da vulnerabilidade em anos de seca severa usando o déficit pluviométrico real do INMET.",
    fonte: "Especificação Metodológica PITS (Eq. 5)",
  },
  {
    sigla: "IB",
    nome: "Índice de Biomassa / Cobertura Nativa",
    categoria: "Biofísico & Clima",
    oQueSignifica:
      "Proporção do território municipal coberta por formações nativas da Caatinga (florestal, savânica e campestre) na escala de 0 a 1, segundo o MapBiomas Coleção 11.",
    comoLerNoPlanejamento:
      "Valores altos indicam maior estoque de vegetação nativa conservada; devem ser protegidos contra pressão de desmatamento e corte predatório.",
    fonte: "MapBiomas Brasil — Coleção 11 (1985–2025)",
  },
  {
    sigla: "IIE",
    nome: "Índice de Práticas Agroecológicas e Energia Rural",
    categoria: "Socioeconomia & Agroecologia",
    oQueSignifica:
      "Média equiponderada (25% cada) de 4 indicadores reais do Censo Agropecuário 2017 normalizados entre os 10 municípios: Sistemas Agroflorestais (SAFs), adubação orgânica, orientação técnica rural e energia solar em estabelecimentos.",
    comoLerNoPlanejamento:
      "Mostra quais municípios já têm base técnica e agroecológica instalada e quais precisam de assistência técnica (ATER) e fomento solar/agroflorestal.",
    fonte: "IBGE Censo Agropecuário 2017 (Tabelas 6881 e Práticas Sustentáveis)",
  },
  {
    sigla: "IGL",
    nome: "Índice de Gestão de Resíduos e Associativismo",
    categoria: "Governança & Políticas",
    oQueSignifica:
      "Média equiponderada (50% cada) entre o IQM de Resíduos Sólidos (IPECE/SEMA-CE 2026) e a taxa de associativismo rural (Censo Agropecuário 2017).",
    comoLerNoPlanejamento:
      "Ajuda a avaliar capacidade institucional municipal de gestão de resíduos e organização social para acordos comunitários.",
    fonte: "IPECE / SEMA-CE (IQM 2026) e IBGE Censo Agro 2017",
  },
  {
    sigla: "PMFS / DOF",
    nome: "Plano de Manejo Florestal Sustentável e Documento de Origem Florestal",
    categoria: "Governança & Políticas",
    oQueSignifica:
      "Instrumento legal exigido pelos órgãos ambientais (SEMACE/IBAMA via SINAFLOR) para manejo rotativo da Caatinga em talhões com ciclo de 15 a 20 anos, garantindo rebrota e rastreabilidade da lenha.",
    comoLerNoPlanejamento:
      "Nenhuma extração comercial de lenha nativa deve ocorrer fora de PMFS licenciado. Municípios com alta extração no PEVS e poucos estabelecimentos manejados precisam de regularização urgente.",
    fonte: "Lei nº 12.651/2012 e Rede de Manejo Florestal da Caatinga (APNE/SFB)",
  },
  {
    sigla: "SAD-Caatinga",
    nome: "Sistema de Alerta de Desmatamento — Bioma Caatinga",
    categoria: "Biofísico & Clima",
    oQueSignifica:
      "Sistema do MapBiomas Alerta que detecta e valida por imagens de satélite de alta resolução polígonos de supressão da vegetação nativa.",
    comoLerNoPlanejamento:
      "Aponta onde há perda ativa de vegetação nativa para priorizar fiscalização, CAR e pagamentos por serviços ambientais (PSA).",
    fonte: "MapBiomas Alerta API v2",
  },
  {
    sigla: "Normal INMET",
    nome: "Normal Climatológica (1991–2020) e Critério WMO",
    categoria: "Biofísico & Clima",
    oQueSignifica:
      "Média histórica oficial de chuvas de 30 anos (1991–2020). Para os dados anuais recentes (2024), a PITS só considera válido o total anual de estações automáticas com pelo menos 80% de registros horários (critério da Organização Meteorológica Mundial).",
    comoLerNoPlanejamento:
      "Evita confundir falhas de estação meteorológica (ex.: 42 mm em poucos dias registrados) com seca real.",
    fonte: "INMET — Normais Climatológicas (N208) e BDMEP 2024",
  },
  {
    sigla: "SAFs",
    nome: "Sistemas Agroflorestais",
    categoria: "Socioeconomia & Agroecologia",
    oQueSignifica:
      "Consórcios produtivos que integram árvores, culturas agrícolas e/ou criação animal na mesma área, elevando a biomassa acumulada sem eliminar a cobertura arbórea.",
    comoLerNoPlanejamento:
      "Devem priorizar espécies nativas (ex.: Sabiá, Catingueira) e evitar a disseminação de exóticas invasoras (Leucena, Capim-buffel).",
    fonte: "IBGE Censo Agropecuário 2017 (Tabela 6881) e Martins et al. (2013)",
  },
  {
    sigla: "PSA / PNPSA",
    nome: "Pagamento por Serviços Ambientais (Lei nº 14.119/2021)",
    categoria: "Governança & Políticas",
    oQueSignifica:
      "Mecanismo legal que remunera proprietários e comunidades pela conservação de vegetação nativa, regulação hídrica, sequestro de carbono e biodiversidade.",
    comoLerNoPlanejamento:
      "A lei define modalidades qualitativas; não impõe percentuais fixos de repartição.",
    fonte: "Lei Federal nº 14.119/2021",
  },
  {
    sigla: "PNDBio",
    nome: "Plano Nacional de Desenvolvimento da Bioeconomia (Decreto nº 12.044/2024)",
    categoria: "Governança & Políticas",
    oQueSignifica:
      "Política federal estruturada em 3 Eixos (Sociobioeconomia e ativos ambientais; Bioindustrialização competitiva; Produção sustentável de biomassa) e 8 Missões Estratégicas.",
    comoLerNoPlanejamento:
      "Alinha os projetos municipais da Caatinga às linhas federais de financiamento e transição ecológica.",
    fonte: "Decreto Federal nº 12.044/2024 / MMA",
  },
  {
    sigla: "H₂ Rota A / B",
    nome: "Potencial Teórico de Hidrogênio Renovável (Gaseificação e Biogás)",
    categoria: "Hidrogênio & Energia",
    oQueSignifica:
      "Modelagem estequiométrica e termodinâmica preliminar. Rota A avalia gaseificação de biomassa lenhosa ou palma cultivada; Rota B avalia reforma a vapor de biogás (BSR) ancorada no potencial teórico de dejetos dos rebanhos (IBGE PPM + fatores IPCC 2019).",
    comoLerNoPlanejamento:
      "Serve para triagem científica e identificação de gargalos (ex.: demanda estequiométrica de água no semiárido), não sendo projeto de engenharia nem previsão comercial.",
    fonte: "IEA Bioenergy Task 33, Singh et al. (2025), IPCC (2019) e NIST",
  },
  {
    sigla: "TRL",
    nome: "Technology Readiness Level (Nível de Maturidade Tecnológica)",
    categoria: "Hidrogênio & Energia",
    oQueSignifica:
      "Escala de 1 (princípio básico) a 9 (operação comercial comprovada). Gaseificação a vapor está em TRL 6–8 (demonstração/piloto); reforma de biogás em TRL 8–9.",
    comoLerNoPlanejamento:
      "Indica o grau de risco tecnológico antes de propor investimentos locais.",
    fonte: "IEA Bioenergy / ISO 16290",
  },
];

export default function Glossario() {
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState<string>("Todas");

  const categorias = ["Todas", ...Array.from(new Set(TERMOS.map((t) => t.categoria)))];

  const termosFiltrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return TERMOS.filter((t) => {
      const catOk = categoria === "Todas" || t.categoria === categoria;
      if (!catOk) return false;
      if (!q) return true;
      return (
        t.sigla.toLowerCase().includes(q) ||
        t.nome.toLowerCase().includes(q) ||
        t.oQueSignifica.toLowerCase().includes(q) ||
        t.comoLerNoPlanejamento.toLowerCase().includes(q)
      );
    });
  }, [busca, categoria]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BookOpen size={22} className="text-primary" />
          Guia de Uso & Glossário Científico da PITS
        </h1>
        <p className="text-sm text-muted-foreground">
          Como interpretar cada indicador, entender o que os números dizem na prática e usar a plataforma no planejamento territorial
        </p>
      </div>

      {/* Roteiro passo a passo */}
      <div className="pits-card space-y-4">
        <h2 className="pits-section-title flex items-center gap-2">
          <Compass size={18} className="text-secondary" />
          Como usar a plataforma em 5 passos
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
          {[
            {
              passo: "1. Escolha o Município",
              desc: "Use o seletor no topo para escolher qualquer um dos 10 municípios-piloto do Ceará.",
              link: "/",
              btn: "Ir ao Dashboard",
            },
            {
              passo: "2. Leia o Diagnóstico",
              desc: "Veja o IPSE, as 4 carências reais do IVS, a Matriz de Quadrantes e as Prioridades de Planejamento.",
              link: "/comparar",
              btn: "Comparar Municípios",
            },
            {
              passo: "3. Investigue os Módulos",
              desc: "Aprofunde cobertura do solo (I), produção/lenha/H₂ (II), acordos/PSA (III) e clima/fontes (IV).",
              link: "/modulo-1",
              btn: "Abrir Módulo I",
            },
            {
              passo: "4. Ajuste Lentes e Simule",
              desc: "Teste parâmetros no IPSE e simule intervenções reais de restauração, SAFs, lenha e saneamento.",
              link: "/simulador",
              btn: "Abrir Simulador",
            },
            {
              passo: "5. Exporte com Proveniência",
              desc: "Gere PDF semestral ou planilha CSV com todos os dados e cadastros de campo sincronizados.",
              link: "/relatorios",
              btn: "Gerar Relatórios",
            },
          ].map((p) => (
            <div key={p.passo} className="pits-block p-3 flex flex-col justify-between space-y-2">
              <div className="space-y-1">
                <p className="font-bold text-foreground">{p.passo}</p>
                <p className="text-muted-foreground leading-relaxed">{p.desc}</p>
              </div>
              <Link
                to={p.link}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
              >
                {p.btn} <ArrowRight size={11} />
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Princípios de veracidade */}
      <div className="pits-card border-l-4 border-l-primary space-y-2">
        <h2 className="pits-section-title flex items-center gap-2">
          <ShieldCheck size={18} className="text-primary" />
          Compromisso de Rigor Técnico e Transparência
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-muted-foreground">
          <div className="pits-block p-3">
            <strong className="text-foreground">Zero dados inventados:</strong> todos os indicadores exibidos vêm de bases oficiais auditadas (IBGE, MapBiomas, INMET, IPECE, SFB) com hash SHA-256 em <code className="text-foreground">data/MANIFEST.json</code>.
          </div>
          <div className="pits-block p-3">
            <strong className="text-foreground">Dados ausentes são declarados:</strong> quando não há dado em campo (ex.: biodigestores ou acordos comunitários) ou a estação climática tem menos de 80% de horas medidas, a tela informa explicitamente sem preencher com zero.
          </div>
          <div className="pits-block p-3">
            <strong className="text-foreground">Botão "Entenda" em tudo:</strong> qualquer card ou gráfico explica em linguagem simples o que mede, o que indica no município, como afeta decisões e suas limitações.
          </div>
        </div>
      </div>

      {/* Glossário buscável */}
      <div className="pits-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="pits-section-title flex items-center gap-2">
            <Layers size={18} className="text-primary" />
            Glossário Completo de Siglas e Indicadores ({termosFiltrados.length})
          </h2>
          <div className="relative w-full sm:w-72">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              aria-label="Buscar sigla, indicador ou conceito no glossário"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar sigla, indicador ou conceito..."
              className="pl-8 h-9 text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categorias.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={categoria === cat}
              onClick={() => setCategoria(cat)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                categoria === cat
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted/40 text-muted-foreground border-border hover:bg-muted"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {termosFiltrados.map((t) => (
            <div key={t.sigla} className="pits-block p-4 space-y-2 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono font-bold text-primary text-sm">{t.sigla}</span>
                  <h3 className="font-semibold text-foreground">{t.nome}</h3>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-muted text-muted-foreground shrink-0">
                  {t.categoria}
                </span>
              </div>
              <p className="text-foreground/90 leading-relaxed">
                <strong>O que significa:</strong> {t.oQueSignifica}
              </p>
              <p className="text-secondary leading-relaxed">
                <strong>No planejamento:</strong> {t.comoLerNoPlanejamento}
              </p>
              <p className="text-[11px] text-muted-foreground pt-1 border-t border-border/40">
                <strong>Fonte:</strong> {t.fonte}
              </p>
            </div>
          ))}
        </div>
        <FonteInfo
          instituicao="PITS / IBGE, MapBiomas Col. 11, INMET, SFB/IFN-CE, IPECE, IEA Bioenergy"
          ano={2026}
          dataConsulta="15/12/2026"
          tabela="Glossário Científico e Especificação Metodológica (docs/MODELO.md)"
        />
      </div>
    </div>
  );
}
