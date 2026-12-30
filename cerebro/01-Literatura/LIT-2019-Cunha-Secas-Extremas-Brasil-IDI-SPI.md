---
title: "Extreme Drought Events over Brazil from 2011 to 2019"
tipo_nota: literatura
dominio: clima_gis
perfil_impacto: seminal
autores: "Ana Paula Martins do Amaral Cunha, Marcelo Zeri, Karinne Reis Deusdará Leal, Lidiane C. O. Costa, Luz Adriana Cuartas, José Antonio Marengo"
ano: 2019
periodico: "Atmosphere"
doi_url: "https://doi.org/10.3390/atmos10110642"
tipo_estudo: EXPERIMENTAL
escala: nacional
aplicabilidade_semiarido: alta
citacoes_aprox: 577
data_leitura: 2026-12-29
agente_responsavel: curador-literatura-cientifica
tags:
  - cerebro
  - literatura
  - dominio/clima
---

# Extreme Drought Events over Brazil from 2011 to 2019

Navegação: [[00-Home-Super-Cerebro]] | [[Base-Literatura.base]] | [[Climatologia-INMET-e-Geoespacial]]

> [!abstract] Síntese Científica Verificável (OpenAlex)
> Cunha et al. (2019) avaliam os eventos extremos de seca ocorridos no Brasil entre 2011 e 2019 utilizando o **Integrated Drought Index (IDI)**, que combina um índice meteorológico de seca (baseado em precipitação) com um índice de sensoriamento remoto (vegetação/saúde hídrica). O estudo documenta secas severas e disseminadas especialmente entre **2011 e 2017**, destacando o ano hidrológico **2014/15** pela maior ocorrência de secas severas e moderadas, com impactos heterogêneos sobre segurança hídrica, alimentar e energética conforme vegetação, solo, uso da terra e regime climático regional.

## 1. Metadados e Proveniência

- **Autores / Ano:** Cunha, Zeri, Deusdará Leal, Costa, Cuartas & Marengo (2019).
- **Periódico:** *Atmosphere* (`10(11), 642`).
- **DOI Oficial (verificado via OpenAlex):** https://doi.org/10.3390/atmos10110642
- **Citações verificadas (OpenAlex, 2026-12-29):** `577`.
- **Tipo de Estudo / Escala:** `EXPERIMENTAL` (diagnóstico observacional e sensoriamento remoto) / `nacional` (Brasil, com foco explícito no Semiárido/Nordeste).
- **Perfil de Impacto / Aplicabilidade ao Semiárido:** `seminal` / `alta`.

## 2. Relevância para a Plataforma PITS (Ciclo C5)

1. **Fundamentação para evolução de $\delta_{\text{seca}, m}$ (Equação 5 de `docs/MODELO.md`):** mostra por que índices combinados (precipitação padronizada + sensoriamento remoto de resposta da vegetação) capturam melhor os impactos reais da seca sobre segurança hídrica e energética do que anomalias pontuais de um único ano.
2. **Alinhamento ao critério WMO ($\ge 80\%$ de completude):** reforça a necessidade de combinar séries pluviométricas validadas (INMET/FUNCEME) com indicadores orbitais abertos sem substituir séries incompletas por zeros artificiais.
3. **Neutralidade preservada:** serve como base científica para futuras evoluções do ajuste climático e do balanço hídrico sazonal ([[EVO-003-Balanco-Hidrico-Sazonal-Opuntia-Digestato-INMET|EVO-003]]), mantendo $\Delta\text{IPSE} = 0$ nas camadas satélites.

## 3. Limitações e Condições de Contorno

- O resumo consultado via OpenAlex descreve o arcabouço conceitual e a severidade do período 2011–2019; equações detalhadas de calibração dos limiares do IDI (ex.: SPI + VHI) exigem leitura do texto completo em acesso aberto na revista *Atmosphere* antes de qualquer proposição numérica em `src/lib/`.

## 4. Conexões no Cofre

- Domínio relacionado: [[Climatologia-INMET-e-Geoespacial]]
- Evoluções vinculadas: [[EVO-003-Balanco-Hidrico-Sazonal-Opuntia-Digestato-INMET]] e [[EVO-004-Otimizacao-Multiobjetivo-Pareto-PEL-IVS-Agua]]
- Registro de ciclo: [[2026-12-29-Teste-Automacao-Diaria]]
