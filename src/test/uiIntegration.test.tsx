import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Leaf } from "lucide-react";
import { PitsProvider, usePits } from "@/context/PitsContext";
import { ThemeProvider } from "@/components/ThemeProvider";
import AppLayout from "@/components/AppLayout";
import IPSEGauge from "@/components/IPSEGauge";
import SubIndexCard from "@/components/SubIndexCard";
import H2SimuladorCard from "@/components/H2SimuladorCard";
import Comparador from "@/pages/Comparador";
import Glossario from "@/pages/Glossario";
import Simulador from "@/pages/Simulador";
import SimuladorBioenergia from "@/pages/SimuladorBioenergia";
import IPSEPage from "@/pages/IPSEPage";

// Polyfills necessários para Radix UI em jsdom
if (typeof Element !== "undefined") {
  if (!Element.prototype.hasPointerCapture) {
    Element.prototype.hasPointerCapture = () => false;
  }
  if (!Element.prototype.setPointerCapture) {
    Element.prototype.setPointerCapture = () => {};
  }
  if (!Element.prototype.releasePointerCapture) {
    Element.prototype.releasePointerCapture = () => {};
  }
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {};
  }
}

function HarnessPitsContext() {
  const {
    selectedMunicipio,
    selectMunicipioByCode,
    regimePEL,
    setRegimePEL,
    lenteAnalitica,
    setLenteAnalitica,
    psaContratos,
    addPsaContrato,
    exportFieldBackupJSON,
    importFieldBackupJSON,
  } = usePits();

  return (
    <div>
      <span data-testid="mun-nome">{selectedMunicipio.municipio}</span>
      <span data-testid="mun-normal">{selectedMunicipio.clima_normal_mm}</span>
      <span data-testid="mun-pel">{selectedMunicipio.PEL}</span>
      <span data-testid="mun-regime">{regimePEL}</span>
      <span data-testid="mun-lente">{lenteAnalitica}</span>
      <span data-testid="psa-count">{psaContratos.length}</span>

      <button type="button" onClick={() => selectMunicipioByCode("2302800")}>
        Selecionar Canindé
      </button>
      <button type="button" onClick={() => selectMunicipioByCode("2307304")}>
        Selecionar Juazeiro
      </button>
      <button type="button" onClick={() => setRegimePEL("floresta_energetica")}>
        Ativar Teto Artigo
      </button>
      <button type="button" onClick={() => setLenteAnalitica("inclusao")}>
        Ativar Lente Inclusao
      </button>
      <button
        type="button"
        onClick={() =>
          addPsaContrato({
            municipio: selectedMunicipio.municipio,
            projeto: "PSA Teste Unidade",
            modalidade: "Conservação da Caatinga",
            areaHa: 45,
            recursoAnual: 12000,
            familias: 12,
          })
        }
      >
        Adicionar PSA
      </button>
      <button
        type="button"
        onClick={() => {
          const json = exportFieldBackupJSON();
          const parsed = JSON.parse(json) as { psaContratos: unknown[] };
          if (parsed.psaContratos.length > 0) {
            importFieldBackupJSON(json);
          }
        }}
      >
        Testar Backup Roundtrip
      </button>
    </div>
  );
}

