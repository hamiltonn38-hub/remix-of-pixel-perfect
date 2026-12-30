---
title: "Métodos Numéricos e Simulação Web/Python"
tipo_nota: engenharia
dominio: simulacao_engenharia
ultima_atualizacao: 2026-12-29
agente_responsavel: github-forum-research-scout
tags:
  - cerebro
  - engenharia
  - simulacao
---

# Métodos Numéricos e Simulação Web/Python

Navegação: [[00-Home-Super-Cerebro]] | [[Curriculo-Continuo-e-Lacunas]] | [[Arquitetura-PITS-React-Vite-Guardrails]]

## 1. Papel desta Ala na PITS

Esta nota organiza o arsenal matemático-computacional que conecta hipóteses científicas do `cerebro/` a protótipos reproduzíveis em Python (`scripts/`) e simuladores interativos determinísticos no navegador (`src/lib/`).

## 2. Métodos Numéricos Prioritários

### 2.1. Cinética por EDOs e Modelos Analíticos

- **Solução analítica (Gompertz modificado / 1ª ordem):** adequada para prototipação rápida no cliente (Web) de curvas acumuladas de biogás $B(t)$ ao longo do tempo de retenção hidráulica (TRH).
- **Integração Runge-Kutta de 4ª ordem (RK4):** útil em sistemas acoplados (ex.: balanço de massa/temperatura em biodigestores contínuos ou degradação multi-substrato) com verificação de passo $\Delta t$ e conservação de massa.
- **Invariante:** toda simulação dinâmica deve convergir ao balanço estacionário atual (`docs/MODELO_BIOENERGIA.md`) no limite assintótico adequado.

### 2.2. Propagação de Incerteza (Monte Carlo e Sobol/Jansen)

A PITS já implementa em `src/lib/calcSensibilidade.ts`:
- PRNG determinístico `createMulberry32(seed)` retornando valores em $(0, 1)$.
- Amostragem `sampleDirichlet4(rng, alpha)` no simplex ($\sum w_k = 1$).
- Correlações de posto de Spearman (`calcSpearman`) e tau-b de Kendall (`calcKendallTau`).
- Decomposição de variância de Sobol/Jansen ($S_1$ e $S_T$, ver [[Vulnerabilidade-Socioeconomica-e-IPSE]]).

Evolução futura em estudo: propagação correlacionada (cópulas / matriz de covariância) entre $Y_i$ e $\delta_{\text{seca}}$, além de intervalos de confiança por bootstrap nos módulos satélites de biogás e $H_2$.

### 2.3. Execução Assíncrona com Web Workers (Vite / React)

Quando simulações numéricas excederem o orçamento de frame da *main thread* (ex.: $N \ge 10.000$ amostras Monte Carlo ou otimização multiobjetivo em tempo real):
- Isolar o kernel puro (zero dependências DOM/React) em módulo TypeScript dedicado.
- Empacotar via suporte nativo do Vite (`new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })`).
- Manter determinismo via semente explícita e fallback gracioso caso o ambiente de teste `jsdom` não exponha Worker.
- Garantir cancelamento de execuções obsoletas quando o usuário arrasta sliders.

## 3. Ponte Científica em Python (`scripts/`)

| Biblioteca | Uso Adequado no Laboratório PITS | Fronteira de Governança |
| :--- | :--- | :--- |
| **`sympy`** | Dedução simbólica exata de estequiometria ($\text{CH}_m\text{O}_n$), Jacobianos e análise dimensional antes de portar para TypeScript. | Validar unidades e casos-limite simbolicamente. |
| **`pymoo`** | Otimização multiobjetivo (NSGA-II / NSGA-III / MOEA/D) para fronteiras de Pareto (ex.: PEL × IVS × água × emissões). | Preservar restrições físicas explícitas; nunca substituir dado ausente. |
| **`simpy`** | Simulação de eventos discretos (filas de coleta de dejetos, sazonalidade de safra/seca, buffers de biogás). | Exigir replicações independentes com semente fixa e período de aquecimento. |
| **`cantera`** | Cinética e equilíbrio termodinâmico homogêneo/gaseificação para conferir rendimentos de síntese de $H_2$ frente ao teto molecular. | Comparar sempre contra faixas auditadas em `data/literature/h2_parametros.csv`. |

## 4. Critérios de Promoção Python $\rightarrow$ TypeScript (`src/lib/`)

1. **Referência dourada (*golden test*):** exportar vetores de entrada/saída exatos do protótipo Python e travá-los em teste Vitest (`src/test/calc*.test.ts`).
2. **Conservação e monotonicidade:** testar limites físicos ($\text{MCF} \in [0,1]$, $\eta_e + \eta_{\text{th}} \le 0{,}85$, $\Delta\text{IPSE} = 0$, $y_{H2} \le y_{H2}^{max}$).
3. **Sem dependência pesada no bundle:** manter `src/lib/` puro em TypeScript/JS (não inflar chunks de `vite.config.ts`).

## 5. Literatura, Parâmetros e Propostas de Evolução Vinculados (Ciclo Inaugural)

- **Literatura numérica e cinética:** [[LIT-2009-Saltelli-Sensibilidade-Global-Variancia-Indice-Total|Saltelli et al. (2009) — Estimadores Sobol/Jansen]], [[LIT-2011-Raposo-Estudo-Interlaboratorial-BMP-Cinetica|Raposo et al. (2011) — Cinética de 1ª Ordem]], [[LIT-2025-Alkhrissat-Codigestao-Esterco-Bovino-Gompertz|Alkhrissat & Matarneh (2025) — Ajuste Gompertz Modificado]] e [[LIT-2025-Yang-Otimizacao-Multiobjetivo-Nexo-Agua-Bioenergia|Yang et al. (2025) — Otimização Multiobjetivo e Ponto Ideal]].
- **Parâmetro numérico candidato:** [[PARAM-Biogas-Constante-Cinetica-Primeira-Ordem|Constante Cinética de Primeira Ordem (k)]].
- **Propostas de simulação no funil:**
  - [[EVO-001-Curva-Cinetica-Gompertz-e-Efeito-Termico-Biogas|EVO-001 — Curva Cinética Gompertz/1ª Ordem e Efeito Térmico]] (`2-Hipotese-Simulacao`)
  - [[EVO-002-Propagacao-Incerteza-Monte-Carlo-Sobol-Bioenergia-H2|EVO-002 — Propagação Monte Carlo e Sobol/Jansen em Bioenergia e H2]] (`2-Hipotese-Simulacao`)
  - [[EVO-003-Balanco-Hidrico-Sazonal-Opuntia-Digestato-INMET|EVO-003 — Balanço Hídrico Sazonal com Reciclo de Digestato e INMET]] (`1-Estudo`)
  - [[EVO-004-Otimizacao-Multiobjetivo-Pareto-PEL-IVS-Agua|EVO-004 — Fronteira de Pareto 3D (pymoo → TypeScript puro)]] (`1-Estudo`)

## 6. Conexões no Cofre

- Domínios que demandam simulação: [[Biogas-e-Biodigestao-Semiarido]], [[Hidrogenio-e-Termoquimica-Biomassa]] e [[Climatologia-INMET-e-Geoespacial]]
- Regras de bundle e CI na aplicação: [[Arquitetura-PITS-React-Vite-Guardrails]]
- Registro do ciclo inaugural: [[2026-12-29-Ciclo-Inaugural]]
