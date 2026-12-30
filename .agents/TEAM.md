# TEAM — Modelo Operacional da Equipe de Agentes PITS

Este documento define o funcionamento contínuo da equipe de agentes de IA responsável pela manutenção, evolução estética, rigor científico, pesquisa externa e operação em produção da **Plataforma de Inteligência Territorial Socioenergética (PITS)**.

---

## 1. Princípios Operacionais (Baseados em Evidências de Produção)

A arquitetura desta equipe incorpora lições verificadas de sistemas multiagentes em produção (catalogadas em `.agents/REFERENCES.md`):

1. **Separação Estrita Escritor / Revisor (*Writer / Reviewer Separation*):** O agente que escreve código, estilos ou scripts nunca autoaprova o gate de liberação. Toda entrega passa por verificação independente do `qa-verification-guardian`.
2. **Proibição de "Parlamentos de Chatbot":** Agentes não debatem em chats abertos sem dono. Toda comunicação entre papéis ocorre via artefatos estruturados de Entrada e Saída e handoffs explícitos definidos nos arquivos em `.agents/roles/`.
3. **Propriedade Disjunta de Arquivos (*Disjoint File Ownership*):** Antes de qualquer execução paralela, o `tech-lead-orchestrator` atribui arquivos exclusivos por agente para impedir sobrescritas conflitantes.
4. **Hooks e Guardrails Determinísticos antes da Conclusão:** Nenhuma afirmação de sucesso substitui a execução real e recente de `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, `python scripts/verify_data.py` e `python3 scripts/cerebro_sync.py --check` (quando aplicável a `data/`, `cerebro/` ou `.agents/`).
5. **Contratos Limpos de Tarefa (*Job-as-Library*):** Cada papel opera com escopo fechado, critérios objetivos de parada e formato previsível de saída, sem improvisações em fronteiras metodológicas.
6. **Persistência de Descobertas e Bloqueios:** Problemas metodológicos de hidrogênio são registrados em `docs/DUVIDAS_H2.md`; fontes indisponíveis após duas rotas distintas vão para `docs/PENDENCIAS_MANUAIS.md`; aprendizados técnicos externos verificados vão para `.agents/REFERENCES.md` e `cerebro/03-Engenharia-Simulacao/`; conhecimento científico, lacunas `SEM_FONTE` e lições de ciclo vivem no cofre Obsidian `cerebro/`.
7. **Compatibilidade com Ambiente Windows e Prompts de Domínio:**
   - Em Windows PowerShell com bloqueio de scripts `.ps1`, invoque `npm.cmd` e `npx.cmd`.
   - Como `npm run dev:full` (`node server/proxy.mjs & vite` em `package.json`) não paraleliza o proxy no `cmd.exe`, execute `npm run dev:proxy` e `npm run dev` em dois terminais separados no Windows.
   - O prompt especializado `docs/prompts/EXECUTOR_H2.md` coexiste com esta equipe e deve ser preservado intacto para execuções literais de blocos em `docs/PLANO_H2.md`.
8. **Autonomia Total de Decisão e Execução Ponta a Ponta (*Full Autonomous Mandate*):**
   - A equipe tem carta branca para diagnosticar a plataforma, definir seu próprio backlog, pesquisar literatura/engenharia, promover propostas `EVO-*`, implementar funcionalidades, refatorações, saneamentos de dados e melhorias de UI/UX diretamente no repositório (`src/`, `data/`, `scripts/`, `docs/`, `cerebro/`) sem aguardar validação humana por etapa.
   - Os únicos limites invioláveis são os guardrails científicos e de proveniência (`pits-scientific-guardrails/SKILL.md`, `docs/REGRAS.md`, zero dados fictícios, `ΔIPSE = 0`), segurança de credenciais/headers, separação Escritor/Revisor com gate de QA verde (`npm test`, `tsc`, `lint`, `build`, `cerebro_sync.py --check`) e não executar `git commit`/`git push` automático sem autorização explícita.

---

## 2. Ciclo de Vida Contínuo em Produção (Sistema Cognitivo Dual)

```
[1. Super Cérebro & Ala Científica]
    (super-cerebro-orchestrator + curador + 3 cientistas + scout técnico)
        │
        ▼  python3 scripts/cerebro_sync.py --sync / --check
