# Especificação Metodológica do Modelo IPSE — Plataforma PITS
**Plataforma de Inteligência Territorial Socioenergética (PITS)**  
*Documento de formalização matemática e metodológica atualizado.*

---

## 1. Visão Geral e Lentes Analíticas

O **Índice de Potencial Socioenergético (IPSE)** orienta o planejamento territorial integrado e a transição energética justa no semiárido brasileiro (Bioma Caatinga). Para resolver a tensão entre eficiência técnica e priorização social identificada na auditoria metodológica, a plataforma implementa **duas lentes analíticas complementares** e uma **Matriz de Quadrantes (PEL × IVS)**:

1. **Lente de Prontidão Bioenergética (Eq. 6 do Artigo):**
   $$\text{IPSE}_{\text{prontidão}} = \frac{\text{PEL}}{\text{IVS}^*}$$
   Mede o excedente energético por unidade de vulnerabilidade social — útil para identificar municípios com infraestrutura social mais estruturada para absorver cadeias bioenergéticas.
2. **Lente de Prioridade de Inclusão Social:**
   $$\text{IPSE}_{\text{inclusão}} = \text{PEL} \times \text{IVS}^*$$
   Combina diretamente oferta biofísica de biomassa com severidade das carências sociais — destacando municípios onde o investimento socioenergético tem maior impacto de inclusão.

> [!IMPORTANT]
> **Separação entre Núcleo do IPSE e Indicadores de Apoio:**  
> Os indicadores setoriais de apoio — **IB** (Cobertura Nativa), **IIE** (Práticas Agroecológicas e Energia Rural) e **IGL** (Gestão de Resíduos e Associativismo) — **não integram a fórmula do IPSE**. Todos possuem fórmulas transparentes e equiponderadas sobre dados oficiais.

---

## 2. Equações do Modelo

### 2.1. Potencial Energético Local da Biomassa (PEL) — Equação (2)

$$\text{PEL}_m = A_{i,m} \cdot f_i \cdot Y_i \cdot \text{PCI}_i \cdot \eta_i \quad [\text{GJ}\cdot\text{ano}^{-1}]$$

Conversão para matriz elétrica: $1\text{ MWh} = 3,6\text{ GJ}$.

A plataforma disponibiliza **dois regimes paramétricos explícitos**:
- **Caatinga Nativa sob PMFS (Padrão):** $Y_i = 2,1\text{ t}\cdot\text{ha}^{-1}\cdot\text{ano}^{-1}$ (faixa $1,5\text{–}4,0\text{ t}\cdot\text{ha}^{-1}\cdot\text{ano}^{-1}$, Gariglio et al., 2010 / Rede de Manejo Florestal da Caatinga) e fração sustentável rotativa $f_i = 0,20$ (ciclo de 15–20 anos).
- **Floresta Energética / Teto do Artigo:** $Y_i = 10,0\text{ t}\cdot\text{ha}^{-1}\cdot\text{ano}^{-1}$ (faixa $8,0\text{–}15,0$, Drumond, 2013) e $f_i = 1,0$, permitindo reprodução exata da Seção 4 do manuscrito.

Parâmetros termoquímicos: $\text{PCI}_i = 16,5\text{ MJ}\cdot\text{kg}^{-1}$ (faixa $15\text{–}18$) e $\eta_i = 0,25$ (faixa $0,20\text{–}0,30$).

---

### 2.2. Índice de Vulnerabilidade Social Municipal (IVS) — Equação (4)

Fundamentado integralmente em **4 dimensões reais do IBGE Censo Demográfico 2022**:

$$\text{IVS}_m = \sum_{k=1}^{4} w_k \cdot C_{k,m}, \quad \sum w_k = 1$$

1. $C_{1,m}$ (**Água**): Domicílios sem ligação à rede geral de água (*Tabela 6803*).
2. $C_{2,m}$ (**Esgoto**): Domicílios sem rede coletora ou fossa séptica adequada (*Tabela 6806*).
3. $C_{3,m}$ (**Lixo**): Domicílios sem coleta direta sistemática (*Tabela 6892*).
4. $C_{4,m}$ (**Déficit de Renda**): $\max(0,\ 1 - \text{Rendimento Mediano}_{2022} / 1212)$, onde o rendimento nominal mediano mensal (14+ anos) vem da *Tabela 10299* e R\$ 1.212,00 é o salário mínimo vigente em 2022 (Lei nº 14.358/2022).

- **Vetor de Pesos Padrão Unificado:** $w = [0,25;\ 0,25;\ 0,25;\ 0,25]$ (equiponderado, ajustável globalmente entre telas e relatórios).
- **Direção:** **IVS alto = MAIOR vulnerabilidade social**.

---

### 2.3. IVS Ajustado (IVS*) e Critério Climático INMET — Equação (5)

$$\text{IVS}^*_m = \max\left(\text{IVS}_m \cdot (1 + \delta_{\text{seca}, m}),\ \epsilon_{\text{floor}}\right), \quad \epsilon_{\text{floor}} = 0,05$$

- As **Normais Climatológicas 1991–2020** (API INMET N208) fornecem a referência pluviométrica local de cada município (por distância Haversine à estação WMO mais próxima).
- Para séries anuais recentes (BDMEP 2024), aplica-se o **critério de completude WMO ($\ge 80\%$ das 8.784 horas do ano)**. Estações abaixo de 80% são declaradas como *"Série 2024 incompleta"* para evitar falsos diagnósticos de seca.

---

### 2.4. Normalização Min-Max e Matriz de Quadrantes (PEL × IVS)

A normalização Min-Max ($[0, 1]$) é estritamente **relativa aos 10 municípios-piloto avaliados**. Complementarmente, a plataforma classifica cada município em 4 quadrantes definidos pelas medianas do grupo ($\text{Mediana}(\text{PEL})$ e $\text{Mediana}(\text{IVS})$):
1. **Prioridade de Inclusão Socioenergética** (Alto PEL + Alto IVS)
2. **Pronto para Escala Bioenergética** (Alto PEL + Baixo IVS)
3. **Urgência Social e Restauração** (Baixo PEL + Alto IVS)
4. **Conservação e Eficiência** (Baixo PEL + Baixo IVS)

---

## 3. Indicadores de Apoio Transparentes

| Sigla | Nome | Fórmula Transparente | Fontes Oficiais |
| :---: | :--- | :--- | :--- |
| **IB** | Cobertura Nativa | $\text{Área Nativa} / \text{Área Mapeada}$ | MapBiomas Col. 11 (2025) |
| **IIE** | Práticas Agroecológicas e Solar | $\frac{1}{4}(\text{SAFs}_{norm} + \text{AdubOrg}_{norm} + \text{ATER}_{norm} + \text{Solar}_{norm})$ | IBGE Censo Agro 2017 |
| **IGL** | Resíduos e Associativismo | $0,50 \cdot \text{IQM} + 0,50 \cdot (\text{Associativismo\%} / 100)$ | IPECE IQM 2026 & Censo Agro 2017 |
