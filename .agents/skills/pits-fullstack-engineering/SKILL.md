---
name: pits-fullstack-engineering
description: Guides full-stack TypeScript/React, Node/Vercel proxy, and Python scientific pipeline implementation in PITS. Use when modifying calculations in src/lib, React pages/context/hooks, server/proxy.mjs, api/proxy/mapbiomas/query.ts, scripts/*.py, or Vitest unit tests.
---

# PITS Full-Stack & Scientific Engineering Skill

Habilidade operacional para engenharia de código, APIs e pipelines de dados da **Plataforma de Inteligência Territorial Socioenergética (PITS)**. Complementa obrigatoriamente `.agents/skills/pits-scientific-guardrails/SKILL.md` e `docs/REGRAS.md`.

## 1. Arquitetura Real e Fronteiras Limpas

1. **Núcleo Científico Frontend (`src/lib/`):**
   - `calcPits.ts` (IPSE, IVS, PEL), `calcBioenergia.ts`, `calcGeoespacial.ts`, `calcH2.ts` (satélite com $\Delta\text{IPSE} = 0$), `calcSensibilidade.ts`, `calcSimulador.ts`, `diagnostico.ts`, `provenance.ts`.
   - Trate funções de cálculo como núcleos puros e determinísticos (padrão *job-as-library*): entradas tipadas, saídas verificáveis e tratamento explícito de `null` sem coerção para `0`.
2. **Conectores, Estado e Rotas (`src/`):**
   - Rotas definidas em `src/App.tsx`: `/`, `/modulo-1` a `/modulo-4`, `/ipse`, `/simulador`, `/bioenergia`, `/comparar`, `/relatorios`, `/guia`.
   - Hooks e APIs: `src/hooks/useAlertas.ts`, `src/hooks/useIBGE.ts`, `src/hooks/useINMET.ts`, `src/lib/ibgeApi.ts`, `src/lib/inmetApi.ts`, `src/lib/mapbiomasAlertaApi.ts`, `src/lib/supabase.ts`.
   - Mantenha controle de bundle em `vite.config.ts` (`manualChunks` separa `jspdf`, `html2canvas`, `recharts`, `leaflet`, `@radix-ui` e `react-vendor`).
3. **Camada Proxy Segura (`server/proxy.mjs` e `api/proxy/mapbiomas/query.ts`):**
   - Credenciais `MAPBIOMAS_EMAIL` e `MAPBIOMAS_PASSWORD` são lidas apenas no servidor.
   - Nunca introduza variáveis `VITE_MAPBIOMAS_*` nem remova validação de `ALLOWED_ORIGINS` ou rate limiting (30 req/min por IP).
4. **Pipelines Python (`scripts/` e `data/`):**
   - Ingestão e processamento: `scripts/download_enrichment.py`, `scripts/process_all.py`, `scripts/verify_data.py` e utilitários em `scripts/audit/`.
   - Toda nova variável consolidada em `data/processed/municipios_processed.json` deve manter registro correspondente em `data/MANIFEST.json` com instituição, tabela/variável, ano, URL, data de consulta e hash SHA-256 do arquivo bruto.

## 2. Fluxo de Execução Disciplinado (TDD + Guardrails)

1. **Ler antes de editar:** Inspecione `docs/MODELO.md`, `docs/MODELO_BIOENERGIA.md`, `docs/MODELO_H2.md` ou `docs/SENSIBILIDADE_IPSE.md` conforme o módulo afetado.
2. **Escrever teste antes ou junto à correção:** Adicione casos reproduzíveis em `src/test/` validando fórmulas, casos `null`, limites físicos e ausência de citações bloqueadas por `src/test/guardrailsInstitucional.test.ts`.
3. **Condições de parada obrigatórias:**
   - Ambiguidade metodológica no módulo H2: pare imediatamente e registre em `docs/DUVIDAS_H2.md` sem improvisar parâmetros.
   - Falha de fonte externa após 2 rotas distintas de coleta: registre o passo a passo manual em `docs/PENDENCIAS_MANUAIS.md` e mantenha o dado como `null` / `"Dados indisponíveis"`.
4. **Ambiente Windows:** No PowerShell, utilize `npm.cmd` / `npx.cmd` se houver bloqueio de `.ps1`. Para desenvolvimento local com proxy, rode `npm run dev:proxy` e `npm run dev` em dois terminais separados.

## 3. Checklist Técnico Antes do Handoff ao QA

- Todos os arquivos alterados pertencem exclusivamente ao escopo atribuído.
- `npm test`, `npx tsc --noEmit`, `npm run lint` e `npm run build` passaram após a última edição.
- Quando houver alteração de scripts Python ou `data/`, `python scripts/verify_data.py` foi executado e verificado.
- Nenhum marcador de pendência em aberto nem identificador bloqueado por `src/test/guardrailsInstitucional.test.ts` foi introduzido.
