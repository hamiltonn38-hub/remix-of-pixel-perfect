# Especificação Metodológica — Simulador Bioenergético (Biogás & Geração de Energia)
**Plataforma de Inteligência Territorial Socioenergética (PITS)**  
*Documento de formalização física, termodinâmica, balanço de massa e emissões para geração descentralizada de biogás, biometano, eletricidade e calor no Semiárido.*

---

## 1. Princípios de Rigor e Fronteiras do Modelo

1. **Neutralidade no Índice Territorial ($\Delta\text{IPSE} = 0$):** O Simulador Bioenergético é uma camada analítica satélite. Ele **não altera, não substitui e não recalcula** o $\text{IPSE}$, o $\text{IVS}$ ou o $\text{PEL}$ oficiais.
2. **Proibição de Dados Fictícios:** Todos os parâmetros físico-químicos e de eficiência vêm de literatura revisada por pares e bases institucionais catalogadas em [`data/literature/bioenergia_parametros.csv`](../data/literature/bioenergia_parametros.csv). Os efetivos pecuários municipais provêm do **IBGE PPM**, a extração de lenha do **IBGE PEVS 2025** e a área nativa do **MapBiomas Coleção 11**.
3. **Separação Estrita de Rotas de Uso Final:** A energia química recuperável do biogás (ou da biomassa sólida) é alocada **integralmente e de forma mutuamente exclusiva** a cada rota avaliada (**Elétrica**, **Cogeração CHP**, **Térmica/Cocção** ou **Biometano**). As rotas **nunca** são somadas entre si.
4. **Foco em Balanço Físico (v1):** A primeira versão modela exclusivamente massa, energia, dimensionamento do biodigestor, demanda hídrica de diluição e emissões evitadas — sem estimativas especulativas de CAPEX, OPEX, LCOE ou *payback*.
5. **Rótulo Fixo de Transparência:**
   > *"Potencial teórico-tecnológico. Não é projeto de engenharia nem previsão de produção comercial."*

---

## 2. Rota I — Biodigestão Anaeróbia, Biogás e Usos Finais

### 2.1. Potencial de Metano Biogênico ($V_{\text{CH}_4}$) e Biogás Bruto

Para o rebanho $s \in \{\text{bovino}, \text{suíno}, \text{caprino}, \text{ovino}\}$ (com inclusão opcional explícita de $\text{galináceos}$), aplicando fatores regionais do **IPCC (2019 Refinement, Vol. 4, Cap. 10, Tabelas 10.13A e 10.16A)**:

$$V_{\text{CH}_4, \text{reb}} = \sum_{s} \left( N_s \cdot \text{VS}_s \cdot 365 \cdot B_{0,s} \right) \cdot f_{\text{coleta}} \cdot \eta_{\text{bio}} \quad [\text{Nm}^3\text{ CH}_4\text{/ano}]$$

Opcionalmente, na co-digestão com **Palma forrageira** (*Opuntia ficus-indica*, área agrícola $A_{\text{palma}}$ simulada em $\text{ha}$):

$$V_{\text{CH}_4, \text{palma}} = A_{\text{palma}} \cdot Y_{\text{palma, MS}} \cdot 1000 \cdot f_{\text{VS/MS}} \cdot \text{BMP}_{\text{palma}} \cdot \eta_{\text{bio}} \quad [\text{Nm}^3\text{ CH}_4\text{/ano}]$$

Onde $Y_{\text{palma, MS}} = 15{,}0\text{ t MS}\cdot\text{ha}^{-1}\cdot\text{ano}^{-1}$, $f_{\text{VS/MS}} = 0{,}80$ e $\text{BMP}_{\text{palma}} \in [0{,}20;\ 0{,}26;\ 0{,}32]\text{ Nm}^3\text{ CH}_4\text{/kg VS}$.

O volume anual de biogás bruto e sua energia química primária (ISO 6976: $\text{PCI}_{\text{CH}_4} = 35{,}8\text{ MJ/Nm}^3$ a $0^\circ\text{C}, 1\text{ atm}$) são:

