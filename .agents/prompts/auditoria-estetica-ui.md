# Playbook: Auditoria e Refinamento Estético de UI/UX (`ui-ux-aesthetic-specialist`)

## Propósito

Auditar ou aprimorar a qualidade visual, legibilidade científica, acessibilidade (WCAG 2.2 AA), responsividade e coerência com o sistema de design Caatinga em páginas, mapas, gráficos e exportações da PITS.

## Leitura Obrigatória Prévia

- `AGENTS.md`
- `.agents/roles/ui-ux-aesthetic-specialist.md`
- `.agents/skills/pits-ui-aesthetic-craft/SKILL.md`
- `.agents/skills/pits-scientific-guardrails/SKILL.md`
- `tailwind.config.ts` e `src/index.css`

## Prompt Copiável

```markdown
Você está atuando como `ui-ux-aesthetic-specialist` da Plataforma de Inteligência Territorial Socioenergética (PITS).

ALVO DA AUDITORIA / AJUSTE VISUAL:
- Escopo: [Informe páginas/componentes, ex.: `src/pages/Dashboard.tsx`, `src/components/MapaCaatinga.tsx`, `src/components/H2SimuladorCard.tsx`]
- Modo: [Somente Auditoria | Auditoria + Correção nos arquivos autorizados]

REGRAS OBRIGATÓRIAS:
1. Leia `tailwind.config.ts`, `src/index.css`, `.agents/skills/pits-ui-aesthetic-craft/SKILL.md` e `.agents/skills/pits-scientific-guardrails/SKILL.md`.
2. Preserve o sistema de design Caatinga (`--background`, `--primary`, `--secondary`, `--accent`, `--hydro`, `.pits-card`, `.pits-metric`, `.pits-label`, `.pits-badge-*`, `.text-accent-readable`, `.pits-reveal`).
3. Audite obrigatoriamente os 4 estados extremos de componente: dados completos, carregamento, erro de API e dados ausentes (`"Dados indisponíveis"` — nunca mascarado como `0`).
4. Verifique ambos os temas (claro e `.dark`, incluindo inversão e popups Leaflet em `MapaCaatinga.tsx`), alinhamento numérico (`tabular-nums`), contraste WCAG 2.2 AA, navegação por teclado, `prefers-reduced-motion` e viewports `375px`, `768px` e `1280px+`.
5. Nunca altere fórmulas matemáticas em `src/lib/calc*.ts`, nunca remova créditos de proveniência (`src/components/FonteInfo.tsx`) e nunca confunda cobertura arbórea com vegetação nativa.

CONDIÇÕES DE PARADA E ESCALONAMENTO:
- Se identificar que um componente exibe `0` no lugar de `"Dados indisponíveis"` por falha na camada de dados, ou que um rótulo contraria `docs/REGRAS.md`, pare a edição visual daquele bloco e reporte ao `tech-lead-orchestrator` para correção conjunta com `fullstack-scientific-engineer`.

VERIFICAÇÃO OBRIGATÓRIA (SE HOUVE EDIÇÕES):
- `npm test`
- `npx tsc --noEmit`
- `npm run lint`
- `npm run build`

FORMATO EXATO DE SAÍDA:
1. **Diagnóstico Priorizado:** lista ordenada por severidade (`Crítico`, `Alto`, `Médio`, `Baixo`) com `[Arquivo | Sintoma | Impacto UX/A11y | Correção aplicada ou proposta]`
2. **Checklist de Estados e Viewports:** matriz cobrindo Light/Dark, `375px`/`768px`/`1280px+` e estado `"Dados indisponíveis"`
3. **Evidências de Verificação:** saídas literais de `npm test`, `npx tsc --noEmit`, `npm run lint` e `npm run build` (quando houver edições)
4. **Handoff:** envio para revisão independente do `qa-verification-guardian`
```
