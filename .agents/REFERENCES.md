# REFERENCES — Registro Verificável de Referências (GitHub e Fóruns Técnicos)

Este catálogo registra as referências primárias pesquisadas no GitHub, em especificações abertas e em discussões técnicas de fóruns (Hacker News) que fundamentam a arquitetura, os papéis, as habilidades e os playbooks da equipe contínua de agentes da **Plataforma de Inteligência Territorial Socioenergética (PITS)**.

Todas as URLs abaixo foram verificadas diretamente durante a estruturação da equipe em `2026-12-29`. Novas pesquisas executadas pelo `github-forum-research-scout` devem seguir o mesmo padrão de rastreabilidade.

---

## 1. Padrões & Metodologia de Agentes (GitHub / Especificações Abertas)

### 1.1 Padrão Aberto `AGENTS.md`
- **URLs:** `https://agents.md/` e `https://github.com/agentsmd/agents.md`
- **Categoria:** Padrões & Metodologia
- **Justificativa para a PITS:** Define uma constituição leve e agnóstica de ferramentas na raiz do repositório ("README para agentes"), concentrando comandos reais (`npm test`, `npm run lint`, `npm run build`, `npx tsc --noEmit`), mapa de diretórios e invariantes de segurança sem poluir a documentação voltada a pesquisadores humanos.
- **Integração na equipe:** `AGENTS.md` e `.agents/TEAM.md`.

### 1.2 Especificação `Agent Skills` (`agentskills.io`)
- **URLs:** `https://agentskills.io/home` e `https://agentskills.io/specification.md`
- **Categoria:** Padrões & Metodologia
- **Justificativa para a PITS:** Estabelece o formato portátil `<skill-name>/SKILL.md` com frontmatter YAML (`name`, `description`) e carregamento por divulgação progressiva (descoberta por metadados -> ativação sob demanda -> execução), garantindo compatibilidade direta com a skill já existente `.agents/skills/pits-scientific-guardrails/SKILL.md`.
- **Integração na equipe:** Todas as habilidades em `.agents/skills/pits-ui-aesthetic-craft/SKILL.md`, `.agents/skills/pits-fullstack-engineering/SKILL.md`, `.agents/skills/pits-github-forum-scouting/SKILL.md`, `.agents/skills/pits-qa-release-gate/SKILL.md` e `.agents/skills/pits-ops-security-data-steward/SKILL.md`.

### 1.3 Repositório Oficial de Skills da Anthropic (`anthropics/skills`)
- **URL:** `https://github.com/anthropics/skills`
- **Categoria:** Padrões & Metodologia
- **Justificativa para a PITS:** Demonstra o empacotamento autocontido de habilidades especializadas (design de frontend, desenvolvimento técnico, geração de documentos e automações) separando regras globais sempre ativas de especialidades carregadas sob demanda.
- **Integração na equipe:** Estrutura modular entre `AGENTS.md` (constituição global) e `.agents/skills/` (habilidades acionadas por domínio), além da distinção clara entre `.agents/roles/` e `.agents/prompts/`.

### 1.4 Metodologia Agêntica Superpowers (`obra/superpowers`)
- **URL:** `https://github.com/obra/superpowers`
- **Categoria:** Padrões & Metodologia
- **Justificativa para a PITS:** Formaliza disciplina de engenharia verificável: especificação antes de código, desenvolvimento orientado a testes (TDD), depuração sistemática por causa raiz, subagentes isolados e o princípio de *verificação antes da conclusão* (proibido declarar aprovação sem saída recente de terminal).
- **Integração na equipe:** `.agents/roles/fullstack-scientific-engineer.md`, `.agents/roles/qa-verification-guardian.md`, `.agents/skills/pits-fullstack-engineering/SKILL.md`, `.agents/skills/pits-qa-release-gate/SKILL.md` e `.agents/prompts/gate-qa-e-release.md`.

### 1.5 Skills de Engenharia de Produção de Addy Osmani (`addyosmani/agent-skills`)
- **URL:** `https://github.com/addyosmani/agent-skills`
- **Categoria:** Padrões & Metodologia
- **Justificativa para a PITS:** Organiza o ciclo de entrega em fases discretas (definir, planejar, construir, verificar, revisar em múltiplos eixos e liberar), com atenção específica a orçamento de performance web, acessibilidade e simplicidade de código em fatias atômicas.
- **Integração na equipe:** `.agents/TEAM.md`, `.agents/roles/tech-lead-orchestrator.md`, `.agents/prompts/triage-e-roteamento.md` e `.agents/prompts/implementacao-fullstack-cientifica.md`.

---

## 2. UI/Estética, Acessibilidade & Frontend React/Tailwind (GitHub)

### 2.1 Skills Oficiais da Vercel (`vercel-labs/agent-skills`)
- **URL:** `https://github.com/vercel-labs/agent-skills`
- **Categoria:** UI/Estética & Frontend
- **Justificativa para a PITS:** Alta aderência à stack real da plataforma (React `18.3.1`, Vite `5.4.19`, Vercel serverless em `api/proxy/mapbiomas/query.ts` e `vercel.json`). Fornece diretrizes de performance React (eliminação de cascatas de rede, controle de bundle com Recharts/Leaflet/jsPDF, redução de re-renders), auditoria de interface Web (acessibilidade, `prefers-reduced-motion`, `tabular-nums` para métricas numéricas, foco e responsividade) e escrita objetiva de microcopy.
- **Integração na equipe:** `.agents/skills/pits-ui-aesthetic-craft/SKILL.md`, `.agents/skills/pits-ops-security-data-steward/SKILL.md`, `.agents/roles/ui-ux-aesthetic-specialist.md` e `.agents/prompts/auditoria-estetica-ui.md`.

