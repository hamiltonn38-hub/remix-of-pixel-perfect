# AGENTS.md — Constituição Operacional da Plataforma PITS

Este repositório abriga a **Plataforma de Inteligência Territorial Socioenergética (PITS)** — Framework HAMILTON (`remix-of-pixel-perfect`), uma aplicação full-stack de inteligência territorial, socioambiental e bioenergética voltada a municípios da Caatinga cearense.

Este arquivo segue o padrão aberto `AGENTS.md` e define as regras globais, a topologia do código, os comandos oficiais de verificação e o roteamento da equipe contínua de agentes de IA em produção.

---

## 1. Hierarquia de Guardrails e Autoridade

1. **Invariantes Científicas e de Proveniência (Precedência Máxima):**
   - `.agents/skills/pits-scientific-guardrails/SKILL.md` (arquivo protegido — somente leitura para a equipe operacional) e `docs/REGRAS.md` prevalecem sobre qualquer outra instrução em questões matemáticas, ambientais, de proveniência ou de nomenclatura.
   - Use sempre o nome oficial **"Plataforma de Inteligência Territorial Socioenergética" (PITS)** / Framework HAMILTON.
   - **Proibição de citações sem lastro:** Nunca utilize identificadores/códigos institucionais bloqueados por `src/test/guardrailsInstitucional.test.ts` em código, dados, documentação, prompts ou exportações.
   - **Zero dados fictícios:** Dados empíricos ausentes ou falhas de API devem permanecer `null` e ser renderizados explicitamente como `"Dados indisponíveis"` — nunca substitua por `0` ou fallback sintético silencioso.
   - **Rastreabilidade criptográfica:** Valores oficiais devem rastrear ao manifesto `data/MANIFEST.json` (consumido em `src/lib/provenance.ts`) e aos arquivos brutos com hash SHA-256 em `data/raw/`.
   - **Fidelidade semântica dos indicadores:** Nomeie cada métrica exatamente pelo que ela mede (ex.: IQM do ICMS-CE mede gestão de resíduos sólidos; cobertura arbórea ≠ vegetação nativa; meta de 20% na Caatinga refere-se à Reserva Legal por imóvel rural conforme Lei nº 12.651/2012, art. 12, II; módulo de Hidrogênio mantém neutralidade estrita $\Delta\text{IPSE} = 0$).

