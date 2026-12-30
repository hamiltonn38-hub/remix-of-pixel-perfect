# Plano de Implementação — Simulador Bioenergético (Biogás & Geração de Energia)
**Plataforma de Inteligência Territorial Socioenergética (PITS)**  
*Roadmap em 3 blocos executáveis para modelagem física, energética, hídrica e ambiental de biogás e bioenergia.*

---

## Princípios Invioláveis
1. **Neutralidade no IPSE ($\Delta\text{IPSE} = 0$):** módulo analítico satélite; não altera $\text{IPSE}$, $\text{IVS}$ nem $\text{PEL}$ oficiais.
2. **Zero dados fictícios:** 100% dos parâmetros vêm de [bioenergia_parametros.csv](../data/literature/bioenergia_parametros.csv) e das bases oficiais do PITS (`IBGE PPM`, `IBGE PEVS`, `MapBiomas Col. 11`, `INMET`).
3. **Balanço físico em foco (v1):** sem custos nivelados especulativos (LCOE/payback) na primeira versão; foco em balanço mássico, energético, dimensionamento de biodigestor, demanda hídrica de diluição e emissões evitadas honestas (com fator $\text{MCF}$ explícito).
4. **Apresentação em faixas de incerteza:** regimes **Conservador**, **Típico** e **Otimista**, com rotas de uso final **mutuamente exclusivas** (nunca somadas em dupla contagem).

---

## Bloco B1 — Núcleo Matemático, Proveniência e Guardrails (Etapa 1)
- [x] `data/literature/bioenergia_parametros.csv`: catálogo auditado de 31 parâmetros físico-químicos, agronômicos e de conversão energética com referências e DOIs/URLs.
- [x] `src/data/bioenergiaParametrosData.ts`: carregador tipado do CSV, catálogo de tecnologias de biomassa sólida, regimes de manejo base IPCC (`MCF`) e presets editáveis de escala local.
- [x] `src/lib/calcBioenergia.ts`: motor puro de cálculo para Biogás/Biodigestão (Escala Municipal e Escala Local/Propriedade-Cooperativa, com co-digestão opcional de Palma Forrageira e opção explícita de galináceos) e Biomassa Sólida (Gaseificação + ICE, Ciclo Rankine, Cogeração CHP e Fogões/Fornos Eficientes).
- [x] `docs/MODELO_BIOENERGIA.md`: dedução formal das equações, balanço de sólidos totais ($TS$) e água de diluição, equivalências térmicas e balanço de GEE.
- [x] `src/test/calcBioenergia.test.ts` e `src/test/guardrailsBioenergia.test.ts`: testes unitários e guardas automáticos (1ª Lei da Termodinâmica, monotonicidade das faixas, $\Delta\text{IPSE}=0$, honestidade $\text{MCF}$ e proveniência 100%).

## Bloco B2 — Página Dedicada `/bioenergia` e Visualizações Interativas (Etapa 2)
- [x] `src/pages/SimuladorBioenergia.tsx` (com `src/components/bioenergia/BiogasPanel.tsx` e `BiomassaSolidaPanel.tsx`): página própria com seletor **Escala Municipal** vs. **Escala Local (Propriedade / Cooperativa)**, controles físicos editáveis, comparativo de usos finais (Elétrica, CHP, Térmica/GLP/Lenha PEVS, Biometano + ponte para $H_2$), card de dimensionamento do biodigestor + alerta hídrico cruzado com normais INMET, gráficos Recharts com faixas de incerteza, módulo `IndicadorExplicado` e aviso metodológico obrigatório.
- [x] `src/App.tsx` e `src/components/AppSidebar.tsx`: registro da rota `/bioenergia` e item no menu lateral.

## Bloco B3 — Exportações (PDF/CSV/JSON) e Testes de Integração UI (Etapa 3)
- [x] `src/lib/exportBioenergia.ts`, `src/lib/generatePDF.ts` e exportação CSV/JSON na página `/bioenergia` com metadados completos de proveniência.
- [x] `src/test/uiIntegration.test.tsx`: testes de renderização e interação da nova página `/bioenergia` nos dois modos de escala.
- [x] Verificação final (`npm test`, `npx tsc --noEmit`, `npm run build`).
