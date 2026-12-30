---
title: "Biogás e Biodigestão no Semiárido"
tipo_nota: dominio
dominio: biogas
ultima_atualizacao: 2026-12-29
agente_responsavel: cientista-bioenergia-biogas
tags:
  - cerebro
  - dominio/biogas
---

# Biogás e Biodigestão no Semiárido

Navegação: [[00-Home-Super-Cerebro]] | [[Curriculo-Continuo-e-Lacunas]] | [[Inventario-Sincronizado-PITS]]

**Plataforma de Inteligência Territorial Socioenergética (PITS)** — Fundamentado em `docs/MODELO_BIOENERGIA.md` e `data/literature/bioenergia_parametros.csv`.

> [!important] Rótulo Obrigatório de Transparência
> *"Potencial teórico-tecnológico. Não é projeto de engenharia nem previsão de produção comercial."*

## 1. Equações Centrais do Modelo Bioenergético

### 1.1. Metano Biogênico de Rebanhos (IPCC 2019) e Co-digestão com Palma

Para $s \in \{\text{bovino}, \text{suíno}, \text{caprino}, \text{ovino}\}$ (com opção explícita para $\text{galináceos}$), aplicando fatores regionais do IPCC (2019 Refinement, Vol. 4, Cap. 10, Tabelas 10.13A e 10.16A):

$$V_{\text{CH}_4, \text{reb}} = \sum_{s} \left( N_s \cdot \text{VS}_s \cdot 365 \cdot B_{0,s} \right) \cdot f_{\text{coleta}} \cdot \eta_{\text{bio}} \quad [\text{Nm}^3\text{ CH}_4\text{/ano}]$$

Na co-digestão opcional com palma forrageira (*Opuntia ficus-indica*, área agrícola $A_{\text{palma}}$ simulada em $\text{ha}$):

$$V_{\text{CH}_4, \text{palma}} = A_{\text{palma}} \cdot Y_{\text{palma, MS}} \cdot 1000 \cdot f_{\text{VS/MS}} \cdot \text{BMP}_{\text{palma}} \cdot \eta_{\text{bio}} \quad [\text{Nm}^3\text{ CH}_4\text{/ano}]$$

Com $Y_{\text{palma, MS}} = 15{,}0\text{ t MS}\cdot\text{ha}^{-1}\cdot\text{ano}^{-1}$, $f_{\text{VS/MS}} = 0{,}80$ e $\text{BMP}_{\text{palma}} \in [0{,}20;\ 0{,}26;\ 0{,}32]\text{ Nm}^3\text{ CH}_4\text{/kg VS}$.

A conversão para biogás bruto e energia química primária (ISO 6976: $\text{PCI}_{\text{CH}_4} = 35{,}8\text{ MJ/Nm}^3$ a $0^\circ\text{C}, 1\text{ atm}$):

$$V_{\text{biogás}} = \frac{V_{\text{CH}_4, \text{total}}}{x_{\text{CH}_4}} \quad [\text{Nm}^3\text{/ano}], \qquad E_{\text{quim, GJ}} = \frac{V_{\text{CH}_4, \text{total}} \cdot 35{,}8}{1000} \quad [\text{GJ/ano}]$$

$$E_{\text{quim, MWh}} = \frac{E_{\text{quim, GJ}}}{3{,}6} \quad [\text{MWh/ano}]$$

### 1.2. Balanço de Sólidos Totais ($TS$), Água de Diluição e Biodigestor

$$\text{TS}_{\text{col}, s} = \frac{N_s \cdot \text{VS}_s \cdot f_{\text{coleta}}}{r_{\text{VS/TS}}} \quad [\text{kg TS/dia}], \qquad r_{\text{VS/TS}} = 0{,}80\ (\text{ASABE D384.2})$$

$$Q_{\text{fresco}, s} = \frac{\text{TS}_{\text{col}, s}}{\text{TS}_{\text{fresco}, s} \cdot 1000} \quad [\text{m}^3\text{/dia}], \qquad Q_{\text{afluente}} = \frac{\sum_s \text{TS}_{\text{col}, s} + \text{TS}_{\text{palma}}}{\text{TS}_{\text{alvo}} \cdot 1000} \quad [\text{m}^3\text{/dia}]$$

$$Q_{\text{água}} = \max\left(0,\ Q_{\text{afluente}} - Q_{\text{fresco, total}}\right) \quad [\text{m}^3\text{/dia}]$$

$$V_{\text{útil}} = Q_{\text{afluente}} \cdot \text{TRH} \quad [\text{m}^3], \qquad Q_{\text{biofert}} = Q_{\text{afluente}} \cdot 365 \cdot 0{,}96 \quad [\text{m}^3\text{/ano}]$$

Na colheita *in natura*, a palma possui $\sim 91\%$ de umidade ($\text{TS}_{\text{fresco}} \approx 0{,}09$, próximo de $\text{TS}_{\text{alvo}} = 0{,}08$), reduzindo a demanda relativa de água externa de diluição na co-digestão no Semiárido.

### 1.3. Rotas Mutuamente Exclusivas de Uso Final

