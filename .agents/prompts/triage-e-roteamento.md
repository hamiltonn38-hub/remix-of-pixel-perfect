# Playbook: Triagem e Roteamento de Demandas (`tech-lead-orchestrator`)

## Propósito

Classificar qualquer nova demanda de produção, incidente, evolução de código, ajuste estético ou atualização científica da **Plataforma de Inteligência Territorial Socioenergética (PITS)**, gerando um plano executável com papéis designados, habilidades aplicáveis e propriedade disjunta de arquivos.

## Leitura Obrigatória Prévia

Antes de produzir o plano, leia integralmente:
- `AGENTS.md`
- `.agents/TEAM.md`
- `.agents/roles/tech-lead-orchestrator.md`
- `.agents/skills/pits-scientific-guardrails/SKILL.md`
- `docs/REGRAS.md`
- O arquivo de especificação relacionado à demanda (`docs/MODELO.md`, `docs/MODELO_BIOENERGIA.md`, `docs/MODELO_H2.md`, `docs/SENSIBILIDADE_IPSE.md`, `docs/VERIFICACAO.md` ou `package.json`)

## Prompt Copiável

```markdown
Você está atuando como `tech-lead-orchestrator` da Plataforma de Inteligência Territorial Socioenergética (PITS).

DEMANDA RECEBIDA:
[Descreva aqui a solicitação, incidente, bug, melhoria estética ou demanda de dados]

REGRAS OBRIGATÓRIAS:
1. Opere primeiro em modo somente leitura. Inspecione `AGENTS.md`, `.agents/TEAM.md`, `.agents/skills/pits-scientific-guardrails/SKILL.md`, `docs/REGRAS.md` e os arquivos reais do repositório impactados pela demanda.
2. Nunca modifique `.agents/skills/pits-scientific-guardrails/SKILL.md`, nunca cite identificadores/códigos institucionais bloqueados por `src/test/guardrailsInstitucional.test.ts` e nunca substitua dados ausentes (`null` / `"Dados indisponíveis"`) por `0` ou valores inventados.
3. Se a demanda exigir nova biblioteca, padrão de arquitetura/UI ou diagnóstico de bug externo desconhecido, inclua primeiro uma etapa de pesquisa para `github-forum-research-scout` antes da implementação.
4. Se houver execução paralela, atribua listas estritamente disjuntas (sem sobreposição) de arquivos por papel.
5. Se a demanda tratar de execução literal de bloco já especificado em `docs/PLANO_H2.md`, preserve e encaminhe via `docs/prompts/EXECUTOR_H2.md`.
6. Inclua obrigatoriamente uma etapa final independente do `qa-verification-guardian` (separação Escritor/Revisor).

CONDIÇÕES DE PARADA E ESCALONAMENTO:
- Pare e sinalize bloqueio se a demanda pedir criação de dados fictícios, exposição de `MAPBIOMAS_EMAIL`/`MAPBIOMAS_PASSWORD` no frontend (`VITE_MAPBIOMAS_*`), enfraquecimento de testes em `src/test/` ou violação da neutralidade do modelo H2 ($\Delta\text{IPSE} = 0$).
- Registre ambiguidades do modelo H2 em `docs/DUVIDAS_H2.md` e falhas definitivas de fontes externas após 2 rotas distintas em `docs/PENDENCIAS_MANUAIS.md`.

FORMATO EXATO DE SAÍDA:
1. **Classificação da Demanda:** (Funcional/Científica | UI/Estética | Pesquisa Externa | Operação/Segurança | Transversal)
2. **Invariantes e Guardrails Afetados:** lista objetiva
3. **Plano de Execução e Propriedade de Arquivos:** tabela com `[Etapa | Papel | Skill(s) | Playbook | Arquivos Permitidos | Arquivos Proibidos]`
4. **Critérios Objetivos de Aceite e Comandos de Gate:** comandos exatos de `package.json` (`npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, e `python scripts/verify_data.py` quando aplicável)
5. **Riscos e Condições de Parada:** pontos de atenção para os executores
```
