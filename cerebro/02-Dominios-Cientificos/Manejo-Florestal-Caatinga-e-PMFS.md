---
title: "Manejo Florestal da Caatinga e PMFS"
tipo_nota: dominio
dominio: caatinga_pmfs
ultima_atualizacao: 2026-12-29
agente_responsavel: cientista-territorial-caatinga
tags:
  - cerebro
  - dominio/caatinga
---

# Manejo Florestal da Caatinga e PMFS

Navegação: [[00-Home-Super-Cerebro]] | [[Curriculo-Continuo-e-Lacunas]] | [[Inventario-Sincronizado-PITS]]

**Plataforma de Inteligência Territorial Socioenergética (PITS)** — Fundamentado em `docs/MODELO.md`, `docs/REGRAS.md` e `docs/VERIFICACAO.md`.

## 1. Equação do Potencial Energético Local (PEL)

$$\text{PEL}_m = A_{i,m} \cdot f_i \cdot Y_i \cdot \text{PCI}_i \cdot \eta_i \quad [\text{GJ}\cdot\text{ano}^{-1}]$$

Conversão elétrica: $1\text{ MWh} = 3{,}6\text{ GJ}$.

### Regimes Paramétricos Explícitos na PITS

| Regime | $Y_i$ ($\text{t}\cdot\text{ha}^{-1}\cdot\text{ano}^{-1}$) | $f_i$ | $\text{PCI}_i$ ($\text{MJ/kg}$) | $\eta_i$ | Referência / Papel |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Caatinga Nativa sob PMFS (Padrão)** | 2,1 (faixa 1,5–4,0) | 0,20 (ciclo 15–20 anos) | 16,5 (faixa 15–18) | 0,25 (faixa 0,20–0,30) | Gariglio et al. (2010) / Rede de Manejo Florestal da Caatinga |
| **Floresta Energética / Teto do Artigo** | 10,0 (faixa 8,0–15,0) | 1,0 | 16,5 (faixa 15–18) | 0,25 (faixa 0,20–0,30) | Drumond (2013) — reprodutibilidade da Seção 4 |

## 2. Estoques Reais e Fontes Oficiais

- **Cobertura nativa municipal:** MapBiomas Coleção 11 (2025), usado no indicador de apoio **IB** ($\text{Área Nativa} / \text{Área Mapeada}$).
- **Extração de lenha declarada:** IBGE PEVS 2025 (*Tabela 289 / Variável 144*, em $\text{m}^3$).
- **Biomassa aérea média (SFB/IFN-CE):** `data/raw/ifn_biomassa_ce.json`, auditado em `docs/VERIFICACAO.md` para os 10 municípios-piloto (ex.: de $16{,}44\text{ t/ha}$ em Iguatu a $30{,}51\text{ t/ha}$ em Canindé).
- **Taxonomia botânica validada:** `data/raw/taxonomy_resolved.json` (GBIF / Flora do Brasil — ex.: *Mimosa caesalpiniifolia* `ACCEPTED`, Fabaceae).

## 3. Guardrails Semânticos e Legais Invioláveis

> [!warning] Precisão Regulatória e de Métricas
> 1. **Reserva Legal (20% na Caatinga):** refere-se ao percentual mínimo **por imóvel rural** (Lei nº 12.651/2012, art. 12, II) — **nunca** deve ser apresentado como meta agregada municipal.
> 2. **Cobertura arbórea $\ne$ vegetação nativa:** cada cartão ou gráfico deve exibir uma métrica única e nomeada exatamente pelo que mede (formações savânicas, florestais e campestres naturais vs. cobertura arbórea).
> 3. **Palma forrageira não usa área nativa:** *Opuntia ficus-indica* é cultivo agrícola simulado ($A_{\text{palma}}$); nunca aplicar produtividade de palma sobre área de mata nativa do MapBiomas.
> 4. **Alertas MapBiomas $\ne$ desmatamento total líquido:** alertas verificam polígonos de supressão detectados pela API GraphQL MapBiomas Alerta v2 (`server/proxy.mjs` / `api/proxy/mapbiomas/query.ts`).

