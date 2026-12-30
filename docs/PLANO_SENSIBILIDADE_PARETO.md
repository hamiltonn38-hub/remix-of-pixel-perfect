# Plano de Implementação — Sensibilidade Global (OCDE/JRC) & Fronteira de Pareto
**Plataforma de Inteligência Territorial Socioenergética (PITS)**  
*Passo 2 do roadmap de evolução científica: robustez estatística do IPSE para publicação e otimização multiobjetivo de portfólios territoriais.*

---

## Princípios de Rigor
1. **Reprodutibilidade Determinística:** toda simulação Monte Carlo / Sobol utiliza semente fixa (*PRNG Mulberry32* em TypeScript; `random.Random(42)` em Python), garantindo resultados 100% reproduzíveis em auditorias e testes.
2. **Metodologia OCDE/JRC (2008):** perturbação dos pesos do IVS no simplex ($\sum w_k = 1$, distribuição Dirichlet simétrica) e variação conjunta dos parâmetros biofísicos ($Y_i, f_i, \text{PCI}, \eta$) dentro das faixas oficiais da literatura, avaliando correlação de Spearman ($\rho$), Kendall ($\tau$), intervalo de postos `[P5, P95]` e estabilidade de quadrantes.
3. **Neutralidade no IPSE ($\Delta\text{IPSE} = 0$):** análises de sensibilidade e fronteira de Pareto nunca alteram os dados oficiais de `municipiosReais`.
4. **Pareto Fisicamente Acoplado:** a otimização multiobjetivo avalia portfólios diretamente sobre o motor real [calcSimulador.ts](../src/lib/calcSimulador.ts), sem aproximações fictícias.

---

## Bloco S1 — Motor Estatístico, Fronteira de Pareto, Auditoria Python & Testes (Etapa S1)
- [x] `src/lib/calcSensibilidade.ts`: motor puro determinístico contendo:
  - `calcRobustezRankingMC(...)`: Monte Carlo OCDE/JRC (Dirichlet pesos IVS + incerteza PEL/seca) com postos `[P5, Mediano, P95]`, estabilidade de quadrante, Spearman $\rho$ e Kendall $\tau$.
  - `calcSensibilidadeSobolIPSE(...)`: índices de sensibilidade baseados em variância (Saltelli/Sobol $S_i$ e $S_{Ti}$) sobre as 4 carências do IVS e parâmetros do PEL.
  - `calcFronteiraParetoSimulador(...)`: extração exata da Fronteira de Pareto não-dominada maximizando ganho bioenergético ($\Delta\text{PEL}$ em MWh/ano) e redução de vulnerabilidade ($-\Delta\text{IVS}$) sob restrição de esforço/orçamento.
- [x] `scripts/audit/sensitivity_analysis.py`: atualização integral do script legado (corrigindo a 4ª dimensão de energia elétrica para `prop_carencia_renda` do Censo 2022 em todos os 10 municípios, executando 5.000 iterações Monte Carlo nas duas lentes e gerando o relatório científico `docs/SENSIBILIDADE_IPSE.md`).
- [x] `src/test/calcSensibilidade.test.ts`: testes unitários e invariantes matemáticos (determinismo, limites de postos, não-dominância estrita de Pareto, $\Delta\text{IPSE} = 0$).

## Bloco S2 — Painéis Interativos na Plataforma (`IPSEPage` & `Simulador`) (Etapa S2)
- [x] `src/components/ipse/RobustezRankingCard.tsx`: visualização interativa em `IPSEPage.tsx` mostrando intervalos de posto `[P5, P95]`, estabilidade de quadrante, correlação Spearman/Kendall e decomposição de sensibilidade (Sobol) por parâmetro.
- [x] `src/components/simulador/ParetoOtimizadorCard.tsx`: componente interativo em `Simulador.tsx` exibindo o gráfico de dispersão da Fronteira de Pareto ($\Delta\text{PEL}$ vs. $-\Delta\text{IVS}$) com botão **"Aplicar Portfólio nos Sliders"** (Equilibrado / Máx. Energia / Máx. Inclusão Social).
- [x] Testes de integração UI (`src/test/uiIntegration.test.tsx`) e verificação final (`npm test`, `npx tsc --noEmit`, `npm run build`).
