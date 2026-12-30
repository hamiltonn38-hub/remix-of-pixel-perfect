# Playbook: Homologação de Proposta `3-Pronto-Para-PITS` para Código (`super-cerebro-orchestrator` → `tech-lead-orchestrator`)

## Propósito

Conduzir com segurança a transição de uma proposta científica ou técnica amadurecida no cofre Obsidian (`cerebro/04-Laboratorio-Evolucao/EVO-*.md`, estágio `3-Pronto-Para-PITS`) para implementação real na **Plataforma de Inteligência Territorial Socioenergética (PITS)**, garantindo propriedade disjunta de arquivos, rastreabilidade de proveniência, gate independente de QA e fechamento no estágio `4-Implementado`.

## Leitura Obrigatória Prévia

- `AGENTS.md` e `.agents/TEAM.md`
- `.agents/roles/super-cerebro-orchestrator.md` e `.agents/roles/tech-lead-orchestrator.md`
- `.agents/roles/qa-verification-guardian.md`
- `.agents/skills/pits-super-cerebro-obsidian/SKILL.md`
- `.agents/skills/pits-fullstack-engineering/SKILL.md`
- `.agents/skills/pits-scientific-guardrails/SKILL.md`
- A nota `cerebro/04-Laboratorio-Evolucao/EVO-<NNN>-<Slug>.md` alvo e todas as `LIT-*.md` / `PARAM-*.md` vinculadas

## Prompt Copiável

```markdown
Você está conduzindo a homologação formal da proposta `EVO-<NNN>` do Super Cérebro PITS para código de produção.

PROPOSTA ALVO:
- Nota do cofre: `cerebro/04-Laboratorio-Evolucao/EVO-<NNN>-<Slug>.md`
- Estágio atual verificado: `3-Pronto-Para-PITS`

ETAPA 1 — CONFERÊNCIA DE PRONTIDÃO (`super-cerebro-orchestrator` → `tech-lead-orchestrator`):
1. Confirme que `EVO-<NNN>` possui `respeita_guardrails: true`, `delta_ipse_zero` coerente com o módulo, `arquivos_alvo` explícitos, evidências `LIT-*.md` com DOI real (`https://`) e parâmetros `PARAM-*.md` em `VALIDADO_PRONTO_CSV` (quando alterar CSV/constantes).
2. Confirme que `python3 scripts/cerebro_sync.py --check` retorna código `0` antes de abrir edições em `src/` ou `data/`.
3. Converta a proposta em plano de execução com donos disjuntos:
   - `fullstack-scientific-engineer` (playbook `implementacao-fullstack-cientifica.md`): `src/lib/`, `src/data/`, `data/literature/`, `data/MANIFEST.json`, `scripts/` e testes `src/test/`.
   - `ui-ux-aesthetic-specialist` (playbook `auditoria-estetica-ui.md`), se houver impacto visual: componentes/páginas preservando tokens Caatinga, WCAG 2.2 AA e estado `"Dados indisponíveis"`.
   - `prod-ops-security-steward` (playbook `operacao-producao-e-seguranca.md`), se houver alteração em `data/MANIFEST.json`, `data/raw/`, proxy ou `vercel.json`.
   - Nota: se envolver bloco já especificado em `docs/PLANO_H2.md`, preserve e encaminhe via `docs/prompts/EXECUTOR_H2.md`.

ETAPA 2 — IMPLEMENTAÇÃO DISCIPLINADA (Ala de Engenharia):
1. Adicione testes unitários e de guardrail em `src/test/` validando conservação física, monotonicidade, casos `null` e ausência de termos/tokens proibidos.
2. Nunca enfraqueça `src/test/guardrails*.test.ts` nem altere `.agents/skills/pits-scientific-guardrails/SKILL.md`.
3. Se novos dados oficiais ou parâmetros entrarem em `data/literature/*.csv` ou `data/processed/`, atualize `data/MANIFEST.json` e execute `python scripts/verify_data.py`.

ETAPA 3 — GATE INDEPENDENTE (`qa-verification-guardian`):
1. Execute após a última edição (use `npm.cmd`/`npx.cmd` no Windows se necessário):
   - `npm test`
   - `npx tsc --noEmit`
   - `npm run lint`
   - `npm run build`
   - `python3 scripts/cerebro_sync.py --check`
   - `python scripts/verify_data.py` (quando aplicável a dados/scripts)
2. Somente após veredito **APROVADO** do QA:
   - Atualize `EVO-<NNN>` para `estagio: 4-Implementado` e eventuais `PARAM-*.md` para `status_pits: HOMOLOGADO_EM_PRODUCAO`.
   - Registre o fechamento em `cerebro/05-Memoria-da-Equipe/Diario-de-Aprendizado/` e `Curriculo-Continuo-e-Lacunas.md`.
   - Execute `python3 scripts/cerebro_sync.py --sync` e `python3 scripts/cerebro_sync.py --check`.

CONDIÇÕES DE PARADA:
- Qualquer falha de teste, tipagem, lint, build, verificação de dados ou `cerebro_sync.py --check` bloqueia a promoção para `4-Implementado`.

FORMATO EXATO DE SAÍDA:
1. **Decisão de Gate:** `4-Implementado (APROVADO)` ou `RETIDO EM 3-Pronto-Para-PITS (REPROVADO)`
2. **Mapa de Arquivos Alterados por Papel:** `[Papel | Arquivos | Evidência de Propriedade Disjunta]`
3. **Tabela de Comandos e Saídas Literais:** `[Comando | Exit Code | Resultado]`
4. **Atualização do Cofre `cerebro/`:** notas promovidas, diário registrado e confirmação do `--sync` + `--check`
```