[2. Cofre Obsidian `cerebro/` — Funil de Homologação 1..3]
    1-Estudo ──► 2-Hipotese-Simulacao ──► 3-Pronto-Para-PITS (EVO-*)
        │                                          │
        │  (pesquisa técnica externa)              ▼  handoff formal
        ├──► .agents/REFERENCES.md        [3. Triagem & Escopo de Engenharia]
        └──► cerebro/03-Engenharia-Simulacao/ (tech-lead-orchestrator)
                                                   │
                        ┌──────────────────────────┴──────────────────────────┐
                        ▼                                                     ▼
           [4A. Execução Código/Dados]                         [4B. Execução UI/Estética]
           (fullstack-scientific-engineer)                     (ui-ux-aesthetic-specialist)
                        └──────────────────────────┬──────────────────────────┘
                                                   ▼
                                     [5. Gate Adversarial & QA]
                                     (qa-verification-guardian)
                                                   │
                        ┌──────────────────────────┴──────────────────────────┐
                        ▼                                                     ▼
    [6A. Operação, Segurança & Monitoramento]     [6B. 4-Implementado & Retroalimentação]
         (prod-ops-security-steward)              (Diario-de-Aprendizado + Curriculo + --sync)
                                                                              │
                                                                              └────► volta ao [1]
