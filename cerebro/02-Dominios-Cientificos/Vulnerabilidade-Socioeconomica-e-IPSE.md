---
title: "Vulnerabilidade Socioeconômica e Modelo IPSE"
tipo_nota: dominio
dominio: socioeconomia_ipse
ultima_atualizacao: 2026-12-29
agente_responsavel: cientista-territorial-caatinga
tags:
  - cerebro
  - dominio/socioeconomia
---

# Vulnerabilidade Socioeconômica e Modelo IPSE

Navegação: [[00-Home-Super-Cerebro]] | [[Curriculo-Continuo-e-Lacunas]] | [[Inventario-Sincronizado-PITS]]

**Plataforma de Inteligência Territorial Socioenergética (PITS)** — Fundamentado em `docs/MODELO.md`, `docs/SENSIBILIDADE_IPSE.md` e `docs/REGRAS.md`.

## 1. Índice de Vulnerabilidade Social Municipal (IVS — Eq. 4)

Construído integralmente sobre 4 dimensões reais do **IBGE Censo Demográfico 2022**:

$$\text{IVS}_m = \sum_{k=1}^{4} w_k \cdot C_{k,m}, \qquad \sum_{k=1}^{4} w_k = 1$$

| Dimensão | Variável Medida | Fonte Oficial |
| :--- | :--- | :--- |
| $C_{1,m}$ (Água) | Domicílios sem ligação à rede geral de água | IBGE Censo 2022, Tabela 6803 |
| $C_{2,m}$ (Esgoto) | Domicílios sem rede coletora ou fossa séptica adequada | IBGE Censo 2022, Tabela 6806 |
| $C_{3,m}$ (Lixo) | Domicílios sem coleta direta sistemática | IBGE Censo 2022, Tabela 6892 |
| $C_{4,m}$ (Déficit de Renda) | $\max(0,\ 1 - \text{Rendimento Mediano}_{2022} / 1212)$ | IBGE Censo 2022, Tabela 10299; salário mínimo 2022 (Lei nº 14.358/2022) |

- **Pesos padrão unificados:** $w = [0{,}25;\ 0{,}25;\ 0{,}25;\ 0{,}25]$.
- **Direção:** **IVS alto = MAIOR vulnerabilidade social**.

## 2. As Duas Lentes Analíticas do IPSE

$$\text{IPSE}_{\text{prontidão}} = \frac{\text{PEL}}{\text{IVS}^*}, \qquad \text{IPSE}_{\text{inclusão}} = \text{PEL} \times \text{IVS}^*$$

- **Lente de Prontidão Bioenergética ($\text{PEL}/\text{IVS}^*$):** excedente energético por unidade de vulnerabilidade social.
- **Lente de Prioridade de Inclusão Social ($\text{PEL}\times\text{IVS}^*$):** combina oferta biofísica de biomassa com severidade das carências sociais.
- **Normalização Min-Max ($[0,1]$):** estritamente relativa aos 10 municípios-piloto avaliados.

### Matriz de Quadrantes ($\text{PEL} \times \text{IVS}$, medianas do grupo)

1. **Prioridade de Inclusão Socioenergética** (Alto PEL + Alto IVS)
2. **Pronto para Escala Bioenergética** (Alto PEL + Baixo IVS)
3. **Urgência Social e Restauração** (Baixo PEL + Alto IVS)
4. **Conservação e Eficiência** (Baixo PEL + Baixo IVS)

## 3. Indicadores de Apoio (Fora da Fórmula do IPSE)

| Sigla | Nome Fiel | Fórmula Transparente | Fonte |
| :---: | :--- | :--- | :--- |
| **IB** | Cobertura Nativa | $\text{Área Nativa} / \text{Área Mapeada}$ | MapBiomas Col. 11 (2025) |
| **IIE** | Práticas Agroecológicas e Solar | $\frac{1}{4}(\text{SAFs}_{norm} + \text{AdubOrg}_{norm} + \text{ATER}_{norm} + \text{Solar}_{norm})$ | IBGE Censo Agro 2017 |
| **IGL** | Resíduos e Associativismo | $0{,}50 \cdot \text{IQM} + 0{,}50 \cdot (\text{Associativismo\%} / 100)$ | IPECE IQM 2026 & Censo Agro 2017 |

