---
title: "Climatologia INMET e Inteligência Geoespacial"
tipo_nota: dominio
dominio: clima_gis
ultima_atualizacao: 2026-12-29
agente_responsavel: cientista-territorial-caatinga
tags:
  - cerebro
  - dominio/clima
---

# Climatologia INMET e Inteligência Geoespacial

Navegação: [[00-Home-Super-Cerebro]] | [[Curriculo-Continuo-e-Lacunas]] | [[Inventario-Sincronizado-PITS]]

**Plataforma de Inteligência Territorial Socioenergética (PITS)** — Fundamentado em `docs/MODELO.md`, `src/lib/inmetApi.ts`, `src/lib/calcGeoespacial.ts` e `docs/VERIFICACAO.md`.

## 1. Climatologia INMET e Ajuste Hídrico ($\delta_{\text{seca}}$)

O ajuste climático aplicado ao IVS (Equação 5 de `docs/MODELO.md`) é:

$$\text{IVS}^*_m = \max\left(\text{IVS}_m \cdot (1 + \delta_{\text{seca}, m}),\ \epsilon_{\text{floor}}\right), \quad \epsilon_{\text{floor}} = 0{,}05$$

### Regras de Qualidade e Proveniência Meteorológica

- **Normais Climatológicas (1991–2020):** API INMET N208 (`https://apitempo.inmet.gov.br/`), vinculadas a cada município pela estação WMO mais próxima via distância geodésica de Haversine. Valor regional CE verificado em `docs/VERIFICACAO.md`: `857.7 mm`.
- **Critério de Completude WMO ($\ge 80\%$):** séries anuais recentes (BDMEP 2024) exigem pelo menos $80\%$ das $8.784$ horas do ano bissexto. Estações abaixo desse patamar são explicitamente marcadas como *"Série 2024 incompleta"* para evitar falsos diagnósticos de seca.
- **Falha de API:** nunca substituir por zero nem por interpolação silenciosa; retornar `null` e exibir `"Dados indisponíveis"`.

## 2. Geodesia e Autocorrelação Espacial (`src/lib/calcGeoespacial.ts`)

Sobre as malhas e centróides oficiais do IBGE (`data/processed/malhas_ibge.json`):

### 2.1. Distância Geodésica de Haversine (WGS84, $R = 6.371{,}0088\text{ km}$)

$$a = \sin^2\!\left(\frac{\Delta\phi}{2}\right) + \cos\phi_1 \cos\phi_2 \sin^2\!\left(\frac{\Delta\lambda}{2}\right), \qquad d = 2R \cdot \operatorname{atan2}\!\left(\sqrt{a},\ \sqrt{\max(0, 1 - a)}\right)$$

### 2.2. Matriz de Pesos Espaciais ($W$) e Índice de Moran Global / LISA

Com pesos padronizados por linha ($\sum_j w_{ij} = 1$, $k$-NN ou inverso da distância com raio de corte):

$$I = \frac{1}{n} \sum_{i=1}^{n} I_i, \qquad I_i = z_i \sum_{j=1}^{n} w_{ij} z_j$$

A significância é estimada por permutações determinísticas (PRNG `Mulberry32`, semente explícita), preservando a identidade exata $\frac{1}{n}\sum I_i = I$ e classificando municípios em quadrantes LISA (`HH`, `LL`, `HL`, `LH`).

### 2.3. Variáveis Avaliadas e Corredores Bioenergéticos

- Variáveis: `pel_mwh`, `biogas_ch4_nm3`, `ivs`, `ipse_prontidao`, `ipse_inclusao`, `densidade_biomassa`.
- Corredores cooperativos: agregam pares de municípios dentro de um raio máximo em km, combinando PEL (MWh/ano), metano teórico PPM ($\text{Nm}^3\text{ CH}_4\text{/ano}$), lenha PEVS ($\text{m}^3$) e IVS médio.

## 3. Guardrails Amostrais e Cartográficos

> [!warning] Poder Estatístico com $n = 10$
> Todo resultado de Moran Global / LISA sobre os 10 municípios-piloto deve exibir explicitamente o aviso amostral de baixo poder estatístico ($n = 10$), tratando agrupamentos como **exploratórios**, nunca inferenciais para os 184 municípios do Ceará.

- Em `src/lib/calcGeoespacial.ts`, todas as análises mantêm neutralidade estrita ($\Delta\text{IPSE} = 0$).
- Camadas Leaflet devem preservar contraste acessível em modo claro e escuro (ver [[Arquitetura-PITS-React-Vite-Guardrails]]).

## 4. Questões Científicas Abertas

- Como estender a matriz espacial $W$ de $n = 10$ municípios-piloto para todo o Ceará ($n = 184$) com contiguidade Queen/Rook real (além de centróides $k$-NN)?
- Qual o ganho metodológico de integrar séries pluviométricas municipais adensadas (ex.: FUNCEME, quando via API pública/base aberta verificável) para reduzir a distância município-estação INMET?
- Como incorporar o índice de aridez ou anomalia padronizada de precipitação (SPI) no cálculo contínuo de $\delta_{\text{seca}, m}$ sem perder transparência interpretativa?
- Como calcular distâncias de corredor bioenergético pela malha viária real em vez de distância em linha reta (Haversine)?

## 5. Literatura Verificada e Evoluções (Ciclo Inaugural)

### 5.1. Artigos Fichados (`01-Literatura/`)
- **Seminais:** [[LIT-2017-Rito-Precipitacao-Perturbacao-Vegetacao-Caatinga|Rito et al. (2017) — Colimitação Pluviométrica e Perturbação Crônica na Caatinga]], [[LIT-2019-Cunha-Secas-Extremas-Brasil-IDI-SPI|Cunha et al. (2019) — Secas Extremas no Brasil (2011–2019) e Índice Integrado IDI]].
- **Fronteira (2023–2025):** [[LIT-2023-Araujo-Perturbacao-Antropica-Limiar-Caatinga|Araújo et al. (2023) — Distribuição Climática Potencial vs. Degradação na Caatinga]], [[LIT-2025-Yang-Otimizacao-Multiobjetivo-Nexo-Agua-Bioenergia|Yang et al. (2025) — Otimização Multiobjetivo no Nexo Água-Energia-Alimento-Carbono]].

### 5.2. Propostas de Evolução (`04-Laboratorio-Evolucao/`)
- [[EVO-003-Balanco-Hidrico-Sazonal-Opuntia-Digestato-INMET|EVO-003 — Balanço Hídrico Sazonal de Co-Digestão Acoplado às Séries INMET]] (`1-Estudo`)
- [[EVO-004-Otimizacao-Multiobjetivo-Pareto-PEL-IVS-Agua|EVO-004 — Fronteira de Pareto 3D com Restrição Hídrica Territorial]] (`1-Estudo`)

## 6. Conexões no Cofre

- Restrição hídrica de biodigestão: [[Biogas-e-Biodigestao-Semiarido]]
- Água estequiométrica para hidrogênio: [[Hidrogenio-e-Termoquimica-Biomassa]]
- Estoque florestal espacializado (IFN-CE / MapBiomas): [[Manejo-Florestal-Caatinga-e-PMFS]]
- Implementação determinística (Mulberry32 / Leaflet): [[Metodos-Numericos-e-Simulacao-Web-Python]] e [[Arquitetura-PITS-React-Vite-Guardrails]]
- Registros de ciclos: [[2026-12-29-Ciclo-Inaugural]] | [[2026-12-29-Teste-Automacao-Diaria]]
