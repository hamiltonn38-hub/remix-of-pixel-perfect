---
title: "A multi-objective synergistic optimization model considering the water-energy-food-carbon nexus and bioenergy"
tipo_nota: literatura
dominio: socioeconomia_ipse
perfil_impacto: fronteira
autores: "Yang et al."
ano: 2025
periodico: "Agricultural Water Management"
doi_url: "https://doi.org/10.1016/j.agwat.2025.109431"
tipo_estudo: SIMULACAO
escala: nacional
aplicabilidade_semiarido: media
citacoes_aprox: 36
data_leitura: 2026-12-29
agente_responsavel: curador-literatura-cientifica
tags:
  - cerebro
  - literatura
  - dominio/socioeconomia
  - dominio/simulacao
---

# A multi-objective synergistic optimization model considering the water-energy-food-carbon nexus and bioenergy

Navegação: [[00-Home-Super-Cerebro]] | [[Base-Literatura.base]] | [[Vulnerabilidade-Socioeconomica-e-IPSE]] | [[Metodos-Numericos-e-Simulacao-Web-Python]]

> [!abstract] Síntese Científica Verificável
> Modelo de otimização sinérgica multiobjetivo acoplado ao método do ponto ideal (ponto utopia) sob o nexo água-energia-alimento-carbono para planejamento territorial agroenergético sob escassez hídrica. Na solução ótima do estudo de caso regional ($6{,}76 \times 10^4\text{ ha}$ cultivados), a produção bioenergética atingiu $1{,}17 \times 10^{12}\text{ J}$ ($70{,}50\%$ provenientes de dejetos pecuários — $8{,}27 \times 10^{11}\text{ J}$ — e $29{,}50\%$ de resíduos agrícolas), reequilibrando a captação hídrica entre água superficial ($1{,}93 \times 10^8\text{ m}^3$) e subterrânea ($0{,}41 \times 10^8\text{ m}^3$) e minimizando emissões de $\text{CO}_2$ e $\text{CH}_4$.

## 1. Metadados e Proveniência

- **Autores / Ano:** Gaiqiang Yang, Yuxin Su, Lijuan Huo, Dongpeng Guo, Yusi Wu (2025).
- **Periódico:** *Agricultural Water Management*
- **DOI / URL Oficial:** `https://doi.org/10.1016/j.agwat.2025.109431` (OpenAlex ID: `https://openalex.org/W4408562186`)
- **Tipo de Estudo:** `SIMULACAO` (otimização multiobjetivo com seleção por ponto ideal)
- **Escala:** `nacional` / bacia hidrográfica regional
- **Perfil de Impacto:** `fronteira` (`36` citações registradas no OpenAlex em 2026-12-29)
- **Aplicabilidade ao Semiárido / Caatinga:** `media`

## 2. Parâmetros e Equações Extraídas

| Parâmetro | Faixa (mín / típico / máx) | Unidade | Condições / Escala | Status PITS |
| :--- | :---: | :---: | :--- | :---: |
| `participacao_pecuaria_bioenergia_nexo` | `— / 70.50 / —` | $\%$ do potencial bioenergético | Solução multiobjetivo ótima ($8{,}27 \times 10^{11}\text{ J}$ pecuária vs. $3{,}45 \times 10^{11}\text{ J}$ agrícola) sob restrição hídrica e de carbono | Fundamenta [[EVO-004-Otimizacao-Multiobjetivo-Pareto-PEL-IVS-Agua]] |

## 3. Limitações e Condições de Contorno

- O método de seleção do joelho da fronteira pela distância euclidiana mínima ao ponto ideal/utopia normalizado coincide estruturalmente com o critério já utilizado em `calcFronteiraParetoSimulador` (`src/lib/calcSensibilidade.ts`), validando sua extensão de 2 objetivos ($\Delta\text{PEL}$, $-\Delta\text{IVS}$) para 3 objetivos explícitos incluindo demanda/estresse hídrico territorial.
- A componente monetária do artigo original **não é transferível** para a PITS (que veda projeções financeiras sem base pública municipal auditável no Ceará), aproveitando-se exclusivamente a formulação biofísica multiobjetivo (energia $\times$ vulnerabilidade social $\times$ balanço hídrico/emissões).

## 4. Conexões no Cofre

- Domínios e MOCs relacionados: [[Vulnerabilidade-Socioeconomica-e-IPSE]], [[Climatologia-INMET-e-Geoespacial]] e [[Metodos-Numericos-e-Simulacao-Web-Python]]
- Proposta de evolução fundamentada: [[EVO-004-Otimizacao-Multiobjetivo-Pareto-PEL-IVS-Agua]]