> [!warning] Fidelidade Semântica Obrigatória
> O **IQM do ICMS-CE** mede **gestão de resíduos sólidos** — não deve ser renomeado como conservação florestal nem como pagamento por serviços ambientais (PSA).

## 4. Robustez Estatística Global (OCDE/JRC, 2008)

Resultados reproduzíveis de `docs/SENSIBILIDADE_IPSE.md` (`N = 5.000` Monte Carlo Dirichlet(1,1,1,1) + biofísica, `N_base = 2.048` Sobol/Jansen, semente `42`):

| Lente | Spearman médio ($\bar{\rho}$) | P5 de $\rho$ | Kendall $\bar{\tau}$ | Estabilidade Média de Quadrante |
| :--- | :---: | :---: | :---: | :---: |
| **Prontidão** ($\text{PEL}/\text{IVS}^*$) | `0.9017` | `0.7697` | `0.7854` | `92.5%` |
| **Inclusão** ($\text{PEL}\times\text{IVS}^*$) | `0.9302` | `0.8545` | `0.8341` | `92.5%` |

- Participação $S_T$ (Prontidão, amostra Quixadá): $f_i$ (`55.4%`), $Y_i$ (`26.9%`), Pesos do IVS (`9.3%`), $\eta$ (`5.1%`), $\delta_{\text{seca}}$ (`2.2%`), $\text{PCI}$ (`1.0%`).

## 5. Questões Científicas Abertas

- Qual o efeito de adotar pesos não uniformes elicitados por stakeholders municipais (ex.: AHP / Borda / Copeland) frente à equiponderação $w = [0{,}25]^4$?
- Como incorporar privação de acesso à energia elétrica (quando houver dado municipal atualizado pós-Censo 2010 / PNADC) sem misturar anos censitários distintos silenciosamente?
- Como comparar o IVS próprio (Censo 2022) com o IVS-IPEA municipal (explicitando ano de referência) como checagem externa de validade convergente?
- Como formular fronteiras de Pareto multiobjetivo ($\text{PEL}$ vs. $\text{IVS}$ vs. água de diluição vs. emissões evitadas) para apoiar alocação orçamentária municipal justa?

## 6. Literatura Verificada e Evoluções (Ciclo Inaugural)

### 6.1. Artigos Fichados (`01-Literatura/`)
- **Seminal:** [[LIT-2009-Saltelli-Sensibilidade-Global-Variancia-Indice-Total|Saltelli et al. (2009) — Sensibilidade Global Baseada em Variância e Estimador de Jansen]].
- **Fronteira (2025):** [[LIT-2025-Yang-Otimizacao-Multiobjetivo-Nexo-Agua-Bioenergia|Yang et al. (2025) — Otimização Multiobjetivo Sinérgica no Nexo Água-Energia-Alimento-Carbono]].

### 6.2. Propostas de Evolução (`04-Laboratorio-Evolucao/`)
- [[EVO-002-Propagacao-Incerteza-Monte-Carlo-Sobol-Bioenergia-H2|EVO-002 — Propagação Monte Carlo e Sobol/Jansen nas Camadas Satélites]] (`2-Hipotese-Simulacao`)
- [[EVO-004-Otimizacao-Multiobjetivo-Pareto-PEL-IVS-Agua|EVO-004 — Fronteira de Pareto 3D: ΔPEL × Redução do IVS × Demanda Hídrica]] (`1-Estudo`)

## 7. Conexões no Cofre

- Base biofísica do PEL: [[Manejo-Florestal-Caatinga-e-PMFS]]
- Componente $\delta_{\text{seca}}$ e clusters espaciais: [[Climatologia-INMET-e-Geoespacial]]
- Motor Monte Carlo, Sobol e Pareto: [[Metodos-Numericos-e-Simulacao-Web-Python]]
- Registro do ciclo inaugural: [[2026-12-29-Ciclo-Inaugural]]
