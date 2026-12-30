---
title: "EVO-002 — Propagação de Incerteza Monte Carlo e Sensibilidade Global (Sobol/Jansen) nas Camadas Satélites de Bioenergia e H₂"
tipo_nota: evolucao
id_evolucao: "EVO-002"
dominio: simulacao_engenharia
estagio: "4-Implementado"
prioridade: 2
impacto_plataforma: alto
delta_ipse_zero: true
respeita_guardrails: true
arquivos_alvo:
  - "src/lib/calcSensibilidade.ts"
  - "src/components/bioenergia/IncertezaSateliteCard.tsx"
  - "src/components/bioenergia/BiogasPanel.tsx"
  - "src/components/H2SimuladorCard.tsx"
  - "src/test/calcSensibilidade.test.ts"
data_criacao: 2026-12-29
agente_proponente: super-cerebro-orchestrator
tags:
  - cerebro
  - evolucao
  - dominio/simulacao
---

# EVO-002 — Propagação de Incerteza Monte Carlo e Sensibilidade Global (Sobol/Jansen) nas Camadas Satélites de Bioenergia e $\text{H}_2$

Navegação: [[00-Home-Super-Cerebro]] | [[Funil-Evolucao-PITS.base]] | [[Metodos-Numericos-e-Simulacao-Web-Python]] | [[Arquitetura-PITS-React-Vite-Guardrails]]

> [!important] Verificação de Guardrails PITS
> - Preserva $\Delta\text{IPSE} = 0$ para módulos satélites? `sim` — reutiliza o gerador determinístico `createMulberry32(seed)` em modo somente-leitura sobre `calcSimulacaoBiogas`, `calcRotaA` e `calcRotaB`, sem mutar `municipiosReais` nem alterar `calcIPSE`.
> - Mantém política zero dados fictícios (`null` $\rightarrow$ `"Dados indisponíveis"`)? `sim` — entradas municipais ausentes interrompem a simulação retornando `null`; apenas fatores com faixa `CONFIRMADO` nos CSVs oficiais participam da amostragem.
> - Exige atualização de `data/MANIFEST.json` ou CSV de literatura antes de entrar em `src/`? `não` para os parâmetros já confirmados, mas recomenda reconciliar previamente a condição de referência de $\rho_{\text{CH}_4}$ identificada no Ciclo C1.

## 1. Problema Científico ou Técnico

Atualmente, `src/lib/calcSensibilidade.ts` executa análise Monte Carlo ($N = 5.000$) e decomposição de variância de Sobol/Jansen ($S_1, S_T$) exclusivamente para o núcleo `IPSE` (`docs/SENSIBILIDADE_IPSE.md`), enquanto os módulos satélites `src/lib/calcBioenergia.ts` e `src/lib/calcH2.ts` calculam as faixas **Conservador / Típico / Otimista** por combinação determinística de extremos (*corner bounds*: todos os fatores simultaneamente no mínimo ou todos no máximo). A combinação simultânea de extremos superestima a largura probabilística real dos intervalos `[P5, P95]` e não quantifica qual fator ($f_{\text{coleta}}$, $\text{BMP}_{\text{palma}}$, $y_{\text{mol, BSR}}$, $\text{loss}_{\text{PSA}}$, $f_i$ ou $Y_i$) domina a variância de geração bioenergética e de $\text{H}_2$ em cada município.

## 2. Hipótese e Fundamentação

### 2.1. Evidências de Literatura e Parâmetros Vinculados

- Delineamento matricial radial $N(k+2)$ e estimador não-negativo de Jansen para $S_{Ti}$: [[LIT-2009-Saltelli-Sensibilidade-Global-Variancia-Indice-Total]].
- Dispersão experimental interlaboratorial em digestão anaeróbia: [[LIT-2011-Raposo-Estudo-Interlaboratorial-BMP-Cinetica]] e [[PARAM-Biogas-Constante-Cinetica-Primeira-Ordem]].
- Heterogeneidade espacial assimétrica da biomassa aérea da Caatinga ($9\text{–}61\text{ Mg/ha}$, típico $39\text{ Mg/ha}$): [[LIT-2020-Castanho-Biomassa-Aerea-Heterogeneidade-Caatinga]] e [[PARAM-Caatinga-Estoque-Biomassa-Aerea-Fitofisionomias]].
- Intervalo operacional de reforma a vapor de biogás ($0{,}14\text{–}0{,}19\text{ kg H}_2\text{/Nm}^3$): [[LIT-2025-Singh-Reforma-Vapor-Seca-Biogas-H2]] e [[PARAM-H2-Rendimento-Especifico-BSR-Biogas]].

