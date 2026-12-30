---
title: "Variance based sensitivity analysis of model output. Design and estimator for the total sensitivity index"
tipo_nota: literatura
dominio: simulacao_engenharia
perfil_impacto: seminal
autores: "Saltelli et al."
ano: 2009
periodico: "Computer Physics Communications"
doi_url: "https://doi.org/10.1016/j.cpc.2009.09.018"
tipo_estudo: SIMULACAO
escala: laboratorio
aplicabilidade_semiarido: contextual
citacoes_aprox: 4874
data_leitura: 2026-12-29
agente_responsavel: curador-literatura-cientifica
tags:
  - cerebro
  - literatura
  - dominio/simulacao
---

# Variance based sensitivity analysis of model output. Design and estimator for the total sensitivity index

Navegação: [[00-Home-Super-Cerebro]] | [[Base-Literatura.base]] | [[Metodos-Numericos-e-Simulacao-Web-Python]] | [[Vulnerabilidade-Socioeconomica-e-IPSE]]

> [!abstract] Síntese Científica Verificável
> Artigo metodológico seminal que compara sistematicamente delineamentos amostrais quase-aleatórios (matrizes radiais e de reamostragem $A$, $B$, $A_B^{(i)}$ com custo $N(k+2)$ avaliações) e estimadores numéricos para os índices globais de sensibilidade baseados em variância de Sobol de primeira ordem ($S_i$) e de ordem total ($S_{Ti}$). Demonstra a superioridade numérica e a não-negatividade garantida do estimador de Jansen ($\frac{1}{2N}\sum (f(A)_j - f(A_B^{(i)})_j)^2 / V(Y)$) para o índice de efeito total $S_{Ti}$.

## 1. Metadados e Proveniência

- **Autores / Ano:** Andrea Saltelli, Paola Annoni, Ivano Azzini, Francesca Campolongo, Marco Ratto, Stefano Tarantola (2009 online / 2010 fascículo impresso; registrado como `2009` no OpenAlex).
- **Periódico:** *Computer Physics Communications*
- **DOI / URL Oficial:** `https://doi.org/10.1016/j.cpc.2009.09.018` (OpenAlex ID: `https://openalex.org/W2088765131`)
- **Tipo de Estudo:** `SIMULACAO` (análise numérica de estimadores Monte Carlo / quasi-Monte Carlo)
- **Escala:** `laboratorio`
- **Perfil de Impacto:** `seminal` (`4874` citações registradas no OpenAlex em 2026-12-29)
- **Aplicabilidade ao Semiárido / Caatinga:** `contextual`

## 2. Parâmetros e Equações Extraídas

| Parâmetro | Faixa (mín / típico / máx) | Unidade | Condições / Escala | Status PITS |
| :--- | :---: | :---: | :--- | :---: |
| `estimador_sobol_jansen_st` | $S_{Ti} = \frac{1}{2N \cdot V(Y)}\sum_{j=1}^{N}\left(f(A)_j - f(A_B^{(i)})_j\right)^2$ | adimensional $\in [0, 1]$ | Matrizes independentes $A, B$ de tamanho $N \times k$, custo total $N(k+2)$ avaliações do modelo | Implementado em `src/lib/calcSensibilidade.ts` e expandido em [[EVO-002-Propagacao-Incerteza-Monte-Carlo-Sobol-Bioenergia-H2]] |

## 3. Limitações e Condições de Contorno

- O estimador assume independência estatística entre os $k$ fatores de entrada nas matrizes $A$ e $B$; quando há correlação biofísica estrutural (ex.: seca $\delta_{\text{seca}}$ reduzindo simultaneamente a produtividade $Y_i$), é necessário reparametrizar o fator latente comum ou reportar explicitamente a hipótese de independência marginal.
- Na PITS, $N = 2.048$ com semente determinística `Mulberry32(42)` já estabiliza o ranking de importância do IPSE ($f_i$: $55{,}4\%$, $Y_i$: $26{,}9\%$), servindo de referência áurea para estender a decomposição de variância às faixas Conservador/Típico/Otimista de Biogás e $\text{H}_2$.

## 4. Conexões no Cofre

- Domínios e MOCs relacionados: [[Metodos-Numericos-e-Simulacao-Web-Python]] e [[Vulnerabilidade-Socioeconomica-e-IPSE]]
- Arquitetura Web Workers / Vite: [[Arquitetura-PITS-React-Vite-Guardrails]]
- Proposta de evolução fundamentada: [[EVO-002-Propagacao-Incerteza-Monte-Carlo-Sobol-Bioenergia-H2]]
