---
name: pits-ui-aesthetic-craft
description: Governs visual craft, Caatinga design tokens, WCAG 2.2 AA accessibility, responsive layouts, Leaflet/Recharts clarity, and unavailable-data states in PITS. Use when building or auditing React pages, components, dark mode, CSS tokens, charts, maps, or PDF/visual exports.
---

# PITS UI & Aesthetic Craft Skill

Habilidade especializada para manter consistência estética, clareza científica e acessibilidade na **Plataforma de Inteligência Territorial Socioenergética (PITS)**, alinhada a `.agents/skills/pits-scientific-guardrails/SKILL.md` e às referências em `.agents/REFERENCES.md` (`vercel-labs/agent-skills`, `jakubkrehel/skills`, `Lombiq/Tailwind-Agent-Skills`).

## 1. Sistema de Design Caatinga (Fonte da Verdade)

Antes de criar classes ou cores avulsas, consulte `tailwind.config.ts` e `src/index.css`:

- **Tokens HSL semânticos:** `--background` (`#F5F0E8` areia no claro), `--foreground` (`#2C2416`), `--primary` (`#8B5E3C` ocre-caatinga), `--secondary` (`#4A7C59` verde-caatinga), `--accent` (`#D4A843` amarelo-seco), `--hydro` (`#2E6B8A` azul hídrico), `--success`, `--destructive`, `--gauge-red`, `--gauge-yellow`, `--gauge-green`.
- **Utilitários oficiais PITS:** Reutilize `.pits-card`, `.pits-metric`, `.pits-label`, `.pits-section-title`, `.pits-badge`, `.pits-badge-success`, `.pits-badge-destructive`, `.pits-badge-warning`, `.pits-badge-hydro`, `.pits-block` e `.pits-reveal`.
- **Contraste em textos amarelos:** Nunca aplique `text-accent` diretamente sobre fundo claro; use `.text-accent-readable` (`hsl(42 80% 28%)` no claro / `hsl(42 70% 62%)` no escuro) para garantir contraste mínimo 4.5:1.

## 2. Regras de Estética, Acessibilidade e Performance

1. **Hierarquia Numérica e Clareza Territorial:**
   - Utilize `tabular-nums` em tabelas comparativas (`src/pages/Comparador.tsx`), indicadores municipais e faixas Conservador / Típico / Otimista (`src/components/H2SimuladorCard.tsx`).
   - Preserve sempre a exibição de unidade, ano e fonte via `src/components/FonteInfo.tsx` sem truncar rótulos críticos como cobertura arbórea versus vegetação nativa.
2. **Modo Claro, Modo Escuro e Mapas:**
   - Em `src/index.css`, o modo `.dark` inverte tiles do Leaflet e adapta `.leaflet-popup-content-wrapper` e `.leaflet-tooltip`. Ao ajustar `src/components/MapaCaatinga.tsx`, valide legibilidade de marcadores, legendas e polígonos nos dois temas.
   - Em gráficos (`src/components/MapBiomasChart.tsx`, `src/components/MatrizQuadrantes.tsx`, `src/components/charts/PitsCharts.tsx`), assegure tooltips legíveis, eixos com unidades explícitas e paletas distinguíveis.
3. **Acessibilidade e Movimento:**
   - Preserve navegação por teclado e anel de foco (`ring`), contraste WCAG 2.2 AA e evite esconder conteúdo essencial apenas sob `:hover` em telas touch (`.pits-reveal` mantém o texto legível em desktop e mobile).
   - Respeite `prefers-reduced-motion` em animações e transições (como `gauge-fill` em `tailwind.config.ts` e `src/components/IPSEGauge.tsx`).
4. **Estados Extremos e `"Dados indisponíveis"` (Padrão Break / Stress-Test):**
   - Teste explicitamente 4 estados em cada componente alterado: (a) dados completos, (b) carregamento (`Skeleton` sem salto de layout), (c) erro de rede/proxy e (d) valor `null` exibindo `"Dados indisponíveis"` com clareza visual — nunca substitua por `0` nem esconda falhas silenciosamente.
5. **Viewports e Impressão/PDF:**
   - Verifique larguras mobile (`375px`), tablet (`768px`) e desktop (`1280px+`) garantindo zero overflow horizontal em `src/components/AppLayout.tsx` e `src/components/AppSidebar.tsx`.
   - Ao ajustar `src/pages/Relatorios.tsx` ou `src/lib/generatePDF.ts`, confirme que textos, tabelas e avisos de transparência permanecem íntegros na exportação.

## 3. Verificação Obrigatória Pós-Edição Visual

Execute após qualquer alteração visual:
- `npm test` (garantindo que `src/test/uiIntegration.test.tsx` e os guardrails continuam verdes)
- `npx tsc --noEmit`
- `npm run lint`
- `npm run build`
