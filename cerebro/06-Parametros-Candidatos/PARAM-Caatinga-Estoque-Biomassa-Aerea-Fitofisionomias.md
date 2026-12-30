---
title: "Parâmetro Candidato — Estoque Regional de Biomassa Aérea Seca da Caatinga (Fitossociologia + Satélite 30 m)"
tipo_nota: parametro_candidato
parametro_chave: "estoque_agb_caatinga_regional"
dominio: caatinga_pmfs
status_pits: "CANDIDATO_EM_ESTUDO"
minimo: 9.0
tipico: 39.0
maximo: 61.0
unidade: "Mg MS/ha"
condicoes: "Biomassa viva acima do solo (AGB, base seca, equivalente numérico a t MS/ha) validada por compilação de parcelas fitossociológicas e mapeamento satelital de 30 m no bioma Caatinga (amplitude fisiognômica extrema de 2 a 272 Mg/ha)"
tipo_estudo: EXPERIMENTAL
escala: nacional
doi_url: "https://doi.org/10.1590/0001-3765202020190282"
nota_literatura: "[[LIT-2020-Castanho-Biomassa-Aerea-Heterogeneidade-Caatinga]]"
referencia: "Castanho et al. (2020), Anais da Academia Brasileira de Ciências"
agente_responsavel: cientista-territorial-caatinga
data_revisao: 2026-12-29
tags:
  - cerebro
  - parametro
  - dominio/caatinga
---

# Parâmetro Candidato — Estoque Regional de Biomassa Aérea Seca da Caatinga (Fitossociologia + Satélite $30\text{ m}$)

Navegação: [[00-Home-Super-Cerebro]] | [[Catalogo-Parametros.base]] | [[Inventario-Sincronizado-PITS]] | [[Manejo-Florestal-Caatinga-e-PMFS]]

> [!warning] Regra de Monotonicidade e Proveniência
> - Monotonicidade verificada: `9.0 <= 39.0 <= 61.0` ($\text{Mg MS/ha} \equiv \text{t MS/ha}$).
> - Valores extraídos literalmente da síntese de Castanho et al. (2020): estoque médio confirmado de $39\text{ Mg/ha}$ com faixa central $9\text{–}61\text{ Mg/ha}$ (e variação fisiognômica total de $2$ a $272\text{ Mg/ha}$).

## 1. Definição Física e Escopo

- **Variável / Chave candidata:** `estoque_agb_caatinga_regional`
- **Base-alvo na PITS:** `data/literature/bioenergia_parametros.csv` e calibração de envelope biofísico em `src/lib/calcSensibilidade.ts` (`docs/SENSIBILIDADE_IPSE.md`)
- **Matéria-prima / Tecnologia:** Fitofisionomias naturais da Floresta Tropical Sazonalmente Seca (Caatinga) sob avaliação para Manejo Florestal Sustentável (PMFS).
- **Condições de referência:** Biomassa aérea seca acima do solo ($\text{Mg MS/ha}$), correlacionando parcelas de campo e estimativa satelital em grade de $30\text{ m}$.

## 2. Evidência Documental

- **Referência completa:** Castanho, A. D. A., Coe, M. T., Andrade, E. M., Walker, W., Baccini, A., Campos, D. A., & Farina, M. K. (2020). *A close look at above ground biomass of a large and heterogeneous Seasonally Dry Tropical Forest - Caatinga in North East of Brazil*. Anais da Academia Brasileira de Ciências.
- **DOI / URL oficial:** `https://doi.org/10.1590/0001-3765202020190282`
- **Nota de literatura no cofre:** [[LIT-2020-Castanho-Biomassa-Aerea-Heterogeneidade-Caatinga]] (complementada por [[LIT-2017-Rito-Precipitacao-Perturbacao-Vegetacao-Caatinga]] e [[LIT-2023-Araujo-Perturbacao-Antropica-Limiar-Caatinga]]).

## 3. Checagem de Coerência e Pendências

- [x] **Validação cruzada com SFB/IFN-CE na PITS:** Os 10 municípios-piloto em `data/raw/ifn_biomassa_ce.json` variam de $16{,}44\text{ t/ha}$ (Iguatu) a $30{,}51\text{ t/ha}$ (Canindé), e a constante estadual `BIOMASSA_MEDIA_IFN_CE_THA` ($34{,}5\text{ t/ha}$) situa-se próxima ao valor típico regional de $39{,}0\text{ Mg/ha}$.
- [x] **Coerência com produtividade anual sob PMFS (`vibe-math`):** Dividindo o estoque típico $39{,}0\text{ Mg/ha}$ por um ciclo de corte seletivo de $18\text{ anos}$ (centro da janela legal/técnica de $15\text{–}20\text{ anos}$), obtém-se $2{,}17\text{ t MS}\cdot\text{ha}^{-1}\cdot\text{ano}^{-1}$, confirmando independentemente o valor padrão $Y_i = 2{,}1\text{ t}\cdot\text{ha}^{-1}\cdot\text{ano}^{-1}$ adotado na PITS.
- [ ] Integrar esta distribuição assimétrica de estoque na priorização espacial de $f_i$ e $Y_i$ proposta em [[EVO-002-Propagacao-Incerteza-Monte-Carlo-Sobol-Bioenergia-H2]] e [[EVO-004-Otimizacao-Multiobjetivo-Pareto-PEL-IVS-Agua]].