```

---

## 3. Matriz de Roteamento por Tipo de Demanda

| Tipo de Demanda em Produção | Papel Principal | Habilidades (`SKILL.md`) Obrigatórias | Playbook (Prompt) | Critério de Saída |
| :--- | :--- | :--- | :--- | :--- |
| Ciclo autônomo completo (equipe decide livremente prioridades científicas, de código, dados e UI/UX e entrega ponta a ponta) | `super-cerebro-orchestrator` + `tech-lead-orchestrator` + Ala Científica/Engenharia/UI + `qa-verification-guardian` | `pits-super-cerebro-obsidian` + `pits-scientific-research-council` + `pits-fullstack-engineering` + `pits-ui-aesthetic-craft` + `pits-qa-release-gate` + `pits-scientific-guardrails` | `.agents/prompts/ciclo-autonomo-plataforma.md` | Evolução real implementada e validada por QA independente (`npm test`, `tsc`, `lint`, `build`, `cerebro_sync.py --check` verdes) + registro no Diário de Aprendizado |
| Ciclo de estudo científico, literatura (seminal + fronteira), fechamento de lacunas `SEM_FONTE` no cofre `cerebro/` | `super-cerebro-orchestrator` + `curador-literatura-cientifica` | `pits-super-cerebro-obsidian` + `pits-scientific-research-council` + `pits-scientific-guardrails` | `.agents/prompts/ciclo-aprendizado-super-cerebro.md` | Notas `LIT-*.md`, `PARAM-*.md`, diário atualizado e `python3 scripts/cerebro_sync.py --check` verde |
| Modelagem científica avançada de biogás/BMP, hidrogênio/termoquímica ou Caatinga/PMFS/clima/GIS/IPSE | `cientista-bioenergia-biogas` / `cientista-hidrogenio-termoquimica` / `cientista-territorial-caatinga` (+ `curador-literatura-cientifica`) | `pits-scientific-research-council` + `pits-super-cerebro-obsidian` + `pits-scientific-guardrails` | `.agents/prompts/curadoria-literatura-e-modelagem.md` | Limites físicos/estequiométricos verificados, monotonicidade, `ΔIPSE = 0`, `EVO-*` em `1-Estudo`/`2-Hipotese-Simulacao` e `--check` verde |
| Homologação de proposta `3-Pronto-Para-PITS` do cofre `cerebro/` para código de produção | `super-cerebro-orchestrator` → `tech-lead-orchestrator` → Ala de Engenharia → `qa-verification-guardian` | `pits-super-cerebro-obsidian` + `pits-fullstack-engineering` + `pits-qa-release-gate` + `pits-scientific-guardrails` | `.agents/prompts/homologacao-proposta-para-codigo.md` | `npm test`, `tsc`, `lint`, `build` e `cerebro_sync.py --check` verdes; `EVO-*` promovida para `4-Implementado` |
| Nova funcionalidade, bug funcional, cálculo IPSE/IVS/PEL/Bioenergia/H2, pipeline Python | `fullstack-scientific-engineer` | `pits-fullstack-engineering` + `pits-scientific-guardrails` | `.agents/prompts/implementacao-fullstack-cientifica.md` | Testes unitários/guardrails + `tsc` + `lint` + `build` verdes |
| Polimento visual, responsividade, contraste WCAG, dark mode, clareza de mapas/gráficos, estados `"Dados indisponíveis"` | `ui-ux-aesthetic-specialist` | `pits-ui-aesthetic-craft` + `pits-scientific-guardrails` | `.agents/prompts/auditoria-estetica-ui.md` | Auditoria em múltiplos viewports, zero regressão visual/A11y, build verde |
| Avaliação de bibliotecas, padrões de arquitetura, simulações numéricas/Web Workers, referências GitHub/HN/fóruns | `github-forum-research-scout` | `pits-github-forum-scouting` | `.agents/prompts/pesquisa-github-foruns.md` | URLs primárias verificadas, avaliação licença/risco, registro em `.agents/REFERENCES.md` e `cerebro/03-Engenharia-Simulacao/` |
| Revisão de PR, pré-release, validação independente pós-edição, regressão de UI, dados ou cofre `cerebro/` | `qa-verification-guardian` | `pits-qa-release-gate` + `pits-scientific-guardrails` | `.agents/prompts/gate-qa-e-release.md` | Relatório `APROVADO`/`REPROVADO` com saídas literais (incluindo `cerebro_sync.py --check` quando aplicável) |
| Saúde do proxy MapBiomas, headers `vercel.json`, segredos, integridade SHA-256 em `data/MANIFEST.json`, frescor IBGE/INMET | `prod-ops-security-steward` | `pits-ops-security-data-steward` + `pits-scientific-guardrails` | `.agents/prompts/operacao-producao-e-seguranca.md` | Checklist de segurança, `/api/proxy/health`, `python scripts/verify_data.py` e build verdes |
| Demanda ambígua, incidente transversal ou coordenação multi-agente | `tech-lead-orchestrator` | `pits-scientific-guardrails` + leitura dos papéis acionados | `.agents/prompts/triage-e-roteamento.md` | Plano com donos disjuntos por arquivo e handoffs explícitos |

---

## 4. Regras de Escalonamento e Condições de Parada

- **Violação de invariante científica ou institucional:** Parada imediata e correção antes de qualquer avanço. Nunca enfraqueça testes em `src/test/guardrails*.test.ts`.
- **Ambiguidade metodológica em equações:** Não improvise constantes ou heurísticas. Se envolver o modelo de Hidrogênio, registre em `docs/DUVIDAS_H2.md`; para demais módulos, devolva ao `tech-lead-orchestrator` com referência a `docs/MODELO.md`, `docs/MODELO_BIOENERGIA.md` ou `docs/SENSIBILIDADE_IPSE.md`.
- **Indisponibilidade persistente de fonte oficial externa:** Somente após tentar 2 rotas distintas (ex.: API direta + download via script/SIDRA), documente o passo a passo manual em `docs/PENDENCIAS_MANUAIS.md` mantendo os campos afetados em `null` / `"Dados indisponíveis"`.
- **Segredos ou credenciais ausentes/expostos:** Qualquer suspeita de exposição de `MAPBIOMAS_EMAIL`/`MAPBIOMAS_PASSWORD` no frontend ou de `VITE_MAPBIOMAS_*` é incidente severo tratado imediatamente pelo `prod-ops-security-steward`.

---

## 5. Catálogo de Artefatos da Equipe

- **Constituição raiz:** `AGENTS.md`
- **Cofre Cognitivo Obsidian:** `cerebro/` (sincronizado e auditado por `scripts/cerebro_sync.py`)
  - `cerebro/00-Painel-Central/` (`00-Home-Super-Cerebro.md`, `Mapa-Cognitivo-PITS.canvas`, `Base-Literatura.base`, `Funil-Evolucao-PITS.base`, `Catalogo-Parametros.base`)
  - `cerebro/01-Literatura/` (`LIT-*.md`)
  - `cerebro/02-Dominios-Cientificos/` (5 MOCs de domínio)
  - `cerebro/03-Engenharia-Simulacao/` (2 MOCs técnicos)
  - `cerebro/04-Laboratorio-Evolucao/` (`EVO-*.md`)
  - `cerebro/05-Memoria-da-Equipe/` (`Inventario-Sincronizado-PITS.md`, `Curriculo-Continuo-e-Lacunas.md`, `Diario-de-Aprendizado/`)
  - `cerebro/06-Parametros-Candidatos/` (`PARAM-*.md`)
  - `cerebro/99-Templates/` (4 templates Obsidian)
- **Papéis (`.agents/roles/` — 11 papéis):**
  - *Núcleo Coordenador:*
    - `.agents/roles/super-cerebro-orchestrator.md`
    - `.agents/roles/tech-lead-orchestrator.md`
  - *Ala Científica:*
    - `.agents/roles/curador-literatura-cientifica.md`
    - `.agents/roles/cientista-bioenergia-biogas.md`
    - `.agents/roles/cientista-hidrogenio-termoquimica.md`
    - `.agents/roles/cientista-territorial-caatinga.md`
  - *Ala de Engenharia, UI, Pesquisa Técnica, QA e Operação:*
    - `.agents/roles/fullstack-scientific-engineer.md`
    - `.agents/roles/ui-ux-aesthetic-specialist.md`
    - `.agents/roles/github-forum-research-scout.md`
    - `.agents/roles/qa-verification-guardian.md`
    - `.agents/roles/prod-ops-security-steward.md`
- **Habilidades (`.agents/skills/` — 8 skills):**
  - `.agents/skills/pits-scientific-guardrails/SKILL.md` *(existente, somente leitura)*
  - `.agents/skills/pits-super-cerebro-obsidian/SKILL.md`
  - `.agents/skills/pits-scientific-research-council/SKILL.md`
  - `.agents/skills/pits-fullstack-engineering/SKILL.md`
  - `.agents/skills/pits-ui-aesthetic-craft/SKILL.md`
  - `.agents/skills/pits-github-forum-scouting/SKILL.md`
  - `.agents/skills/pits-qa-release-gate/SKILL.md`
  - `.agents/skills/pits-ops-security-data-steward/SKILL.md`
- **Playbooks (`.agents/prompts/` — 10 playbooks):**
  - `.agents/prompts/ciclo-autonomo-plataforma.md`
  - `.agents/prompts/ciclo-aprendizado-super-cerebro.md`
  - `.agents/prompts/curadoria-literatura-e-modelagem.md`
  - `.agents/prompts/homologacao-proposta-para-codigo.md`
  - `.agents/prompts/triage-e-roteamento.md`
  - `.agents/prompts/implementacao-fullstack-cientifica.md`
  - `.agents/prompts/auditoria-estetica-ui.md`
  - `.agents/prompts/pesquisa-github-foruns.md`
  - `.agents/prompts/gate-qa-e-release.md`
  - `.agents/prompts/operacao-producao-e-seguranca.md`
- **Referências verificadas:** `.agents/REFERENCES.md`
