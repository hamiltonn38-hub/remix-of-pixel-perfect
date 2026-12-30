# Relatório de Sensibilidade Global e Robustez Estatística do IPSE (OCDE/JRC)
**Plataforma de Inteligência Territorial Socioenergética (PITS)** — Framework HAMILTON  
*Gerado automaticamente por `scripts/audit/sensitivity_analysis.py` em 15/12/2026 00:00 (semente determinística `42`, `N = 5.000` iterações Monte Carlo + `N_base = 2.048` Sobol/Jansen).*

---

## 1. Delineamento Metodológico (OCDE/JRC, 2008)
Para auditar a estabilidade estrutural do ranking municipal do **IPSE** frente à incerteza subjetiva de pesos e à variabilidade biofísica da Caatinga:
- **Base oficial:** 10 municípios-piloto do Ceará (`data/processed/municipios_processed.json` — IBGE Censo 2022 + MapBiomas Col. 11 + INMET).
- **Pesos do IVS (4 dimensões reais: água, esgoto, lixo, déficit de renda):** amostrados uniformemente no simplex ($\sum_{k=1}^4 w_k = 1$) via distribuição $\text{Dirichlet}(1,1,1,1)$.
- **Incerteza biofísica (Regime Caatinga PMFS):** $Y_i \sim U[1{,}5;\ 4{,}0]\text{ t/ha/ano}$ (com heterogeneidade local por município), $f_i \sim U[0{,}05;\ 0{,}30]$, $\text{PCI} \sim U[15;\ 18]\text{ MJ/kg}$, $\eta \sim U[0{,}20;\ 0{,}30]$ e estresse hídrico $\delta_{\text{seca}} \sim U[0;\ 0{,}30]$.

---

## 2. Robustez do Ranking — Lente 1: Prontidão Bioenergética ($\text{PEL} / \text{IVS}^*$)
- **Correlação de Spearman média ($\bar{\rho}$):** **`0.9017`** (5º percentil: `0.7697`)
- **Correlação tau-b de Kendall média ($\bar{\tau}$):** **`0.7854`**
- **Estabilidade média de quadrante (PEL × IVS):** **`92.5%`**

| Posição Oficial | Município | Posto Médio | Intervalo `[P5, P95]` | Amplitude | Prob. Top 3 | Estab. Quadrante |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| **1º** | Sobral | 1.48 | `[1º, 4º]` | 3 | 95.0% | 87.8% |
| **2º** | Crateús | 2.57 | `[1º, 5º]` | 4 | 78.9% | 99.1% |
| **3º** | Canindé | 3.82 | `[2º, 6º]` | 4 | 44.0% | 100.0% |
| **4º** | Tauá | 4.12 | `[2º, 6º]` | 4 | 34.3% | 99.8% |
| **5º** | Crato | 4.06 | `[1º, 6º]` | 5 | 36.8% | 72.7% |
| **6º** | Quixadá | 5.22 | `[3º, 7º]` | 4 | 10.1% | 76.8% |
| **7º** | Iguatu | 7.26 | `[5º, 9º]` | 4 | 0.9% | 89.2% |
| **8º** | Senador Pompeu | 7.83 | `[7º, 9º]` | 2 | 0.0% | 99.5% |
| **9º** | Cascavel | 9.24 | `[8º, 10º]` | 2 | 0.0% | 99.9% |
| **10º** | Juazeiro do Norte | 9.41 | `[8º, 10º]` | 2 | 0.0% | 99.9% |

---

## 3. Robustez do Ranking — Lente 2: Prioridade de Inclusão Social ($\text{PEL} \times \text{IVS}^*$)
- **Correlação de Spearman média ($\bar{\rho}$):** **`0.9302`** (5º percentil: `0.8545`)
- **Correlação tau-b de Kendall média ($\bar{\tau}$):** **`0.8341`**
- **Estabilidade média de quadrante (PEL × IVS):** **`92.5%`**

| Posição Oficial | Município | Posto Médio | Intervalo `[P5, P95]` | Amplitude | Prob. Top 3 | Estab. Quadrante |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| **1º** | Canindé | 1.39 | `[1º, 2º]` | 1 | 99.8% | 100.0% |
| **2º** | Tauá | 1.81 | `[1º, 3º]` | 2 | 98.3% | 99.8% |
| **3º** | Crateús | 3.17 | `[2º, 4º]` | 2 | 68.9% | 99.1% |
| **4º** | Quixadá | 3.73 | `[3º, 5º]` | 2 | 32.8% | 76.8% |
| **5º** | Cascavel | 6.09 | `[5º, 8º]` | 3 | 0.1% | 99.9% |
| **6º** | Sobral | 6.46 | `[5º, 9º]` | 4 | 0.1% | 87.8% |
| **7º** | Crato | 6.92 | `[5º, 9º]` | 4 | 0.1% | 72.7% |
| **8º** | Senador Pompeu | 6.73 | `[5º, 9º]` | 4 | 0.0% | 99.5% |
| **9º** | Iguatu | 8.70 | `[7º, 9º]` | 2 | 0.0% | 89.2% |
| **10º** | Juazeiro do Norte | 10.00 | `[10º, 10º]` | 0 | 0.0% | 99.9% |

---

## 4. Decomposição de Variância (Índices de Sobol / Jansen — Amostra Quixadá)
Índices de 1ª ordem ($S_1$, Saltelli 2010) e ordem total ($S_T$, Jansen 1999) sobre o IPSE bruto:

| Fator de Incerteza | $S_1$ (Prontidão) | $S_T$ (Prontidão) | Partic. $S_T$ (%) | $S_T$ (Inclusão) |
| :--- | :---: | :---: | :---: | :---: |
| Fração Manejável (f_i) | 0.5367 | 0.6128 | **55.4%** | 0.6117 (56.2%) |
| Produtividade Biomassa (Y_i) | 0.2566 | 0.2980 | **26.9%** | 0.2813 (25.8%) |
| Pesos do IVS (Simplex Dirichlet) | 0.1133 | 0.1028 | **9.3%** | 0.1050 (9.6%) |
| Eficiência Conversão (η) | 0.0162 | 0.0569 | **5.1%** | 0.0569 (5.2%) |
| Estresse Hídrico (δ_seca) | 0.0218 | 0.0247 | **2.2%** | 0.0230 (2.1%) |
| Poder Calorífico (PCI) | 0.0000 | 0.0112 | **1.0%** | 0.0113 (1.0%) |

> **Interpretação metodológica:** A maior fração da variância do valor absoluto do IPSE decorre da fração manejável ($f_i$) e da produtividade florestal ($Y_i$), confirmando por que a plataforma separa explicitamente o regime **Caatinga Nativa PMFS** do **Teto do Artigo** e exibe sempre os parâmetros ativos. Já a **ordenação relativa entre municípios** apresenta alta estabilidade estatística ($\bar{\rho} > 0{,}85$ sob perturbação simultânea de pesos e produtividade local).