## 4. Importância na Análise de Sensibilidade (OCDE/JRC)

Segundo `docs/SENSIBILIDADE_IPSE.md` (Sobol/Jansen, amostra Quixadá):
- Fração manejável ($f_i$): **$S_T = 0{,}6128$ (55,4% da variância total na Prontidão; 56,2% na Inclusão)**.
- Produtividade de biomassa ($Y_i$): **$S_T = 0{,}2980$ (26,9% na Prontidão; 25,8% na Inclusão)**.

Juntos, $f_i$ e $Y_i$ respondem por mais de **82%** da variância do valor absoluto do IPSE — o que justifica priorizar pesquisa florestal local e inventários da Caatinga sobre ajustes marginais de constantes secundárias.

## 5. Questões Científicas Abertas

- Como calibrar $Y_i$ localmente usando os estoques municipais do IFN-CE combinados com taxas de regeneração pós-corte em ciclos de 15–20 anos sob diferentes regimes pluviométricos?
- Qual a fração real de área nativa elegível ao PMFS após exclusão de Áreas de Preservação Permanente (APP), Unidades de Conservação, declividade e restrições fundiárias?
- Quais dados regionais abertos existem sobre produtividade de poda em Sistemas Agroflorestais (SAFs) da Caatinga cearense (Censo Agro 2017, Tabela 6881 / V9587)?

## 6. Literatura Verificada, Parâmetros Candidatos e Evoluções (Ciclo Inaugural)

### 6.1. Artigos Fichados (`01-Literatura/`)
- **Seminais:** [[LIT-2017-Rito-Precipitacao-Perturbacao-Vegetacao-Caatinga|Rito et al. (2017) — Precipitação e Perturbação Antrópica na Caatinga]], [[LIT-2020-Castanho-Biomassa-Aerea-Heterogeneidade-Caatinga|Castanho et al. (2020) — Biomassa Aérea (AGB 30 m) e Heterogeneidade da Caatinga]].
- **Fronteira (2023):** [[LIT-2023-Araujo-Perturbacao-Antropica-Limiar-Caatinga|Araújo et al. (2023) — Limiar de Perturbação Antrópica e Perda Florestal na Caatinga]].

### 6.2. Parâmetros Candidatos (`06-Parametros-Candidatos/`)
- [[PARAM-Caatinga-Estoque-Biomassa-Aerea-Fitofisionomias|Estoque Regional de Biomassa Aérea Seca da Caatinga (9.0 / 39.0 / 61.0 Mg MS/ha)]]

### 6.3. Propostas de Evolução (`04-Laboratorio-Evolucao/`)
- [[EVO-002-Propagacao-Incerteza-Monte-Carlo-Sobol-Bioenergia-H2|EVO-002 — Propagação Monte Carlo e Sobol/Jansen (incluindo assimetria de estoque AGB)]] (`2-Hipotese-Simulacao`)
- [[EVO-004-Otimizacao-Multiobjetivo-Pareto-PEL-IVS-Agua|EVO-004 — Otimização Multiobjetivo Territorial (Pareto 3D: PEL × IVS × Água)]] (`1-Estudo`)

## 7. Conexões no Cofre

- Conversão energética da biomassa lenhosa: [[Biogas-e-Biodigestao-Semiarido]] e [[Hidrogenio-e-Termoquimica-Biomassa]]
- Estresse hídrico e distribuição espacial: [[Climatologia-INMET-e-Geoespacial]]
- Integração com IVS e lentes do IPSE: [[Vulnerabilidade-Socioeconomica-e-IPSE]]
- Registro do ciclo inaugural: [[2026-12-29-Ciclo-Inaugural]]