- **Eletricidade (Motogerador ciclo Otto):** $\eta_e \in [0{,}28;\ 0{,}33;\ 0{,}38]$, $\text{FC} \in [0{,}75;\ 0{,}80;\ 0{,}85]$:
  $$E_{\text{el}} = E_{\text{quim, MWh}} \cdot \eta_e \quad [\text{MWh/ano}], \qquad P_e = \frac{E_{\text{el}} \cdot 1000}{8760 \cdot \text{FC}} \quad [\text{kW}_e]$$
- **Cogeração (CHP):** $\eta_{\text{th}} \in [0{,}42;\ 0{,}45;\ 0{,}47]$, restrição física $\eta_e + \eta_{\text{th}} \le 85\%$:
  $$E_{\text{CHP}} = E_{\text{quim, MWh}} \cdot (\eta_e + \eta_{\text{th}}) \quad [\text{MWh/ano}]$$
- **Uso Térmico e Cocção Rural:** $\eta_q \in [0{,}55;\ 0{,}60;\ 0{,}65]$, $E_{\text{útil, GJ}} = E_{\text{quim, GJ}} \cdot \eta_q$; equivalência física em botijões P13 (EPE BEN: $46{,}47\text{ MJ/kg}$, $13\text{ kg} = 604{,}11\text{ MJ}$, $\eta_{\text{GLP}} = 0{,}60$) e em lenha poupada ($\eta_{\text{lenha}} = 0{,}15$, densidade $0{,}73\text{ t/m}^3$):
  $$N_{\text{P13}} = \frac{E_{\text{útil, GJ}} \cdot 1000}{604{,}11 \cdot 0{,}60}, \qquad V_{\text{lenha}} = \frac{E_{\text{útil, GJ}}}{0{,}73 \cdot \text{PCI}_{\text{lenha}} \cdot 0{,}15} \quad [\text{m}^3\text{/ano}]$$
- **Biometano (Upgrading ANP Res. 886/2022):** recuperação $r_{\text{upg}} \in [0{,}90;\ 0{,}95;\ 0{,}98]$:
  $$V_{\text{biometano}} = V_{\text{CH}_4, \text{total}} \cdot r_{\text{upg}} \quad [\text{Nm}^3\text{/ano}]$$

### 1.4. Emissões Evitadas ($\text{tCO}_2\text{e/ano}$)

- **Substituição de GLP:** $\Delta_{\text{GLP}} = \frac{(E_{\text{útil, GJ}} / 0{,}60) \cdot 63{,}1}{1000}$ (IPCC 2006 Vol. 2, Tab. 2.2).
- **Substituição de eletricidade do SIN:** $\Delta_{\text{SIN}} = E_{\text{el}} \cdot \text{EF}_{\text{SIN}}$, com $\text{EF}_{\text{SIN}} \in [0{,}020;\ 0{,}029;\ 0{,}040]\text{ tCO}_2\text{/MWh}$ (MCTI SIRENE 2025).
- **Captura de $\text{CH}_4$ no manejo base:** usando obrigatoriamente o MCF do IPCC (2019, Vol. 4, Tab. 10.17) e $\text{GWP}_{100,\text{CH}_4\text{ biogênico}} = 27{,}0$ (IPCC AR6):
  $$\Delta_{\text{manejo}} = \frac{V_{\text{CH}_4, \text{total}} \cdot \text{MCF}_{\text{base}} \cdot 0{,}7168 \cdot 27{,}0}{1000} \quad [\text{tCO}_2\text{e/ano}]$$
  - Pasto seco/extensivo: $\text{MCF} \in [0{,}01;\ 0{,}015;\ 0{,}02]$.
  - Esterqueira líquida/lagoa descoberta ($>25^\circ\text{C}$): $\text{MCF} \in [0{,}70;\ 0{,}75;\ 0{,}80]$.

### 1.5. Rota II — Biomassa Lenhosa Sólida

$$M_{\text{seca}} = A_{\text{nativa}} \cdot f_i \cdot Y_i + A_{\text{SAF}} \cdot Y_{\text{SAF}} \quad [\text{t MS/ano}], \qquad E_{\text{prim, GJ}} = M_{\text{seca}} \cdot \text{PCI}_{\text{biomassa}}$$

Rotas comparadas mutuamente exclusivas: Gaseificação + ICE ($\eta_e \in [0{,}18;\ 0{,}22;\ 0{,}27]$), Ciclo Rankine ($\eta_e \in [0{,}20;\ 0{,}24;\ 0{,}28]$), Cogeração CHP ($\eta_e \in [0{,}18;\ 0{,}21;\ 0{,}24]$, $\eta_{\text{th}} \in [0{,}45;\ 0{,}50;\ 0{,}55]$, $\eta_{\text{total}} \le 79\%$) e fogões/fornos eficientes ($\eta_{\text{th}} \in [0{,}30;\ 0{,}45;\ 0{,}65]$).

## 2. Guardrails Físicos e Metodológicos

