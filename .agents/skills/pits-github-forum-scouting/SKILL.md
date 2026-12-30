---
name: pits-github-forum-scouting
description: Governs evidence-backed scouting of GitHub repositories, releases, issues, Hacker News threads, and technical forums for PITS. Use when researching external patterns, UI/agent practices, library upgrades, dependency pitfalls, or updating .agents/REFERENCES.md.
---

# PITS GitHub & Forum Research Scouting Skill

Habilidade para conduzir pesquisas externas rastreáveis no GitHub e em fóruns técnicos (como Hacker News e discussões de mantenedores) em apoio contínuo à **Plataforma de Inteligência Territorial Socioenergética (PITS)**.

## 1. Quando Acionar

- Avaliação de novas bibliotecas, padrões de design system, otimizações React/Vite/Tailwind ou práticas multiagentes.
- Investigação de bugs sutis ou armadilhas conhecidas em dependências listadas em `package.json` (`leaflet`, `react-leaflet`, `recharts`, `jspdf`, `html2canvas`, `vite-plugin-pwa`, `@tanstack/react-query`, `@vercel/node`).
- Atualizações periódicas de `.agents/REFERENCES.md` para manter a equipe alinhada às melhores práticas verificadas da comunidade.

## 2. Protocolo de Pesquisa em 5 Passos

1. **Ancorar na Stack Real da PITS:** Leia `package.json`, `vite.config.ts`, `vercel.json` e `.agents/REFERENCES.md` antes de pesquisar para evitar recomendações incompatíveis com React 18, Vite 5, Tailwind 3 ou Vercel serverless.
2. **Formular Consultas Precisas:**
   - GitHub: busque repositórios oficiais, changelogs/releases, issues fechadas com reprodução e skills/padrões abertos (`agentskills.io`, `agents.md`).
   - Fóruns: busque relatos reais de produção em Hacker News (`Ask HN`, `Show HN`) e discussões de engenharia focadas em modos de falha, custos, observabilidade e manutenção contínua.
3. **Verificar Fonte Primária Diretamente:**
   - Nunca registre URL de memória ou citada indiretamente sem acessá-la/validá-la.
   - Confirme status de manutenção, licença compatível, impacto em bundle/segurança e se há conflitos com `docs/REGRAS.md` ou `.agents/skills/pits-scientific-guardrails/SKILL.md`.
4. **Filtrar Antipadrões:**
   - Descarte soluções que dependam de dados simulados/mock em produção, exponham chaves no cliente (`VITE_`), aumentem acoplamento sem ganho claro ou introduzam processos burocráticos sem verificação objetiva.
5. **Registrar em `.agents/REFERENCES.md`:**
   - Adicione cada referência aprovada com: URL(s) exata(s), categoria, justificativa específica para a PITS e lista explícita dos arquivos em `.agents/` que aplicam a prática.

## 3. Formato de Entrega do Parecer

- **Pergunta / Demanda investigada**
- **Fontes primárias verificadas** (URL + data/contexto + licença/confiabilidade)
- **Comparativo objetivo** (benefícios, riscos para a stack PITS, esforço de adoção)
- **Recomendação acionável** (o que adotar, o que descartar e qual papel deve executar)
- **Arquivos atualizados** (`.agents/REFERENCES.md`, mantendo `src/` e `package.json` intocados)