### 2.2. Formulação Algorítmica Proposta

1. **Distribuição Triangular Truncada sobre Faixas Auditadas $[a_i, c_i, b_i]$:**
   Para cada parâmetro confirmado com tripla monótona `min` ($a_i$) $\le$ `tipico` ($c_i$) $\le$ `max` ($b_i$), amostrar via inversão analítica exata sobre $u \sim \text{Mulberry32}(\text{seed}) \in (0, 1)$:
   $$X_i(u) = \begin{cases} a_i + \sqrt{u\,(b_i - a_i)(c_i - a_i)}, & u < \dfrac{c_i - a_i}{b_i - a_i} \\[6pt] b_i - \sqrt{(1 - u)(b_i - a_i)(b_i - c_i)}, & u \ge \dfrac{c_i - a_i}{b_i - a_i} \end{cases}$$
   garantindo suporte compacto estrito $X_i \in [a_i, b_i]$: **nenhuma realização Monte Carlo pode violar tetos termodinâmicos** ($\eta_e + \eta_{\text{th}} \le 0{,}85$, $y_{H2,A} \le 0{,}18\text{ kg/kg}$, $y_{\text{mol},B} \le 4{,}0\text{ mol/mol}$).

2. **Estimadores de Sobol/Jansen para Saídas Satélites $Y \in \{E_{\text{el, biogás}}, m_{H2, A}, m_{H2, B}, Q_{\text{água}}\}$:**
   $$S_i = \frac{\frac{1}{N}\sum_{j=1}^N f(B)_j \left(f(A_B^{(i)})_j - f(A)_j\right)}{\operatorname{Var}(Y)}, \qquad S_{Ti} = \frac{\frac{1}{2N}\sum_{j=1}^N \left(f(A)_j - f(A_B^{(i)})_j\right)^2}{\operatorname{Var}(Y)}$$

3. **Arquitetura de Execução Web Worker:**
   Conforme [[Metodos-Numericos-e-Simulacao-Web-Python]], isolar o laço $N(k+2)$ ($N = 2.048$, $k \le 7 \Rightarrow 18.432$ avaliações leves em $< 15\text{ ms}$) em função pura determinística com opção de execução em Web Worker Vite para não bloquear a *main thread* e mantendo os envelopes determinísticos Conservador/Típico/Otimista visíveis ao lado de `[P5, P50, P95]`. Nenhuma métrica financeira, preço unitário, tempo de retorno ou equivalência populista é introduzida.

## 3. Plano de Validação (Pré-Promoção para `src/`)

- [x] Verificado que a inversão triangular preserva $a_i \le P_5 \le P_{50} \le P_{95} \le b_i$ (monotonicidade estrita).
- [x] Validada convergência determinística de $S_1$ e $S_T$ com semente `42` e cobertura completa em `src/test/calcSensibilidade.test.ts` (`104/104` testes verdes).
- [x] Confirmado que `vite build` preserva o orçamento de `manualChunks` sem adicionar bibliotecas externas ao bundle React (`✓ 2969 modules transformed`).
- [x] Revisão independente pelo `qa-verification-guardian` (`APROVADO`: `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build`, `cerebro_sync.py --check`).

## 4. Critério de Promoção e Impacto

- **Estágio atual:** `4-Implementado` (entregue no [[2026-12-29-Ciclo-Autonomo-01-EVO002-e-Saneamento-C1|Ciclo Autônomo 01]] sob veredito `APROVADO` do `qa-verification-guardian`).
- **Arquivos implementados na PITS:** `src/lib/calcSensibilidade.ts`, `src/components/bioenergia/IncertezaSateliteCard.tsx`, `src/components/bioenergia/BiogasPanel.tsx`, `src/components/H2SimuladorCard.tsx` e `src/test/calcSensibilidade.test.ts`.
