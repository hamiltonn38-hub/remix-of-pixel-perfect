# Progresso de Implementação — Simulador Bioenergético (Biogás & Energia)
**Plataforma de Inteligência Territorial Socioenergética (PITS)**

- [x] **B1: Núcleo Matemático, Proveniência e Guardrails (Etapa 1)**
  - [x] Catálogo auditado `data/literature/bioenergia_parametros.csv`
  - [x] Carregador e presets tipados `src/data/bioenergiaParametrosData.ts`
  - [x] Motor de cálculo físico/termodinâmico `src/lib/calcBioenergia.ts`
  - [x] Especificação metodológica `docs/MODELO_BIOENERGIA.md`
  - [x] Testes unitários e guardrails (`src/test/calcBioenergia.test.ts`, `src/test/guardrailsBioenergia.test.ts`)
  - [x] Aprovação completa em `npm test`, `npx tsc --noEmit` e `npm run build`

- [x] **B2: Página Dedicada `/bioenergia` e Visualizações (Etapa 2)**
  - [x] Criação de `src/pages/SimuladorBioenergia.tsx` (`BiogasPanel.tsx` e `BiomassaSolidaPanel.tsx`)
  - [x] Integração de rota em `src/App.tsx` e menu em `src/components/AppSidebar.tsx`

- [x] **B3: Exportações e Testes de Integração UI (Etapa 3)**
  - [x] Exportação PDF (`src/lib/generatePDF.ts`), CSV e JSON (`src/lib/exportBioenergia.ts`) com proveniência
  - [x] Testes de integração UI (`src/test/uiIntegration.test.tsx`) e build final
