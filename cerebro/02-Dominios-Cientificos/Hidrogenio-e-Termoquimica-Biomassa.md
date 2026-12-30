---
title: "Hidrogênio e Termoquímica de Biomassa"
tipo_nota: dominio
dominio: hidrogenio
ultima_atualizacao: 2026-12-29
agente_responsavel: cientista-hidrogenio-termoquimica
tags:
  - cerebro
  - dominio/hidrogenio
---

# Hidrogênio e Termoquímica de Biomassa

Navegação: [[00-Home-Super-Cerebro]] | [[Curriculo-Continuo-e-Lacunas]] | [[Inventario-Sincronizado-PITS]]

**Plataforma de Inteligência Territorial Socioenergética (PITS)** — Fundamentado em `docs/MODELO_H2.md` e `data/literature/h2_parametros.csv`.

> [!important] Rótulo Obrigatório de Transparência
> *"Potencial teórico-tecnológico. Não é projeto de engenharia nem previsão de produção comercial."*

## 1. Limites Estequiométricos Fundamentais

### 1.1. Rota A — Biomassa Lignocelulósica ($\text{CH}_m\text{O}_n$)

A partir da análise elementar mássica base seca ($C$, $H$, $O$):

$$m = \frac{H / 1{,}008}{C / 12{,}011}, \qquad n = \frac{O / 16{,}000}{C / 12{,}011}$$

Sob gaseificação a vapor com reação global de deslocamento gás-água (*Water-Gas Shift* — WGS) completa:

$$\text{CH}_m\text{O}_n + (2 - n)\text{H}_2\text{O} \longrightarrow \text{CO}_2 + \left(2 - n + \frac{m}{2}\right)\text{H}_2$$

$$Y_{H2, mol}^{max} = 2 - n + \frac{m}{2} \quad [\text{mol } H_2\text{ / mol C}]$$

$$y_{H2, mass}^{max} = \frac{\left(2 - n + \frac{m}{2}\right) \cdot 2{,}016}{12{,}011 + 1{,}008 \cdot m + 16{,}000 \cdot n} \quad \left[\frac{\text{kg } H_2}{\text{kg biomassa seca}}\right]$$

### 1.2. Rota B — Reforma a Vapor de Metano Biogênico (BSR)

$$\text{CH}_4 + 2\text{H}_2\text{O} \longrightarrow \text{CO}_2 + 4\text{H}_2$$

Rendimento estequiométrico máximo molar: $4{,}0\text{ mol } H_2\text{ / mol } CH_4$. Em base mássica:

$$y_{H2, CH4}^{max} = 4{,}0 \times \frac{2{,}016}{16{,}043} \approx 0{,}5027 \quad \left[\frac{\text{kg } H_2}{\text{kg } CH_4}\right]$$

## 2. Equações Operacionais da Plataforma

### 2.1. Rota A — Gaseificação Termoquímica

$$m_{H2, A} = A_i \cdot Y_i \cdot f_i \cdot 1000 \cdot (1 - u_i) \cdot y_{H2, i} \quad [\text{kg } H_2\text{/ano}]$$

$$\text{PEL}_{H2, A} = \frac{m_{H2, A} \cdot \text{PCI}_{H2}}{3600} \quad [\text{MWh PCI/ano}]$$

Onde $\text{PCI}_{H2} = 120{,}0\text{ MJ/kg} = 33{,}33\text{ kWh/kg}$; $u_i = 0$ sempre que $Y_i$ já estiver em matéria seca ($2{,}1\text{ t MS/ha/ano}$ na Caatinga sob PMFS com $f_i = 0{,}20$; $15{,}0\text{ t MS/ha/ano}$ em cultivo agrícola simulado de palma com $f_i = 1{,}0$, nunca sobre área nativa).

### 2.2. Rota B — BSR + Purificação PSA

$$m_{CH4} = V_{CH4} \cdot \rho_{CH4}, \qquad m_{H2, bruto} = m_{CH4} \cdot y_{mol} \cdot \frac{M_{H2}}{M_{CH4}}$$