describe("Testes de Integração de Interface — uiIntegration.test.tsx", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("PitsProvider sincroniza município (Canindé 857.7 mm), regime PEL, lente e backup JSON", () => {
    render(
      <PitsProvider>
        <HarnessPitsContext />
      </PitsProvider>
    );

    expect(screen.getByTestId("mun-nome")).toHaveTextContent("Quixadá");
    const pelPmfs = Number(screen.getByTestId("mun-pel").textContent);

    fireEvent.click(screen.getByText("Selecionar Canindé"));
    expect(screen.getByTestId("mun-nome")).toHaveTextContent("Canindé");
    expect(screen.getByTestId("mun-normal")).toHaveTextContent("857.7");

    fireEvent.click(screen.getByText("Ativar Teto Artigo"));
    expect(screen.getByTestId("mun-regime")).toHaveTextContent("floresta_energetica");
    const pelTeto = Number(screen.getByTestId("mun-pel").textContent);
    expect(pelTeto).toBeGreaterThan(pelPmfs);

    fireEvent.click(screen.getByText("Ativar Lente Inclusao"));
    expect(screen.getByTestId("mun-lente")).toHaveTextContent("inclusao");

    fireEvent.click(screen.getByText("Adicionar PSA"));
    expect(screen.getByTestId("psa-count")).toHaveTextContent("1");

    fireEvent.click(screen.getByText("Testar Backup Roundtrip"));
    expect(screen.getByTestId("psa-count")).toHaveTextContent("1");
  });

  it("SubIndexCard abre o diálogo IndicadorExplicado com os 4 blocos explicativos ao clicar em Entenda", () => {
    render(
      <SubIndexCard
        label="Cobertura Nativa (IB)"
        acronym="IB"
        value={0.73}
        icon={Leaf}
        resumo="73% do território em Caatinga."
        explicacao={{
          sigla: "IB",
          titulo: "Índice de Biomassa / Cobertura Nativa",
          oQueMede: "Mede a fração nativa.",
          oQueIndicaAqui: "Indica cobertura de 73%.",
          comoAfetaPlanejamento: ["Define o limite físico de manejo."],
          formula: "IB = Area_nativa / Area_total",
          fonte: "MapBiomas Col. 11",
          limitacoes: "Não mede estágio sucessional.",
        }}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /Entender/i }));
    expect(screen.getByText(/1\. O que este indicador mede/i)).toBeInTheDocument();
    expect(screen.getByText(/2\. O que este valor indica neste território/i)).toBeInTheDocument();
    expect(screen.getByText(/3\. Como isso afeta o planejamento municipal/i)).toBeInTheDocument();
    expect(screen.getByText(/4\. Rigor técnico, fórmula e limitações/i)).toBeInTheDocument();
  });

  it("H2SimuladorCard separa Palma Forrageira em base seca e calcula potencial teórico IPCC 2019 na Rota B", () => {
    render(
      <PitsProvider>
        <H2SimuladorCard />
      </PitsProvider>
    );

    // Selecionar Palma Forrageira no Select
    const combos = screen.getAllByRole("combobox");
    // Segundo combobox é Espécie / Matéria-Prima
    fireEvent.click(combos[1]);
    fireEvent.click(screen.getByText(/Palma forrageira/i));

    expect(screen.getByText(/Área Cultivada Simulada \(ha\)/i)).toBeInTheDocument();
    expect(screen.getByText(/15 t de matéria seca\/ha\/ano/i)).toBeInTheDocument();

    // Alternar para Rota B (Radix Tabs ativa por pointerDown/mouseDown ou focus/click)
    const tabRotaB = screen.getByRole("tab", { name: /Rota B: Biogás/i });
    fireEvent.mouseDown(tabRotaB, { button: 0, ctrlKey: false });
    fireEvent.click(tabRotaB);

    expect(screen.getByText(/Biodigestores Instalados vs\. Potencial Teórico do Rebanho/i)).toBeInTheDocument();
    expect(screen.getByText(/IPCC \(2019\)/i)).toBeInTheDocument();
  });

  it("Páginas Comparador, Glossário e Simulador (com Juazeiro do Norte) renderizam sem erros", () => {
    function SelectJuazeiroButton() {
      const { selectMunicipioByCode } = usePits();
      return (
        <button type="button" onClick={() => selectMunicipioByCode("2307304")}>
          Ativar Juazeiro do Norte
        </button>
      );
    }

    render(
      <MemoryRouter>
        <PitsProvider>
          <SelectJuazeiroButton />
          <Comparador />
          <Glossario />
          <Simulador />
        </PitsProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/Comparador Territorial — 10 Municípios-Piloto/i)).toBeInTheDocument();
    expect(screen.getByText(/Guia de Uso & Glossário Científico da PITS/i)).toBeInTheDocument();
    expect(screen.getByText(/Simulador Físico de Cenários/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText("Ativar Juazeiro do Norte"));
    expect(screen.getByText(/Simulação biofísica e socioeconômica — Juazeiro do Norte/i)).toBeInTheDocument();
    // Com DEFAULT_CENARIO_VARS ativos, Juazeiro do Norte exibe cards físicos e delta não travado em 0.000
    expect(screen.getByText(/IPSE Projetado \(/i)).toBeInTheDocument();
    expect(screen.getByText(/PEL Projetado \(MWh\/ano\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Lenha Poupada \(PEVS\)/i)).toBeInTheDocument();
    expect(screen.getByText(/\+0\.\d{3} pts/i)).not.toHaveTextContent("+0.000 pts");
  });

  it("Página SimuladorBioenergia renderiza modo Municipal, alterna para Local e navega entre abas", () => {
    render(
      <MemoryRouter>
        <PitsProvider>
          <SimuladorBioenergia />
        </PitsProvider>
      </MemoryRouter>
    );

    expect(screen.getByText(/Simulador Bioenergético \(Biogás & Geração de Energia\)/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Potencial teórico-tecnológico\. Não é projeto de engenharia nem previsão de produção comercial\./i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Rebanho Municipal — Quixadá/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Exportar CSV/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Exportar JSON/i })).toBeInTheDocument();

    // Alternar para Escala Local (Propriedade / Cooperativa)
    fireEvent.click(screen.getByRole("button", { name: /Escala Local — Propriedade \/ Cooperativa/i }));
    expect(screen.getByText(/Propriedade Familiar \(Semiárido\)/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Bovinos \(cab\.\)/i)).toBeInTheDocument();

    // Navegar para aba Biomassa Sólida
    const tabBiomassa = screen.getByRole("tab", { name: /Biomassa Sólida/i });
    fireEvent.mouseDown(tabBiomassa, { button: 0, ctrlKey: false });
    fireEvent.click(tabBiomassa);
    expect(screen.getByText(/Tabela Comparativa por Tecnologia/i)).toBeInTheDocument();

    // Navegar para aba Catálogo Auditado & Proveniência
    const tabCatalogo = screen.getByRole("tab", { name: /Catálogo Auditado/i });
    fireEvent.mouseDown(tabCatalogo, { button: 0, ctrlKey: false });
    fireEvent.click(tabCatalogo);
    expect(screen.getByText(/31 registros/i)).toBeInTheDocument();
  });

  it("IPSEPage exibe Robustez OCDE/JRC e Sobol, e Simulador aplica portfólio da Fronteira de Pareto", () => {
    render(
      <MemoryRouter>
        <PitsProvider>
          <IPSEPage />
          <Simulador />
        </PitsProvider>
      </MemoryRouter>
    );

    // Robustez OCDE/JRC + Sobol em IPSEPage
    expect(screen.getByText(/Análise de Robustez e Sensibilidade Global \(OCDE\/JRC & Sobol\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Spearman médio/i)).toBeInTheDocument();
    expect(screen.getByText(/Decomposição de Variância \(Sobol S_T\)/i)).toBeInTheDocument();

    // Otimizador Pareto em Simulador + aplicação 1-clique nos sliders
    expect(screen.getByText(/Otimizador Multiobjetivo — Fronteira de Pareto/i)).toBeInTheDocument();
    const botoesAplicar = screen.getAllByRole("button", { name: /Aplicar nos Sliders/i });
    expect(botoesAplicar.length).toBe(3);
    fireEvent.click(botoesAplicar[0]);
    expect(screen.getByText(/Simulador Físico de Cenários/i)).toBeInTheDocument();
  });

  it("Comparador exibe Inteligência Geoespacial (Moran Global, LISA e Corredores Bioenergéticos)", () => {
    render(
      <MemoryRouter>
        <PitsProvider>
          <Comparador />
        </PitsProvider>
      </MemoryRouter>
    );

    expect(
      screen.getByText(/Inteligência Geoespacial — Clusters LISA \(Moran's I\) & Corredores Bioenergéticos/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Moran Global \(I\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Decomposição LISA — Potencial Energético Local \(PEL\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Corredores Bioenergéticos Cooperativos \(≤ 120 km/i)).toBeInTheDocument();
    expect(screen.getByText(/Crato ↔ Juazeiro do Norte|Juazeiro do Norte ↔ Crato/i)).toBeInTheDocument();
  });

  it("Acessibilidade & Tema: ThemeToggle alterna no primeiro clique sob tema system=dark, Sidebar não duplica h1 e estados null exibem Dados indisponíveis", () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query === "(prefers-color-scheme: dark)",
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;

    try {
      render(
        <MemoryRouter>
          <PitsProvider>
            <ThemeProvider defaultTheme="system" storageKey="pits-test-theme">
              <AppLayout />
              <IPSEGauge value={null} />
              <SubIndexCard label="Indicador Teste" acronym="IT" value={null} icon={Leaf} />
            </ThemeProvider>
          </PitsProvider>
        </MemoryRouter>
      );

      // Skip-to-content link + Sidebar sem <h1> duplicado
      const skipLink = screen.getByRole("link", { name: /Pular para o conteúdo principal/i });
      expect(skipLink).toHaveAttribute("href", "#main-content");
      expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument();
      expect(screen.getByRole("navigation", { name: /Navegação principal/i })).toBeInTheDocument();

      // ThemeToggle com SO escuro deve iniciar em dark e alternar para light já no 1º clique
      expect(document.documentElement.classList.contains("dark")).toBe(true);
      const toggleBtn = screen.getByRole("button", { name: /Alternar para modo claro/i });
      fireEvent.click(toggleBtn);
      expect(document.documentElement.classList.contains("light")).toBe(true);
      expect(document.documentElement.classList.contains("dark")).toBe(false);

      expect(screen.getByRole("img", { name: /Dados indisponíveis/i })).toBeInTheDocument();
      expect(screen.getByRole("progressbar", { name: /Indicador Teste/i })).toBeInTheDocument();
      // Tanto IPSEGauge quanto SubIndexCard exibem "Dados indisponíveis" visivelmente para value=null
      expect(screen.getAllByText("Dados indisponíveis")).toHaveLength(2);
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it("ThemeProvider degrada com segurança quando localStorage lança exceção em contexto restrito", () => {
    const getItemSpy = Storage.prototype.getItem;
    const setItemSpy = Storage.prototype.setItem;
    Storage.prototype.getItem = () => {
      throw new Error("SecurityError: storage blocked");
    };
    Storage.prototype.setItem = () => {
      throw new Error("SecurityError: storage blocked");
    };

    try {
      render(
        <ThemeProvider defaultTheme="light" storageKey="pits-blocked-storage">
          <span>Tema Resiliente OK</span>
        </ThemeProvider>
      );
      expect(screen.getByText("Tema Resiliente OK")).toBeInTheDocument();
      expect(document.documentElement.classList.contains("light")).toBe(true);
    } finally {
      Storage.prototype.getItem = getItemSpy;
      Storage.prototype.setItem = setItemSpy;
    }
  });
});
