---
title: "Arquitetura PITS (React/Vite) e Guardrails"
tipo_nota: engenharia
dominio: simulacao_engenharia
ultima_atualizacao: 2026-12-29
agente_responsavel: fullstack-scientific-engineer
tags:
  - cerebro
  - engenharia
  - arquitetura
---

# Arquitetura PITS (React/Vite) e Guardrails

Navegação: [[00-Home-Super-Cerebro]] | [[Curriculo-Continuo-e-Lacunas]] | [[Metodos-Numericos-e-Simulacao-Web-Python]]

**Plataforma de Inteligência Territorial Socioenergética (PITS)** — Grounded em `package.json`, `vite.config.ts`, `vercel.json`, `src/index.css` e `AGENTS.md`.

## 1. Stack e Dependências Principais (`package.json`)

- **UI e Roteamento:** React `^18.3.1`, `react-dom` `^18.3.1`, `react-router-dom` `^6.30.1`.
- **Build e Linguagem:** Vite `^5.4.19` (`@vitejs/plugin-react-swc`), TypeScript `^5.8.3`, ESLint `^9.32.0`.
- **Estilo e Componentes:** Tailwind CSS `^3.4.17` (tokens HSL Caatinga em `src/index.css`), `@radix-ui/*` (shadcn/ui), `lucide-react`, `next-themes`.
- **Visualização e Exportação:** Recharts `^2.15.4`, Leaflet `^1.9.4` + `react-leaflet` `^5.0.0`, `jspdf` `^4.2.1` + `jspdf-autotable` `^5.0.7`, `html2canvas` `^1.4.1`.
- **Estado, Dados e PWA:** `@tanstack/react-query` `^5.83.0`, `@supabase/supabase-js` `^2.45.0`, `zod` `^3.25.76`, `vite-plugin-pwa` `^1.2.0` (Workbox).
- **Testes:** Vitest `^3.2.4` (`jsdom` `^20.0.3`, `@testing-library/react` `^16.0.0`).

## 2. Empacotamento e PWA (`vite.config.ts`)

Estratégia explícita de `manualChunks` no Rollup:
- `pdf-vendor` (`jspdf`)
- `canvas-vendor` (`html2canvas`)
- `recharts-vendor` (`recharts`, `d3-`)
- `leaflet-vendor` (`leaflet`)
- `radix-vendor` (`@radix-ui`)
- `react-vendor` (`react`, `react-dom`, `react-router`)

Estratégia de cache Workbox:
- `servicodados.ibge.gov.br` $\rightarrow$ `CacheFirst` (30 dias, até 100 entradas)
- `apitempo.inmet.gov.br` $\rightarrow$ `NetworkFirst` (1 dia, até 50 entradas)
- `/api/proxy/mapbiomas*` $\rightarrow$ `NetworkFirst` (1 dia, até 50 entradas)

## 3. Proxy Autenticado e Cabeçalhos de Segurança (`server/proxy.mjs` & `vercel.json`)

- **Desenvolvimento local:** `npm run dev` (porta `8080`, proxy de `/api/proxy` para `http://localhost:3001`) + `npm run dev:proxy` (`server/proxy.mjs`). No Windows, executar em dois terminais separados.
- **Produção Vercel:** rewrite de `/api/proxy/mapbiomas/query` para função serverless (`@vercel/node`). Credenciais `MAPBIOMAS_EMAIL` e `MAPBIOMAS_PASSWORD` **nunca** existem como `VITE_*`.
- **Cabeçalhos HTTP obrigatórios:** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Strict-Transport-Security`, `Permissions-Policy`, `X-DNS-Prefetch-Control`.

## 4. Sistema de Design Caatinga (`src/index.css`)

- Modo claro (`:root`) e escuro (`.dark`) com contraste WCAG 2.2 AA ($\ge 4{,}5:1$ texto; $\ge 3{,}0:1$ não-textual nos gauges).
- Tokens semânticos: `--background` (areia), `--foreground` (terra escura), `--primary` (ocre-caatinga `#845433`), `--secondary` (verde-caatinga `#336B4B`), `--accent` (amarelo-seco `#D4A843`), `--hydro` (azul hídrico `#246580`), `--success` (`#166A39`), `--destructive` (`#B2271B`).

## 5. Suíte de Guardrails Vitest (`src/test/`)

- **Modelagem:** `calcPits.test.ts`, `calcBioenergia.test.ts`, `calcH2.test.ts`, `calcGeoespacial.test.ts`, `calcSensibilidade.test.ts`, `calcSimulador.test.ts`, `diagnostico.test.ts`, `h2ParametrosData.test.ts`.
- **Guardrails invioláveis:** `guardrailsInstitucional.test.ts`, `guardrailsBioenergia.test.ts`, `guardrailsH2.test.ts`, `agentTeamIntegrity.test.ts`.
- **Integração UI:** `uiIntegration.test.tsx`.

## 6. Protocolo Seguro de Promoção (`cerebro/` $\rightarrow$ `src/`)

1. Proposta nasce em `04-Laboratorio-Evolucao/` com `respeita_guardrails: true` e `delta_ipse_zero: true`.
2. Parâmetros candidatos passam em `06-Parametros-Candidatos/` com `doi_url` (`https://`), `unidade` e monotonicidade `minimo <= tipico <= maximo`.
3. Nenhuma edição direta em `src/` ocorre sem separação **Escritor/Revisor**.
4. Gate obrigatório pré-release:
   - `python3 scripts/cerebro_sync.py --check`
   - `npm test`
   - `npx tsc --noEmit`
   - `npm run lint`
   - `npm run build`
5. Em Windows PowerShell com bloqueio de execução de scripts, usar `npm.cmd` e `npx.cmd`.

## 7. Fila Atual de Propostas de Evolução Sob Guardrails (Ciclo Inaugural)

- [[EVO-001-Curva-Cinetica-Gompertz-e-Efeito-Termico-Biogas|EVO-001]] (`2-Hipotese-Simulacao`, $\Delta\text{IPSE} = 0$, alvos `calcBioenergia.ts` / `BiogasPanel.tsx`)
- [[EVO-002-Propagacao-Incerteza-Monte-Carlo-Sobol-Bioenergia-H2|EVO-002]] (`2-Hipotese-Simulacao`, $\Delta\text{IPSE} = 0$, alvos `calcSensibilidade.ts` / `SimuladorBioenergia.tsx` / `H2SimuladorCard.tsx`)
- [[EVO-003-Balanco-Hidrico-Sazonal-Opuntia-Digestato-INMET|EVO-003]] (`1-Estudo`, $\Delta\text{IPSE} = 0$, alvos `calcBioenergia.ts` / `inmetApi.ts`)
- [[EVO-004-Otimizacao-Multiobjetivo-Pareto-PEL-IVS-Agua|EVO-004]] (`1-Estudo`, $\Delta\text{IPSE} = 0$, alvos `calcSensibilidade.ts` / `Simulador.tsx`)

## 8. Conexões no Cofre

- Painel central e funil: [[00-Home-Super-Cerebro]] e [[Funil-Evolucao-PITS.base]]
- Inventário vivo e proveniência: [[Inventario-Sincronizado-PITS]]
- Núcleo de simulação: [[Metodos-Numericos-e-Simulacao-Web-Python]]
- Diário inaugural da equipe: [[2026-12-29-Ciclo-Inaugural]]