$$m_{H2, liquido} = m_{H2, bruto} \cdot (1 - \text{loss}_{PSA}), \qquad \text{PEL}_{H2, B} = \frac{m_{H2, liquido} \cdot \text{PCI}_{H2}}{3600}$$

Onde $y_{mol} \in [2{,}40;\ 2{,}75;\ 2{,}95]\text{ mol } H_2\text{/mol } CH_4$ e $\text{loss}_{PSA} \in [0{,}10;\ 0{,}18;\ 0{,}25]$ (recuperação PSA de $75\%$ a $90\%$).

### 2.3. Footprint Hídrico Estequiométrico e Eficiência Térmica

$$\frac{M_{H2O}}{M_{H2}} = \frac{18{,}015}{2{,}016} \approx 8{,}936 \approx 9{,}0\text{ kg } H_2O\text{/kg } H_2$$

$$\text{Demanda Mínima de Água} = \frac{m_{H2} \cdot 8{,}936}{1000} \quad [\text{m}^3\text{ água de reação/ano}]$$

$$\eta_{th, A} = \frac{m_{H2} \cdot \text{PCI}_{H2}}{m_{biomassa} \cdot \text{PCI}_{biomassa}} \times 100\%, \qquad \eta_{th, B} = \frac{m_{H2, liquido} \cdot \text{PCI}_{H2}}{m_{CH4} \cdot \text{PCI}_{CH4}} \times 100\%$$

## 3. Espécies da Caatinga e TRLs Catalogados (`h2_parametros.csv`)

| Espécie / Rota | C (%) | H (%) | O (%) | PCI (MJ/kg) | $y_{H2}^{max}$ (kg/kg) | TRL |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Sabiá (*Mimosa caesalpiniifolia*) | 47,0 | 5,8 | 43,0 | 16,8 | 0,1687 | — |
| Jurema-preta (*Mimosa tenuiflora*) | 47,0 | 5,5 | 41,5 | 17,2 | 0,1663 | — |
| Angico (*Anadenanthera colubrina*) | 47,6 | 5,6 | 42,0 | 16,9 | 0,1663 | — |
| Catingueira (*Cenostigma pyramidale*) | 47,2 | 5,8 | 43,2 | 16,7 | 0,1681 | — |
| Juazeiro (*Sarcomphalus joazeiro*) | 47,3 | 5,7 | 43,5 | 16,4 | 0,1669 | — |
| Palma forrageira (*Opuntia ficus-indica*) | 38,2 | 5,1 | 48,5 | 14,5 | 0,1542 | — |
| Gaseificação a vapor (DFB) | — | — | — | — | — | 7–8 |
| Gaseificação ar-vapor | — | — | — | — | — | 6–7 |
| Gaseificação $O_2$-vapor | — | — | — | — | — | 6–7 |
| Pirólise rápida + Reforma | — | — | — | — | — | 4–5 |
| Reforma de biogás (BSR) | — | — | — | — | — | 8–9 |

## 4. Guardrails e Exclusões Metodológicas

1. **Neutralidade estrita:** $\Delta\text{IPSE} = 0$ — o módulo de $H_2$ é estritamente satélite.
2. **Faixas obrigatórias:** exibir sempre regimes **Conservador**, **Típico** e **Otimista**.
3. **Barreira termodinâmica:** nenhum rendimento $y_{H2,i}$ pode violar o teto estequiométrico molecular.
4. **Exclusão de estimativas monetárias sem lastro:** não calcular preços por massa nem custos nivelados de hidrogênio na ausência de bases públicas auditáveis de capital, logística e operação para o Semiárido.
5. **Exclusão de fermentação escura (`SEM_FONTE`):** TRL baixo (2–3) e dependência severa de pré-tratamento enzimático sem repetibilidade consolidada para a flora da Caatinga.
6. **Exclusão de equivalências populistas:** não converter $H_2$ teórico em número de veículos ou residências abastecidas.
7. **Água de reação $\ne$ consumo total:** sempre explicitar que $8{,}936\text{ kg } H_2O/\text{kg } H_2$ cobre apenas a reação WGS, excluindo resfriamento, vapor em excesso ($S/B$, $S/C$) e purificação.

