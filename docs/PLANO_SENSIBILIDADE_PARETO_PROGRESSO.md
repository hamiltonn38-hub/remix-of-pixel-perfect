# Progresso de Implementação — Sensibilidade Global & Fronteira de Pareto
**Plataforma de Inteligência Territorial Socioenergética (PITS)**

- [x] **S1: Motor Estatístico, Fronteira de Pareto, Auditoria Python & Testes**
  - [x] Criação do motor puro `src/lib/calcSensibilidade.ts` (Monte Carlo OCDE/JRC, Sobol/Saltelli e Pareto)
  - [x] Atualização de `scripts/audit/sensitivity_analysis.py` (10 municípios, 5.000 iterações) e geração de `docs/SENSIBILIDADE_IPSE.md`
  - [x] Criação e aprovação de `src/test/calcSensibilidade.test.ts`
  - [x] Aprovação completa em `npm test`, `npx tsc --noEmit` e `npm run build`

- [x] **S2: Painéis Interativos em `IPSEPage` e `Simulador`**
  - [x] Criação de `src/components/ipse/RobustezRankingCard.tsx` integrado em `src/pages/IPSEPage.tsx`
  - [x] Criação de `src/components/simulador/ParetoOtimizadorCard.tsx` integrado em `src/pages/Simulador.tsx`
  - [x] Testes de integração UI e verificação final
