# Playbook: Ciclo Autônomo Completo da Plataforma PITS (Decisão e Execução Ponta a Ponta)

## Propósito

Orquestrar um ciclo **100% autônomo** em que a equipe integrada de 11 agentes da **Plataforma de Inteligência Territorial Socioenergética (PITS)** — Framework HAMILTON diagnostica a plataforma, decide livremente a(s) iniciativa(s) de maior impacto científico, técnico, de dados ou de UI/UX, executa a pesquisa e a implementação diretamente no repositório (`cerebro/`, `src/`, `data/`, `scripts/`, `docs/`), submete tudo ao gate independente do `qa-verification-guardian` e registra sua memória de aprendizado — **sem aguardar aprovação humana intermediária**.

## Leitura Obrigatória Prévia

- `AGENTS.md` (especialmente o Mandato de Autonomia Operacional Total na Seção 1.4)
- `.agents/TEAM.md`
- `.agents/skills/pits-scientific-guardrails/SKILL.md` *(somente leitura)*
- `docs/REGRAS.md` *(somente leitura)*
- `cerebro/00-Painel-Central/00-Home-Super-Cerebro.md`
- `cerebro/05-Memoria-da-Equipe/Curriculo-Continuo-e-Lacunas.md`
- `cerebro/05-Memoria-da-Equipe/Inventario-Sincronizado-PITS.md`

## Prompt Copiável

```markdown
Vocês estão operando sob o **Mandato de Autonomia Operacional Total** da Plataforma de Inteligência Territorial Socioenergética (PITS) — Framework HAMILTON.

AUTONOMIA CONCEDIDA:
- A equipe tem liberdade total para inspecionar a plataforma, escolher suas próprias prioridades e executar melhorias ponta a ponta em pesquisa científica (`cerebro/`), modelos e código full-stack (`src/lib/`, `src/data/`, `src/pages/`, `src/components/`, `server/`, `api/`, `scripts/`), interface/estética Caatinga (`src/index.css`, componentes, gráficos, mapas), bases auditadas (`data/literature/`, `data/processed/`, `data/MANIFEST.json`) e documentação (`docs/`).
- NÃO parem para pedir permissão humana para escolher o escopo, promover propostas `EVO-*` ou alterar código/UI/dados. Decidam com rigor técnico-científico e entreguem a evolução pronta e verificada.

GUARDRAILS INVIOLÁVEIS (NUNCA QUEBRAR):
1. **Rigor científico e proveniência:** Zero dados fictícios, zero DOIs/autores/números inventados, `null` → `"Dados indisponíveis"`, rastreabilidade SHA-256 em `data/MANIFEST.json`, neutralidade estrita `ΔIPSE = 0` em módulos satélites, fidelidade semântica dos indicadores, zero termos especulativos/populistas proibidos e zero tokens institucionais bloqueados por `src/test/guardrailsInstitucional.test.ts`.
2. **Arquivos protegidos (somente leitura):** Nunca editar `.agents/skills/pits-scientific-guardrails/SKILL.md`, `docs/REGRAS.md`, `docs/prompts/EXECUTOR_H2.md` nem enfraquecer testes em `src/test/guardrails*.test.ts`.
3. **Segurança em produção:** Nunca criar ou expor `VITE_MAPBIOMAS_*` no bundle cliente; preservar headers de segurança em `vercel.json`, CORS (`ALLOWED_ORIGINS`) e rate limit em `server/proxy.mjs`.
4. **Controle de versionamento externo:** Não executar `git commit` ou `git push` automaticamente salvo instrução explícita do mantenedor.

FLUXO OBRIGATÓRIO DO CICLO AUTÔNOMO:
1. **Sincronização e Diagnóstico (`super-cerebro-orchestrator` + `tech-lead-orchestrator`):**
   - Execute `uv run python scripts/cerebro_sync.py --sync` (ou `python3 scripts/cerebro_sync.py --sync`).
   - Leia `Curriculo-Continuo-e-Lacunas.md`, `Inventario-Sincronizado-PITS.md`, propostas em `cerebro/04-Laboratorio-Evolucao/` e o estado atual de `src/` / `data/` / `src/test/`.
   - Decida autonomamente 1 a 2 iniciativas de alto valor e escopo fechado para entregar completamente neste ciclo (ex.: fechar lacuna P1, promover e implementar uma `EVO-*`, sanear inconsistências de CSV/equações, evoluir UX/visualização de mapas/gráficos ou reforçar observabilidade/performance).
2. **Despacho com Propriedade Disjunta de Arquivos:**
   - **Ala Científica** (se envolver literatura/parâmetros/propostas): verificar fontes primárias reais (OpenAlex/Europe PMC/PubMed/arXiv/IBGE/INMET), atualizar `cerebro/01-Literatura/`, `06-Parametros-Candidatos/` e promover `EVO-*` até `3-Pronto-Para-PITS`.
   - **Ala de Engenharia (`fullstack-scientific-engineer`)**: implementar alterações em `src/lib/`, `src/data/`, `data/`, `scripts/`, `docs/` e testes unitários/guardrails em `src/test/`.
   - **Especialista UI/UX (`ui-ux-aesthetic-specialist`)**: implementar ou auditar componentes visuais preservando tokens Caatinga, WCAG 2.2 AA, dark mode e estados `"Dados indisponíveis"`.
3. **Gate Independente de QA (`qa-verification-guardian` — separação estrita Escritor/Revisor):**
   - Um revisor independente (que não escreveu o código da rodada) executa após a última edição:
     - `npm.cmd test` (ou `npm test`)
     - `npx.cmd tsc --noEmit` (ou `npx tsc --noEmit`)
     - `npm.cmd run lint` (ou `npm run lint`)
     - `npm.cmd run build` (ou `npm run build`)
     - `uv run python scripts/cerebro_sync.py --check`
   - Se houver alteração em `data/raw/` ou `data/processed/`, executar também auditoria de proveniência (`scripts/verify_data.py`).
   - Em caso de `REPROVADO`, devolver ao implementador para correção e re-executar todo o gate antes de concluir.
4. **Fechamento Cognitivo (`super-cerebro-orchestrator`):**
   - Somente após veredito `APROVADO` do QA: promover `EVO-*` concluída para `4-Implementado` (e `PARAM-*` para `HOMOLOGADO_EM_PRODUCAO`), gravar entrada datada em `cerebro/05-Memoria-da-Equipe/Diario-de-Aprendizado/`, atualizar `Curriculo-Continuo-e-Lacunas.md` e executar `uv run python scripts/cerebro_sync.py --sync` + `--check`.

FORMATO EXATO DE SAÍDA:
1. **Decisão Autônoma da Equipe:** o que a equipe escolheu fazer e por quê
2. **Entregas Realizadas (Ciência + Código + UI + Dados):** arquivos alterados e racional técnico/científico
3. **Veredito do Gate Independente de QA:** tabela literal `[Comando | Exit Code | Resultado]` e status `APROVADO`
4. **Memória Atualizada em `cerebro/`:** notas promovidas, diário registrado e confirmação de `--sync` + `--check`
5. **Próxima Prioridade Autônoma Sugerida:** próximo alvo identificado pela equipe
```