## 5. Questões Científicas Abertas e Auditorias de Coerência

- **Lacuna `rendimento_h2_campo_uece` (`SEM_FONTE`):** existem resultados experimentais abertos publicados pela iniciativa UECE/Nutec/Irede com espécies nativas/adaptadas da Caatinga?
- **Auditoria de condição de referência de $\rho_{CH4}$:** `data/literature/h2_parametros.csv` registra `0.657 kg/Nm3` enquanto `bioenergia_parametros.csv` e a ISO 6976:2016 a $0^\circ\text{C}, 1\text{ atm}$ usam `0.7168 kg/Nm3`. Verificar exatamente a temperatura/pressão de referência antes de qualquer harmonização em `src/lib/`.
- **Reconciliação textual em `docs/MODELO_H2.md`:** o texto da Seção 2.1 menciona faixa `0,145–0,155 kg/kg` enquanto a tabela da Seção 5 lista `0,1663–0,1687 kg/kg` (calculados em base seca isenta de cinzas pela Eq. da Seção 2.1). Auditar impacto da fração de cinzas nas espécies lenhosas da Caatinga.
- **Cinzas e álcalis em palma forrageira:** qual o impacto do elevado teor de cinzas/minerais de *Opuntia ficus-indica* sobre formação de alcatrão, sinterização de leito e envenenamento de catalisadores de níquel?
- **Auditoria de DOI:** confirmar em CrossRef/OpenAlex o DOI exato de *Cenostigma pyramidale* em `h2_parametros.csv` (linha 29 registra prefixo distinto de `10.1590/2179-8087.026716`).

## 6. Literatura Verificada, Parâmetros Candidatos e Evoluções (Ciclo Inaugural)

### 6.1. Artigos Fichados (`01-Literatura/`)
- **Seminal:** [[LIT-2013-Sandeep-Gaseificacao-Oxi-Vapor-Biomassa-H2|Sandeep & Dasappa (2013) — Gaseificação Oxi-Vapor de Biomassa em Reator Downdraft]].
- **Fronteira (2023–2025):** [[LIT-2023-Brito-Reforma-Vapor-Syngas-Biomassa-H2|Brito et al. (2023) — Reforma a Vapor de Gás de Gaseificação (Aspen Plus + Bancada)]], [[LIT-2025-Singh-Reforma-Vapor-Seca-Biogas-H2|Singh et al. (2025) — Reforma a Vapor (SMR/BSR) vs. Seca (DMR) de Biogás]].

### 6.2. Parâmetros Candidatos e Lacunas (`06-Parametros-Candidatos/`)
- [[PARAM-H2-Rendimento-Campo-Caatinga-UECE|Lacuna SEM_FONTE — Rendimento Regional UECE/Nutec/Irede (null)]]
- [[PARAM-H2-Rendimento-Especifico-BSR-Biogas|Rendimento Específico de H2 por BSR de Biogás (0.14–0.19 kg H2/Nm3 biogás)]]

### 6.3. Propostas de Evolução (`04-Laboratorio-Evolucao/`)
- [[EVO-002-Propagacao-Incerteza-Monte-Carlo-Sobol-Bioenergia-H2|EVO-002 — Propagação Monte Carlo e Sobol/Jansen nas Camadas Satélites de Bioenergia e H2]] (`2-Hipotese-Simulacao`)

## 7. Conexões no Cofre

- Feedstock de metano biogênico: [[Biogas-e-Biodigestao-Semiarido]]
- Suprimento sustentável de biomassa seca: [[Manejo-Florestal-Caatinga-e-PMFS]]
- Equilíbrio e estresse hídrico regional: [[Climatologia-INMET-e-Geoespacial]]
- Simulação termoquímica (Cantera) e propagação de incertezas: [[Metodos-Numericos-e-Simulacao-Web-Python]]
- Registro do ciclo inaugural: [[2026-12-29-Ciclo-Inaugural]]