$$V_{\text{biogás}} = \frac{V_{\text{CH}_4, \text{total}}}{x_{\text{CH}_4}} \quad [\text{Nm}^3\text{/ano}], \qquad E_{\text{quim, GJ}} = \frac{V_{\text{CH}_4, \text{total}} \cdot 35{,}8}{1000} \quad [\text{GJ/ano}]$$

$$E_{\text{quim, MWh}} = \frac{E_{\text{quim, GJ}}}{3{,}6} \quad [\text{MWh/ano}]$$

---

### 2.2. Balanço de Sólidos Totais (TS), Água de Diluição e Dimensionamento do Biodigestor

Para explicitar a restrição hídrica do Semiárido, o volume de água de diluição resulta da conservação de Sólidos Totais ($TS$):

$$\text{TS}_{\text{col}, s} = \frac{N_s \cdot \text{VS}_s \cdot f_{\text{coleta}}}{r_{\text{VS/TS}}} \quad [\text{kg TS/dia}], \qquad r_{\text{VS/TS}} = 0{,}80\ (\text{ASABE D384.2})$$

$$Q_{\text{fresco}, s} = \frac{\text{TS}_{\text{col}, s}}{\text{TS}_{\text{fresco}, s} \cdot 1000} \quad [\text{m}^3\text{/dia}], \qquad Q_{\text{afluente}} = \frac{\sum_s \text{TS}_{\text{col}, s} + \text{TS}_{\text{palma}}}{\text{TS}_{\text{alvo}} \cdot 1000} \quad [\text{m}^3\text{/dia}]$$

$$Q_{\text{água}} = \max\left(0,\ Q_{\text{afluente}} - Q_{\text{fresco, total}}\right) \quad [\text{m}^3\text{/dia}]$$

O volume útil do biodigestor e a produção anual de biofertilizante líquido são dados por:

$$V_{\text{útil}} = Q_{\text{afluente}} \cdot \text{TRH} \quad [\text{m}^3], \qquad Q_{\text{biofert}} = Q_{\text{afluente}} \cdot 365 \cdot 0{,}96 \quad [\text{m}^3\text{/ano}]$$

*(A palma forrageira colhida in natura possui $\sim 91\%$ de umidade, isto é, $\text{TS}_{\text{fresco}} \approx 0{,}09$, próximo de $\text{TS}_{\text{alvo}} = 0{,}08$, reduzindo a necessidade relativa de água externa de diluição na co-digestão).*

---

### 2.3. Rotas Mutuamente Exclusivas de Uso Final

1. **Eletricidade (Motogerador ciclo Otto):** $\eta_e \in [0{,}28;\ 0{,}33;\ 0{,}38]$, fator de capacidade $\text{FC} \in [0{,}75;\ 0{,}80;\ 0{,}85]$:
   $$E_{\text{el}} = E_{\text{quim, MWh}} \cdot \eta_e \quad [\text{MWh/ano}], \qquad P_e = \frac{E_{\text{el}} \cdot 1000}{8760 \cdot \text{FC}} \quad [\text{kW}_e]$$
2. **Cogeração (CHP):** $\eta_{\text{th}} \in [0{,}42;\ 0{,}45;\ 0{,}47]$, garantindo pela 1ª Lei $\eta_e + \eta_{\text{th}} \le 85\%$:
   $$E_{\text{CHP}} = E_{\text{quim, MWh}} \cdot (\eta_e + \eta_{\text{th}}) \quad [\text{MWh/ano}]$$
3. **Uso Térmico & Cocção Rural:** $\eta_q \in [0{,}55;\ 0{,}60;\ 0{,}65]$:
   $$E_{\text{útil, GJ}} = E_{\text{quim, GJ}} \cdot \eta_q \quad [\text{GJ/ano}]$$
   Equivalência em botijões P13 (EPE BEN: $\text{PCI}_{\text{GLP}} = 46{,}47\text{ MJ/kg}$, $13\text{ kg} = 604{,}11\text{ MJ}$, eficiência de referência de fogão a GLP $\eta_{\text{GLP}} = 0{,}60$) e em lenha poupada (fogão tradicional $\eta_{\text{lenha}} = 0{,}15$, densidade $0{,}73\text{ t/m}^3$, estoque médio Caatinga IFN-CE $34{,}5\text{ t/ha}$):
   $$N_{\text{P13}} = \frac{E_{\text{útil, GJ}} \cdot 1000}{604{,}11 \cdot 0{,}60}, \qquad V_{\text{lenha}} = \frac{E_{\text{útil, GJ}}}{0{,}73 \cdot \text{PCI}_{\text{lenha}} \cdot 0{,}15} \quad [\text{m}^3\text{/ano}]$$
