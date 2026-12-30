---
title: "Green Hydrogen Production from Biogas or Landfill Gas by Steam Reforming or Dry Reforming: Specific Production and Energy Requirements"
tipo_nota: literatura
dominio: hidrogenio
perfil_impacto: fronteira
autores: "Singh et al."
ano: 2025
periodico: "Energies"
doi_url: "https://doi.org/10.3390/en18102631"
tipo_estudo: SIMULACAO
escala: industrial
aplicabilidade_semiarido: media
citacoes_aprox: 32
data_leitura: 2026-12-29
agente_responsavel: curador-literatura-cientifica
tags:
  - cerebro
  - literatura
  - dominio/hidrogenio
---

# Green Hydrogen Production from Biogas or Landfill Gas by Steam Reforming or Dry Reforming: Specific Production and Energy Requirements

Navegação: [[00-Home-Super-Cerebro]] | [[Base-Literatura.base]] | [[Hidrogenio-e-Termoquimica-Biomassa]]

> [!abstract] Síntese Científica Verificável
> Comparação termodinâmica e energética em Aspen Plus entre Reforma a Vapor de Metano/Biogás (SMR/BSR) e Reforma a Seco (DMR) sob variação de temperatura, pressão, razão $S/C$ e composição do gás. A rota a vapor (SMR) alcançou rendimentos específicos superiores de hidrogênio ($0{,}14\text{–}0{,}19\text{ kg H}_2\text{/Nm}^3$ de biogás alimentado) e menor consumo energético específico ($0{,}048\text{–}0{,}075\text{ MWh/kg H}_2$) frente à reforma a seco ($0{,}104\text{–}0{,}136\text{ kg H}_2\text{/Nm}^3$ e $0{,}072\text{–}0{,}079\text{ MWh/kg H}_2$), demandando adicionalmente $1{,}4\text{–}2{,}1\text{ Nm}^3$ de biogás combustível por $\text{Nm}^3$ de biogás processado para suprir a endotermia da reforma.

## 1. Metadados e Proveniência

- **Autores / Ano:** Dhruv Singh, Piero Sirini, Lidia Lombardi (2025).
- **Periódico:** *Energies*
- **DOI / URL Oficial:** `https://doi.org/10.3390/en18102631` (OpenAlex ID: `https://openalex.org/W4410521361`)
- **Tipo de Estudo:** `SIMULACAO` (modelagem de processo em Aspen Plus)
- **Escala:** `industrial`
- **Perfil de Impacto:** `fronteira` (`32` citações registradas no OpenAlex em 2026-12-29)
- **Aplicabilidade ao Semiárido / Caatinga:** `media`

## 2. Parâmetros e Equações Extraídas

| Parâmetro | Faixa (mín / típico / máx) | Unidade | Condições / Escala | Status PITS |
| :--- | :---: | :---: | :--- | :---: |
| `rendimento_especifico_h2_biogas_smr` | `0.14 / null / 0.19` | $\text{kg H}_2\text{/Nm}^3\text{ biogás}$ | Reforma a vapor (SMR) em Aspen Plus sob variação de $S/C$, $T$, $P$ e composição de biogás | `CANDIDATO_EM_ESTUDO` ([[PARAM-H2-Rendimento-Especifico-BSR-Biogas]]) |
| `consumo_energetico_especifico_smr_biogas` | `0.048 / null / 0.075` | $\text{MWh/kg H}_2$ | Demanda energética específica da rota SMR; requer $1{,}4\text{–}2{,}1\text{ Nm}^3$ de biogás térmico auxiliar por $\text{Nm}^3$ reformado | Evidência para [[EVO-002-Propagacao-Incerteza-Monte-Carlo-Sobol-Bioenergia-H2]] |

## 3. Limitações e Condições de Contorno

- **Checagem estequiométrica PITS (`vibe-math`):** Para biogás típico a $60\%\text{ CH}_4$ e densidade normal ISO 6976:2016 ($\rho_{\text{CH}_4} = 0{,}7168\text{ kg/Nm}^3$ a $0^\circ\text{C}, 1\text{ atm}$), a faixa $0{,}14\text{–}0{,}19\text{ kg H}_2\text{/Nm}^3\text{ biogás}$ equivale a $2{,}59\text{–}3{,}52\text{ mol H}_2\text{/mol CH}_4$ na alimentação do reformador — estritamente abaixo do teto estequiométrico molecular de $4{,}0\text{ mol H}_2\text{/mol CH}_4$ da Rota B.
- O dado de $1{,}4\text{–}2{,}1\text{ Nm}^3$ de biogás auxiliar queimado no forno por $\text{Nm}^3$ de carga reformada alerta que uma planta autossuficiente termicamente sem aproveitamento do *off-gas* da PSA converteria apenas uma fração do biogás bruto como matéria-prima reacional.

## 4. Conexões no Cofre

- Domínios relacionados: [[Hidrogenio-e-Termoquimica-Biomassa]] e [[Biogas-e-Biodigestao-Semiarido]]
- Parâmetro candidato extraído: [[PARAM-H2-Rendimento-Especifico-BSR-Biogas]]
- Propagação de incerteza nas rotas energéticas: [[EVO-002-Propagacao-Incerteza-Monte-Carlo-Sobol-Bioenergia-H2]]
