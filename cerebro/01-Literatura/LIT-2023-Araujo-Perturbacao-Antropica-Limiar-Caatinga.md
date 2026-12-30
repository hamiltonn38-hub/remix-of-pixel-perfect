---
title: "Human disturbance is the major driver of vegetation changes in the Caatinga dry forest region"
tipo_nota: literatura
dominio: caatinga_pmfs
perfil_impacto: fronteira
autores: "Araújo et al."
ano: 2023
periodico: "Scientific Reports"
doi_url: "https://doi.org/10.1038/s41598-023-45571-9"
tipo_estudo: SIMULACAO
escala: nacional
aplicabilidade_semiarido: alta
citacoes_aprox: 145
data_leitura: 2026-12-29
agente_responsavel: curador-literatura-cientifica
tags:
  - cerebro
  - literatura
  - dominio/caatinga
---

# Human disturbance is the major driver of vegetation changes in the Caatinga dry forest region

Navegação: [[00-Home-Super-Cerebro]] | [[Base-Literatura.base]] | [[Manejo-Florestal-Caatinga-e-PMFS]]

> [!abstract] Síntese Científica Verificável
> Modelagem ecológica em escala de todo o bioma Caatinga comparando a distribuição potencial de formações florestais e arbustivas (inferida por nicho climático/edáfico e grupos indicadores) com a cobertura atual remanescente. Demonstra que apenas $11{,}04\%$ da cobertura natural persiste em condição estrutural preservada na região, sendo apenas $4{,}34\%$ formação florestal arbórea densa, enquanto a conversão de uso do solo provocou expansão de $390\%$ de fisionomias arbustivas degradadas (*shrubland*), ultrapassando limiares ecológicos de persistência florestal especialmente nas zonas de menor precipitação.

## 1. Metadados e Proveniência

- **Autores / Ano:** Helder Farias Pereira de Araújo, Nathália Fernandes Canassa, Célia Cristina Clemente Machado, Marcelo Tabarelli (2023).
- **Periódico:** *Scientific Reports*
- **DOI / URL Oficial:** `https://doi.org/10.1038/s41598-023-45571-9` (OpenAlex ID: `https://openalex.org/W4387972256`; Europe PMC Open Access: `PMC10611708`)
- **Tipo de Estudo:** `SIMULACAO` (modelos de distribuição potencial confrontados com uso e cobertura atual)
- **Escala:** `nacional` (região da floresta tropical seca Caatinga)
- **Perfil de Impacto:** `fronteira` (`145` citações registradas no OpenAlex em 2026-12-29)
- **Aplicabilidade ao Semiárido / Caatinga:** `alta`

## 2. Parâmetros e Equações Extraídas

| Parâmetro | Faixa (mín / típico / máx) | Unidade | Condições / Escala | Status PITS |
| :--- | :---: | :---: | :--- | :---: |
| `cobertura_florestal_arborea_remanescente_caatinga` | `— / 4.34 / 11.04` | $\%$ do bioma | $4{,}34\%$ cobertura florestal arbórea estrita dentro de $11{,}04\%$ de cobertura natural estruturalmente íntegra; expansão de $390\%$ em fisionomia arbustiva | Fundamenta guardrail semântico `cobertura arbórea != vegetação nativa` |

## 3. Limitações e Condições de Contorno

- **Validação direta de guardrail semântico da PITS:** Confirma por que a PITS proíbe equiparar *cobertura arbórea* a *vegetação nativa total*: grande parte da vegetação nativa remanescente na Caatinga encontra-se em estágios arbustivos ou savânicos secundários, nos quais a aplicação indiscriminada de tetos de floresta energética ($10\text{ t/ha/ano}$) violaria limiares ecológicos de regeneração.
- Reforça a necessidade de priorizar portfólios de restauração florestal, SAFs e redução de pressão sobre lenha nativa nos municípios de maior vulnerabilidade hídrica e social (ver [[EVO-004-Otimizacao-Multiobjetivo-Pareto-PEL-IVS-Agua]]).

## 4. Conexões no Cofre

- Domínios relacionados: [[Manejo-Florestal-Caatinga-e-PMFS]] e [[Vulnerabilidade-Socioeconomica-e-IPSE]]
- Pares seminais de ecologia e biomassa da Caatinga: [[LIT-2017-Rito-Precipitacao-Perturbacao-Vegetacao-Caatinga]] e [[LIT-2020-Castanho-Biomassa-Aerea-Heterogeneidade-Caatinga]]
- Otimização territorial multiobjetivo: [[EVO-004-Otimizacao-Multiobjetivo-Pareto-PEL-IVS-Agua]]