### 2.2 Skills de Engenharia de Interface de Jakub Krehel (`jakubkrehel/skills`)
- **URL:** `https://github.com/jakubkrehel/skills`
- **Categoria:** UI/Estética & Frontend
- **Justificativa para a PITS:** Introduz protocolos operacionais práticos para revisão contínua de UI: revisão escopada por PR retornando relatório único priorizado, auditoria sistemática por largura de viewport (mobile a desktop) e testes destrutivos de borda (*break*) cobrindo carregamento, listas vazias, erros de rede e dados ausentes — essencial para validar estados `"Dados indisponíveis"` em cartões, mapas e PDFs da PITS.
- **Integração na equipe:** `.agents/roles/ui-ux-aesthetic-specialist.md`, `.agents/skills/pits-ui-aesthetic-craft/SKILL.md`, `.agents/skills/pits-qa-release-gate/SKILL.md` e `.agents/prompts/auditoria-estetica-ui.md`.

### 2.3 Skills de Tailwind CSS da Lombiq (`Lombiq/Tailwind-Agent-Skills`)
- **URL:** `https://github.com/Lombiq/Tailwind-Agent-Skills`
- **Categoria:** UI/Estética & Frontend
- **Justificativa para a PITS:** Demonstra o uso de listas curadas de armadilhas (*gotchas*) e playbooks de refatoração específicos para Tailwind CSS, evitando alterações ad-hoc que quebrem tokens do sistema Caatinga em `tailwind.config.ts` e `src/index.css` (como contraste `.text-accent-readable`, classes `.pits-card` e inversão de tiles Leaflet no tema escuro).
- **Integração na equipe:** `.agents/skills/pits-ui-aesthetic-craft/SKILL.md` e `.agents/prompts/auditoria-estetica-ui.md`.

---

## 3. Operação Multiagente em Produção & Discussões em Fóruns (Hacker News e GitHub)

### 3.1 Ask HN: Gerenciamento de Múltiplos Agentes de IA em Produção
- **URL:** `https://news.ycombinator.com/item?id=45721705`
- **Categoria:** Operação Multiagente & Fóruns
- **Justificativa para a PITS:** Relatos de engenharia em produção destacam duas exigências críticas adotadas aqui: (1) hooks/guardrails determinísticos antes de ações críticas (não depender apenas de lembretes brandos no prompt) e (2) trilha de observabilidade e auditoria unificada das leituras, alterações e verificações executadas por cada agente.
- **Integração na equipe:** `.agents/TEAM.md`, `.agents/roles/prod-ops-security-steward.md`, `.agents/roles/qa-verification-guardian.md` e `.agents/skills/pits-ops-security-data-steward/SKILL.md`.

### 3.2 Ask HN: Uso Diário de Sistemas Multiagentes no Fluxo de Trabalho
- **URL:** `https://news.ycombinator.com/item?id=47270020`
- **Categoria:** Operação Multiagente & Fóruns
- **Justificativa para a PITS:** Recomenda fronteiras limpas estilo *job-as-library* (entrada e saída bem tipadas, sem DSLs opacas), circuit breakers e fallbacks explícitos para APIs externas instáveis — padrão alinhado à separação entre `server/proxy.mjs`, `api/proxy/mapbiomas/query.ts`, hooks `src/hooks/` e regras de fallback transparente (`null` / `"Dados indisponíveis"`).
- **Integração na equipe:** `.agents/TEAM.md`, `.agents/roles/fullstack-scientific-engineer.md` e `.agents/skills/pits-fullstack-engineering/SKILL.md`.

### 3.3 Show HN: Swarmit — Planejamento de Longo Prazo para Agentes de IA
- **URL:** `https://news.ycombinator.com/item?id=47185338`
- **Categoria:** Operação Multiagente & Fóruns
- **Justificativa para a PITS:** Evidencia o valor de rastrear estado persistente no próprio repositório e registrar armadilhas (*gotchas*) descobertas entre sessões para evitar trabalho duplicado ou perda de contexto em manutenção contínua de longo prazo.
- **Integração na equipe:** `.agents/TEAM.md` (protocolo de persistência em `docs/PENDENCIAS_MANUAIS.md`, `docs/DUVIDAS_H2.md` e `.agents/REFERENCES.md`) e `.agents/roles/tech-lead-orchestrator.md`.

### 3.4 Modos de Falha em Orquestração Multiagente (Open Multi-Agent & Awesome Copilot)
- **URLs:** `https://github.com/open-multi-agent/open-multi-agent/blob/main/docs/external-agents.md` e `https://github.com/github/awesome-copilot`
- **Categoria:** Operação Multiagente & Fóruns
- **Justificativa para a PITS:** Documenta antipadrões recorrentes de equipes multiagentes ("parlamentos de chatbot" sem convergência, autoaprovação do próprio código, sobreposição destrutiva de arquivos em paralelo) e recomenda separação rígida entre escrita e revisão adversarial, escopo somente leitura antes de editar e gates objetivos de build/teste.
- **Integração na equipe:** `.agents/TEAM.md`, `.agents/roles/tech-lead-orchestrator.md`, `.agents/roles/qa-verification-guardian.md` e `.agents/prompts/gate-qa-e-release.md`.

---

## 4. Critério de Manutenção deste Registro

Toda nova referência incorporada pelo `github-forum-research-scout` deve conter obrigatoriamente:
1. URL primária verificada (sem links quebrados ou indiretos).
2. Categoria (`Padrões & Metodologia`, `UI/Estética & Frontend`, `Dados & Ciência Territorial`, ou `Operação Multiagente & Fóruns`).
3. Justificativa concreta vinculada à stack ou aos invariantes da PITS.
4. Mapeamento explícito dos arquivos em `.agents/` atualizados ou informados pela referência.
