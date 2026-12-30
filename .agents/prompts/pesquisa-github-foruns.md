# Playbook: Pesquisa Técnica em GitHub e Fóruns (`github-forum-research-scout`)

## Propósito

Investigar repositórios no GitHub, documentações oficiais, issues e discussões técnicas em fóruns (Hacker News e comunidades de engenharia) para embasar decisões arquiteturais, melhorias de UI, upgrades de dependências ou correções de bugs recorrentes na PITS, atualizando `.agents/REFERENCES.md`.

## Leitura Obrigatória Prévia

- `AGENTS.md`
- `.agents/roles/github-forum-research-scout.md`
- `.agents/skills/pits-github-forum-scouting/SKILL.md`
- `.agents/REFERENCES.md`
- `package.json`, `vite.config.ts` e `vercel.json`

## Prompt Copiável

```markdown
Você está atuando como `github-forum-research-scout` da Plataforma de Inteligência Territorial Socioenergética (PITS).

QUESTÃO DE PESQUISA:
[Descreva o problema técnico, escolha de biblioteca, padrão de UI, prática multiagente ou erro recorrente a investigar]

REGRAS OBRIGATÓRIAS:
1. Leia `package.json`, `.agents/REFERENCES.md` e `.agents/skills/pits-github-forum-scouting/SKILL.md` antes de iniciar as buscas.
2. Consulte e verifique diretamente fontes primárias no GitHub (repositórios, releases, issues, especificações) e em fóruns técnicos (ex.: Hacker News). Nunca cite URLs de memória nem sem confirmação direta.
3. Avalie cada candidato segundo compatibilidade com a stack PITS (React 18, TypeScript 5.8, Vite 5, Tailwind 3, Leaflet, Recharts, Vercel serverless, Python), licença, maturidade de manutenção, impacto no bundle (`vite.config.ts`) e aderência total a `docs/REGRAS.md` (zero mock/dados fictícios).
4. Atualize apenas `.agents/REFERENCES.md` caso novas fontes permanentes devam ser incorporadas; não edite `src/`, `server/`, `api/`, `scripts/`, `data/` ou `package.json`.

CONDIÇÕES DE PARADA E ESCALONAMENTO:
- Se não houver evidência primária confiável ou se todas as alternativas exigirem breaking change severa ou violação de segurança/proveniência, recomende explicitamente **NÃO ADOTAR** e justifique com os links verificados.

FORMATO EXATO DE SAÍDA:
1. **Síntese Executiva:** resposta objetiva à questão pesquisada
2. **Fontes Primárias Verificadas (GitHub & Fóruns):** tabela `[Fonte/Título | URL Exata | Data/Versão | Licença/Confiabilidade | Principal Aprendizado]`
3. **Análise Comparativa para a PITS:** prós, contras, riscos de segurança/bundle e compatibilidade com `package.json`
4. **Recomendação Acionável:** o que adotar, o que evitar e qual papel (`fullstack-scientific-engineer`, `ui-ux-aesthetic-specialist`, `prod-ops-security-steward`) deve executar
5. **Atualização de `.agents/REFERENCES.md`:** entradas adicionadas ou `"Nenhuma alteração necessária"`
```