1. **Neutralidade estrita:** $\Delta\text{IPSE} = 0$ (módulo analítico satélite).
2. **Exclusividade mútua das rotas:** nunca somar eletricidade, CHP, térmico e biometano para o mesmo volume de biogás.
3. **Balanço físico puro (v1):** sem projeções monetárias especulativas de custos nivelados, investimento de capital, despesas operacionais ou tempo de retorno financeiro.
4. **Conservação da 1ª Lei e rigor de carbono:** $\eta_e + \eta_{\text{th}} \le 0{,}85$ (biogás) e $\le 0{,}79$ (biomassa sólida); nunca omitir $\text{MCF}_{\text{base}}$ ao estimar metano evitado em pastagem extensiva.
5. **Cadastro de biodigestores instalados:** permanece `null` (`"Dados indisponíveis"`) onde não existe base pública municipal.

## 3. Questões Científicas Abertas

- Como evoluir de rendimento estático $\eta_{\text{bio}}$ para cinética dinâmica de digestão (ex.: modelo de Gompertz modificado) dependente da temperatura mesofílica sazonal da Caatinga e da razão C/N na co-digestão esterco + palma?
- Qual é o efeito da salinidade da água subterrânea do cristalino cearense e do acúmulo de amônia livre sobre a estabilidade metanogênica em biodigestores rurais contínuos?
- Quais faixas experimentais de $f_{\text{coleta}}$ existem por sistema produtivo (bovinocultura leiteira confinada vs. caprinovinocultura extensiva) nos municípios-piloto do Ceará?
- Como harmonizar a referência de densidade normal do metano ($\rho_{\text{CH}_4} = 0{,}7168\text{ kg/Nm}^3$ a $0^\circ\text{C}, 1\text{ atm}$ conforme ISO 6976:2016) com o valor registrado na base de hidrogênio (ver [[Hidrogenio-e-Termoquimica-Biomassa]])?

## 4. Literatura Verificada, Parâmetros Candidatos e Evoluções (Ciclo Inaugural)

### 4.1. Artigos Fichados (`01-Literatura/`)
- **Seminais:** [[LIT-2009-Angelidaki-Protocolo-BMP-Residuos-Culturas|Angelidaki et al. (2009) — Protocolo BMP IWA]], [[LIT-2011-Raposo-Estudo-Interlaboratorial-BMP-Cinetica|Raposo et al. (2011) — Interlaboratorial BMP & k de 1ª Ordem]], [[LIT-2017-Calabro-Pretratamento-BMP-Gompertz-Opuntia|Calabrò et al. (2017) — Pré-tratamento, BMP e Gompertz em Opuntia]].
- **Fronteira (2023–2026):** [[LIT-2023-Rizzioli-Biometano-Reologia-Diluicao-Opuntia|Rizzioli et al. (2023) — Reologia e Baixa Diluição em Opuntia]], [[LIT-2025-Alkhrissat-Codigestao-Esterco-Bovino-Gompertz|Alkhrissat & Matarneh (2025) — Co-digestão Bovina e Gompertz Modificado]], [[LIT-2026-Barros-Biogas-Opuntia-Reciclo-Lodo-Semiarido|Barros et al. (2026) — Opuntia stricta no Semiárido BR com Reciclo de Lodo]].

### 4.2. Parâmetros Candidatos (`06-Parametros-Candidatos/`)
- [[PARAM-Biogas-BMP-Opuntia-Semiarido-Reciclo|BMP de Palma Forrageira sem Pré-Tratamento Químico (0.210 / 0.249 / 0.289 Nm3 CH4/kg VS)]]
- [[PARAM-Biogas-Constante-Cinetica-Primeira-Ordem|Constante Cinética de Primeira Ordem em Ensaios BMP (0.23 / 0.24 / 0.31 d^-1)]]

### 4.3. Propostas de Evolução (`04-Laboratorio-Evolucao/`)
- [[EVO-001-Curva-Cinetica-Gompertz-e-Efeito-Termico-Biogas|EVO-001 — Curva Cinética Gompertz/1ª Ordem e Efeito Térmico]] (`2-Hipotese-Simulacao`)
- [[EVO-002-Propagacao-Incerteza-Monte-Carlo-Sobol-Bioenergia-H2|EVO-002 — Propagação Monte Carlo e Sobol/Jansen em Bioenergia e H2]] (`2-Hipotese-Simulacao`)
- [[EVO-003-Balanco-Hidrico-Sazonal-Opuntia-Digestato-INMET|EVO-003 — Balanço Hídrico Sazonal (Opuntia + Digestato + INMET)]] (`1-Estudo`)

## 5. Conexões no Cofre

- Interface direta com reforma catalítica de biogás: [[Hidrogenio-e-Termoquimica-Biomassa]]
- Biomassa lenhosa e PMFS: [[Manejo-Florestal-Caatinga-e-PMFS]]
- Disponibilidade hídrica e secas sazonais: [[Climatologia-INMET-e-Geoespacial]]
- Prototipação cinética e propagação de incertezas: [[Metodos-Numericos-e-Simulacao-Web-Python]]
- Registro do ciclo inaugural: [[2026-12-29-Ciclo-Inaugural]]