4. **Biometano (Upgrading ANP Res. 886/2022):** recuperação $r_{\text{upg}} \in [0{,}90;\ 0{,}95;\ 0{,}98]$:
   $$V_{\text{biometano}} = V_{\text{CH}_4, \text{total}} \cdot r_{\text{upg}} \quad [\text{Nm}^3\text{/ano}]$$

---

### 2.4. Balanço Transparente de Emissões Evitadas ($\text{tCO}_2\text{e/ano}$)

- **Substituição de GLP:** $\Delta_{\text{GLP}} = \frac{(E_{\text{útil, GJ}} / 0{,}60) \cdot 63{,}1}{1000}\ [\text{tCO}_2\text{/ano}]$ (IPCC 2006 Vol. 2, Tab. 2.2).
- **Substituição de eletricidade do SIN:** $\Delta_{\text{SIN}} = E_{\text{el}} \cdot \text{EF}_{\text{SIN}}$, com $\text{EF}_{\text{SIN}} \in [0{,}020;\ 0{,}029;\ 0{,}040]\text{ tCO}_2\text{/MWh}$ (MCTI SIRENE 2025).
- **Captura de $\text{CH}_4$ no manejo base:** utiliza obrigatoriamente o **Fator de Conversão de Metano ($\text{MCF}$)** do IPCC (2019, Vol. 4, Tab. 10.17) e $\text{GWP}_{100,\text{CH}_4\text{ biogênico}} = 27{,}0$ (IPCC AR6):
  $$\Delta_{\text{manejo}} = \frac{V_{\text{CH}_4, \text{total}} \cdot \text{MCF}_{\text{base}} \cdot 0{,}7168 \cdot 27{,}0}{1000} \quad [\text{tCO}_2\text{e/ano}]$$
  - *Pasto seco / extensivo:* $\text{MCF} \in [0{,}01;\ 0{,}015;\ 0{,}02]$ (evita superestimação artificial de créditos de carbono na Caatinga extensiva).
  - *Esterqueira líquida / lagoa descoberta ($>25^\circ\text{C}$):* $\text{MCF} \in [0{,}70;\ 0{,}75;\ 0{,}80]$.

---

## 3. Rota II — Geração Elétrica e Térmica por Biomassa Lenhosa Sólida

A biomassa seca anual elegível combina manejo rotativo sustentável (PMFS) da Caatinga nativa e SAFs produtivos:

$$M_{\text{seca}} = A_{\text{nativa}} \cdot f_i \cdot Y_i + A_{\text{SAF}} \cdot Y_{\text{SAF}} \quad [\text{t MS/ano}], \qquad E_{\text{prim, GJ}} = M_{\text{seca}} \cdot \text{PCI}_{\text{biomassa}}$$

Sobre $E_{\text{prim, MWh}} = E_{\text{prim, GJ}} / 3{,}6$, comparam-se 4 rotas tecnológicas auditadas (IEA Bioenergy Task 33 / IRENA / FAO):
- **Gaseificação + Motogerador (ICE):** $\eta_e \in [0{,}18;\ 0{,}22;\ 0{,}27]$
- **Ciclo Rankine a Vapor:** $\eta_e \in [0{,}20;\ 0{,}24;\ 0{,}28]$
- **Cogeração CHP Biomassa:** $\eta_e \in [0{,}18;\ 0{,}21;\ 0{,}24]$, $\eta_{\text{th}} \in [0{,}45;\ 0{,}50;\ 0{,}55]$ ($\eta_{\text{total}} \le 79\%$)
- **Uso Térmico Eficiente (Fogões/Fornos):** $\eta_{\text{th}} \in [0{,}30;\ 0{,}45;\ 0{,}65]$
