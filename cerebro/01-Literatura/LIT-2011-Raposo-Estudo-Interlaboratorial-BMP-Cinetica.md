---
title: "Biochemical methane potential (BMP) of solid organic substrates: evaluation of anaerobic biodegradability using data from an international interlaboratory study"
tipo_nota: literatura
dominio: biogas
perfil_impacto: seminal
autores: "Raposo et al."
ano: 2011
periodico: "Journal of Chemical Technology & Biotechnology"
doi_url: "https://doi.org/10.1002/jctb.2622"
tipo_estudo: EXPERIMENTAL
escala: laboratorio
aplicabilidade_semiarido: contextual
citacoes_aprox: 723
data_leitura: 2026-12-29
agente_responsavel: curador-literatura-cientifica
tags:
  - cerebro
  - literatura
  - dominio/biogas
---

# Biochemical methane potential (BMP) of solid organic substrates: evaluation of anaerobic biodegradability using data from an international interlaboratory study

Navegação: [[00-Home-Super-Cerebro]] | [[Base-Literatura.base]] | [[Biogas-e-Biodigestao-Semiarido]]

> [!abstract] Síntese Científica Verificável
> Estudo experimental interlaboratorial internacional avaliando o Potencial Bioquímico de Metano (BMP), a fração de biotransformação anaeróbia e as constantes cinéticas de primeira ordem ($k$) para três substratos de controle positivo (amido, celulose e gelatina) e uma biomassa vegetal bruta (feijão-mungo) sob duas razões inóculo/substrato ($\text{ISR} = 2$ e $\text{ISR} = 1$). Demonstra que a extensão final de biodegradação ($85\%\text{–}88\%$) é pouco sensível à origem do inóculo, enquanto as taxas cinéticas de primeira ordem ($0{,}23$ a $0{,}31\text{ d}^{-1}$) exibem dispersão significativa entre configurações experimentais.

## 1. Metadados e Proveniência

- **Autores / Ano:** Francisco Raposo, Victoria Fernández-Cegrí, M. Angeles De la Rubia, Rafael Borja, Fabrice Béline, Cristina Cavinato, Göksel Niyazi Demirer, Belén Fernández et al. (2011 — 21 autores).
- **Periódico:** *Journal of Chemical Technology & Biotechnology*
- **DOI / URL Oficial:** `https://doi.org/10.1002/jctb.2622` (OpenAlex ID: `https://openalex.org/W1979754465`)
- **Tipo de Estudo:** `EXPERIMENTAL`
- **Escala:** `laboratorio`
- **Perfil de Impacto:** `seminal` (`723` citações registradas no OpenAlex em 2026-12-29)
- **Aplicabilidade ao Semiárido / Caatinga:** `contextual`

## 2. Parâmetros e Equações Extraídas

| Parâmetro | Faixa (mín / típico / máx) | Unidade | Condições / Escala | Status PITS |
| :--- | :---: | :---: | :--- | :---: |
| `k_hidrolise_primeira_ordem_bmp` | `0.23 / 0.24 / 0.31` | $\text{d}^{-1}$ | Médias interlaboratoriais reportadas para as 5 séries ($0{,}24 \pm 0{,}14$; $0{,}23 \pm 0{,}15$; $0{,}27 \pm 0{,}13$; $0{,}31 \pm 0{,}17$; $0{,}23 \pm 0{,}13\text{ d}^{-1}$) em batelada ($\text{ISR} \in \{1, 2\}$) | `CANDIDATO_EM_ESTUDO` ([[PARAM-Biogas-Constante-Cinetica-Primeira-Ordem]]) |
| `bmp_controles_referencia` | `350 / 370 / 380` | $\text{mL CH}_4\text{/g VS}_{\text{add}}$ | Médias reportadas: amido $350 \pm 33$, celulose $350 \pm 29$, gelatina $380 \pm 42$, feijão-mungo $370 \pm 36$ ($\text{ISR}=2$) e $370 \pm 35$ ($\text{ISR}=1$) | Referência de validação cinética |

## 3. Limitações e Condições de Contorno

- Os substratos avaliados (amido, celulose microcristalina, gelatina e feijão-mungo) possuem menor teor de lignina recalcitrante que dejetos de ruminantes em pasto nativo seco da Caatinga, funcionando como envelope cinético superior de hidrólise em regime mesofílico idealizado (`contextual`).
- Os desvios-padrão interlaboratoriais em $k$ ($\pm 0{,}13$ a $\pm 0{,}17\text{ d}^{-1}$) comprovam a necessidade de propagar incerteza paramétrica em vez de adotar constante cinética determinística única.

## 4. Conexões no Cofre

- Domínio relacionado: [[Biogas-e-Biodigestao-Semiarido]]
- Protocolo base IWA: [[LIT-2009-Angelidaki-Protocolo-BMP-Residuos-Culturas]]
- Parâmetro candidato extraído: [[PARAM-Biogas-Constante-Cinetica-Primeira-Ordem]]
- Propostas de evolução vinculadas: [[EVO-001-Curva-Cinetica-Gompertz-e-Efeito-Termico-Biogas]] e [[EVO-002-Propagacao-Incerteza-Monte-Carlo-Sobol-Bioenergia-H2]]