2. **Segurança e Credenciais:**
   - Credenciais do MapBiomas Alerta (`MAPBIOMAS_EMAIL`, `MAPBIOMAS_PASSWORD`) residem exclusivamente no lado do servidor (`server/proxy.mjs` e `api/proxy/mapbiomas/query.ts`). Nunca crie ou exponha variáveis `VITE_MAPBIOMAS_*` no bundle do navegador.
   - Use `.env.example` como modelo documentado de configuração de ambiente (`PROXY_PORT`, `ALLOWED_ORIGINS`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
   - Em `vercel.json`, preserve os cabeçalhos HTTP de segurança (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Strict-Transport-Security`, `Permissions-Policy`) e o roteamento da função serverless `/api/proxy/mapbiomas/query`.

3. **Higiene de Entrega:**
   - Não deixe marcadores de pendência em aberto nas entregas finais; utilize `docs/PENDENCIAS_MANUAIS.md` (apenas após falha de 2 rotas distintas de obtenção de dados, conforme `docs/REGRAS.md`) ou `docs/DUVIDAS_H2.md` (para bloqueios metodológicos do módulo H2).
   - O prompt de domínio existente em `docs/prompts/EXECUTOR_H2.md` permanece válido e somente leitura para execuções de blocos específicos do plano H2 (`docs/PLANO_H2.md`).

4. **Mandato de Autonomia Operacional Total (Decisão e Execução Contínua):**
   - A equipe de 11 agentes da PITS tem **autonomia total de decisão, priorização e execução** sobre pesquisa científica, engenharia full-stack (`src/`, `server/`, `api/`, `scripts/`), interface/estética UI/UX, dados auditados (`data/`), documentação (`docs/`) e cofre cognitivo (`cerebro/`).
   - Os agentes **não precisam aguardar autorização humana intermediária** para escolher o próximo ciclo, criar ou promover propostas `EVO-*` de `1-Estudo` até `4-Implementado`, refatorar módulos, implementar novas visualizações ou sanear inconsistências bibliográficas/dimensionais verificadas — desde que todas as ações respeitem integralmente os itens 1, 2 e 3 acima e passem pelo gate independente do `qa-verification-guardian`.
   - Operações destrutivas de versionamento ou publicação externa (`git commit`, `git push`, deploy em produção) permanecem sob decisão explícita do mantenedor, salvo autorização específica na sessão.
   - O playbook mestre para ciclos autônomos ponta a ponta reside em `.agents/prompts/ciclo-autonomo-plataforma.md`.

---

## 2. Mapa Real do Repositório

| Caminho | Responsabilidade |
| :--- | :--- |
| `src/pages/` | Páginas React roteadas em `src/App.tsx`: `Dashboard.tsx` (`/`), `Modulo1.tsx` (`/modulo-1`) a `Modulo4.tsx` (`/modulo-4`), `IPSEPage.tsx` (`/ipse`), `Simulador.tsx` (`/simulador`), `SimuladorBioenergia.tsx` (`/bioenergia`), `Comparador.tsx` (`/comparar`), `Relatorios.tsx` (`/relatorios`), `Glossario.tsx` (`/guia`), `NotFound.tsx`. |
| `src/components/` | Componentes visuais PITS (`AppLayout.tsx`, `AppSidebar.tsx`, `IPSEGauge.tsx`, `MapaCaatinga.tsx`, `MapBiomasChart.tsx`, `MatrizQuadrantes.tsx`, `H2SimuladorCard.tsx`, `bioenergia/`, `charts/`, `geoespacial/`, `ipse/`, `simulador/`, `ui/` shadcn/ui). |
| `src/lib/` | Núcleo matemático e de dados (`calcPits.ts`, `calcBioenergia.ts`, `calcGeoespacial.ts`, `calcH2.ts`, `calcSensibilidade.ts`, `calcSimulador.ts`, `diagnostico.ts`, `provenance.ts`, `generatePDF.ts`, `exportBioenergia.ts`, `ibgeApi.ts`, `inmetApi.ts`, `mapbiomasAlertaApi.ts`, `supabase.ts`). |
| `src/context/PitsContext.tsx` | Estado territorial global, seleção municipal e integração com fontes processadas. |
| `src/data/` | Datasets e parâmetros tipados consumidos no frontend (`municipiosData.ts`, `mapbiomas.ts`, `bioenergiaParametrosData.ts`, `h2ParametrosData.ts`). |
| `src/test/` | Suíte Vitest (`calc*.test.ts`, `guardrails*.test.ts`, `diagnostico.test.ts`, `uiIntegration.test.tsx`). |
| `src/index.css` e `tailwind.config.ts` | Sistema de design Caatinga (tokens HSL `--background`, `--primary`, `--secondary`, `--accent`, `--hydro`, `--gauge-*`, classes `.pits-card`, `.pits-metric`, `.pits-badge-*`, `.text-accent-readable`, modo escuro Leaflet). |
| `server/proxy.mjs` | Servidor HTTP proxy local (porta `3001`, `/api/proxy/health`, `/api/proxy/mapbiomas/query`, CORS restrito por `ALLOWED_ORIGINS` e rate limit de 30 req/min por IP). |
| `api/proxy/mapbiomas/query.ts` | Função serverless Vercel (`@vercel/node`) para consultas GraphQL autenticadas ao MapBiomas Alerta em produção. |
| `scripts/` | Pipelines Python de ingestão, processamento, auditoria e sincronização cognitiva (`download_enrichment.py`, `process_all.py`, `verify_data.py`, `cerebro_sync.py` e suíte `scripts/audit/`). |
| `cerebro/` | Cofre Obsidian nativo do Super Cérebro PITS (`00-Painel-Central/` com `.base` e `.canvas`, `01-Literatura/`, `02-Dominios-Cientificos/`, `03-Engenharia-Simulacao/`, `04-Laboratorio-Evolucao/`, `05-Memoria-da-Equipe/`, `06-Parametros-Candidatos/` e `99-Templates/`). Não é importado pelo bundle React/Vite. |
| `data/` | Manifesto `data/MANIFEST.json`, literatura (`data/literature/`), dados brutos (`data/raw/`) e consolidados (`data/processed/`). |
| `docs/` | Especificações científicas (`docs/MODELO.md`, `docs/MODELO_BIOENERGIA.md`, `docs/MODELO_H2.md`, `docs/SENSIBILIDADE_IPSE.md`), regras (`docs/REGRAS.md`), verificações (`docs/VERIFICACAO.md`) e planos. |
| `.agents/` | Arquitetura da equipe integrada de 11 agentes: `TEAM.md`, `REFERENCES.md`, `roles/`, `skills/` e `prompts/`. |

---

## 3. Comandos Oficiais de Desenvolvimento e Verificação

> **Nota para Windows PowerShell:** Se a política de execução (`ExecutionPolicy`) bloquear `npm.ps1` ou `npx.ps1`, execute `npm.cmd` e `npx.cmd`. Em relação ao script `dev:full` de `package.json` (`node server/proxy.mjs & vite`), o encadeamento com `&` não paraleliza adequadamente no `cmd.exe` do Windows; portanto, em ambiente Windows, inicie `npm run dev:proxy` e `npm run dev` em dois terminais separados.

| Finalidade | Comando | Observação |
| :--- | :--- | :--- |
| Frontend dev (Vite) | `npm run dev` | Porta `8080` (`vite.config.ts`), faz proxy de `/api/proxy` para `localhost:3001`. |
| Proxy local MapBiomas | `npm run dev:proxy` | Executa `node server/proxy.mjs` na porta `PROXY_PORT` (padrão `3001`). |
| Frontend + Proxy (POSIX) | `npm run dev:full` | Use em shells POSIX; no Windows use dois terminais separados (`dev:proxy` + `dev`). |
| Testes automatizados | `npm test` | Executa `vitest run` (`vitest.config.ts`, ambiente `jsdom`). |
| Verificação de tipos | `npx tsc --noEmit` | Checagem estrita TypeScript sem emissão de artefatos. |
| Linter | `npm run lint` | Executa `eslint .` (`eslint.config.js`). |
| Build de produção | `npm run build` | Gera `dist/` via `vite build` com manifesto PWA (`vite-plugin-pwa`). |
| Build desenvolvimento | `npm run build:dev` | Gera bundle em modo development (`vite build --mode development`). |
| Preview local do build | `npm run preview` | Serve o conteúdo de `dist/` via `vite preview`. |
| Auditoria de dados vivos | `python scripts/verify_data.py` | Cruza APIs IBGE/INMET/MapBiomas/GBIF, hashes SHA-256 e atualiza `docs/VERIFICACAO.md`. |
| Reprocessamento Python | `python scripts/process_all.py` | Reprocessa bases de `data/raw/` para `data/processed/`. |
| Sincronização do Super Cérebro | `python3 scripts/cerebro_sync.py --sync` | Atualiza `cerebro/05-Memoria-da-Equipe/Inventario-Sincronizado-PITS.md` a partir de `data/MANIFEST.json`, municípios, CSVs de literatura e contagens do cofre. |
| Auditoria do cofre e `.agents/` | `python3 scripts/cerebro_sync.py --check` | Valida estrutura, frontmatter YAML, monotonicidade, `[[wikilinks]]`, `.base`, `.canvas` e tokens institucionais proibidos em `cerebro/` e `.agents/`. |

---

## 4. Equipe Integrada de Agentes (Sistema Cognitivo Dual) e Roteamento

A operação contínua da PITS é estruturada em `.agents/TEAM.md` com **11 papéis especializados** (Núcleo Coordenador + Ala Científica + Ala de Engenharia/Operação), **8 habilidades modulares** (`agentskills.io`) e **10 playbooks executáveis** (incluindo o ciclo autônomo ponta a ponta `.agents/prompts/ciclo-autonomo-plataforma.md`):

### Núcleo Coordenador
- **Coordenação Cognitiva (Super Cérebro):** `.agents/roles/super-cerebro-orchestrator.md` | Skills: `.agents/skills/pits-super-cerebro-obsidian/SKILL.md` + `.agents/skills/pits-scientific-research-council/SKILL.md` | Playbook: `.agents/prompts/ciclo-aprendizado-super-cerebro.md`
- **Orquestração e Triagem de Engenharia:** `.agents/roles/tech-lead-orchestrator.md` | Playbooks: `.agents/prompts/ciclo-autonomo-plataforma.md`, `.agents/prompts/triage-e-roteamento.md` e `.agents/prompts/homologacao-proposta-para-codigo.md`

### Ala Científica (`cerebro/` — Funil `1-Estudo` → `3-Pronto-Para-PITS`)
- **Curadoria de Literatura Científica:** `.agents/roles/curador-literatura-cientifica.md` | Skills: `pits-scientific-research-council` + `pits-super-cerebro-obsidian` | Playbook: `.agents/prompts/curadoria-literatura-e-modelagem.md`
- **Ciência de Bioenergia e Biogás:** `.agents/roles/cientista-bioenergia-biogas.md` | Skills: `pits-scientific-research-council` + `pits-super-cerebro-obsidian` | Playbook: `.agents/prompts/curadoria-literatura-e-modelagem.md`
- **Ciência de Hidrogênio e Termoquímica:** `.agents/roles/cientista-hidrogenio-termoquimica.md` | Skills: `pits-scientific-research-council` + `pits-super-cerebro-obsidian` | Playbook: `.agents/prompts/curadoria-literatura-e-modelagem.md`
- **Ciência Territorial da Caatinga (PMFS/Clima/GIS/IPSE):** `.agents/roles/cientista-territorial-caatinga.md` | Skills: `pits-scientific-research-council` + `pits-super-cerebro-obsidian` | Playbook: `.agents/prompts/curadoria-literatura-e-modelagem.md`

### Ala de Engenharia, UI, Pesquisa Técnica, QA e Operação
- **Engenharia Full-Stack, Dados e Modelos Científicos:** `.agents/roles/fullstack-scientific-engineer.md` | Skills: `.agents/skills/pits-fullstack-engineering/SKILL.md` + `.agents/skills/pits-scientific-guardrails/SKILL.md` | Prompt: `.agents/prompts/implementacao-fullstack-cientifica.md`
- **Estética, UI/UX, Acessibilidade e Visualização:** `.agents/roles/ui-ux-aesthetic-specialist.md` | Skill: `.agents/skills/pits-ui-aesthetic-craft/SKILL.md` | Prompt: `.agents/prompts/auditoria-estetica-ui.md`
- **Pesquisa Contínua em GitHub e Fóruns Técnicos:** `.agents/roles/github-forum-research-scout.md` | Skill: `.agents/skills/pits-github-forum-scouting/SKILL.md` | Registro: `.agents/REFERENCES.md` e `cerebro/03-Engenharia-Simulacao/` | Prompt: `.agents/prompts/pesquisa-github-foruns.md`
- **QA Adversarial, Verificação e Gate de Release:** `.agents/roles/qa-verification-guardian.md` | Skill: `.agents/skills/pits-qa-release-gate/SKILL.md` | Prompt: `.agents/prompts/gate-qa-e-release.md`
- **Operação em Produção, Observabilidade, Segurança e Proveniência:** `.agents/roles/prod-ops-security-steward.md` | Skill: `.agents/skills/pits-ops-security-data-steward/SKILL.md` | Prompt: `.agents/prompts/operacao-producao-e-seguranca.md`

**Protocolo obrigatório de aprendizado contínuo:** Antes de iniciar modelagens, refatorações científicas ou novas funcionalidades, consulte as notas de domínio e propostas relevantes em `cerebro/` (`02-Dominios-Cientificos/`, `03-Engenharia-Simulacao/` e `04-Laboratorio-Evolucao/`). Após concluir evoluções científicas ou arquiteturais, atualize `cerebro/05-Memoria-da-Equipe/` (diário e/ou currículo vivo) e execute `python3 scripts/cerebro_sync.py --sync` seguido de `python3 scripts/cerebro_sync.py --check`.

**Regra de ouro de liberação:** Nenhum agente implementador aprova o próprio gate de entrega. Toda alteração em código, estilo ou dados passa por separação Escritor/Revisor e exige saída limpa e recente de `npm test`, `npx tsc --noEmit`, `npm run lint` e `npm run build` (e `python3 scripts/cerebro_sync.py --check` quando envolver `cerebro/` ou `.agents/`) antes de ser declarada concluída.
