---
title: "Impact of anaerobic co-digestion of ryegrass (RG) and cow manure (CM) on methane production and kinetic analysis"
tipo_nota: literatura
dominio: biogas
perfil_impacto: fronteira
autores: "Alkhrissat & Matarneh"
ano: 2025
periodico: "Results in Engineering"
doi_url: "https://doi.org/10.1016/j.rineng.2025.104028"
tipo_estudo: EXPERIMENTAL
escala: bancada
aplicabilidade_semiarido: media
citacoes_aprox: 111
data_leitura: 2026-12-29
agente_responsavel: curador-literatura-cientifica
tags:
  - cerebro
  - literatura
  - dominio/biogas
---

# Impact of anaerobic co-digestion of ryegrass (RG) and cow manure (CM) on methane production and kinetic analysis

Navegação: [[00-Home-Super-Cerebro]] | [[Base-Literatura.base]] | [[Biogas-e-Biodigestao-Semiarido]]

> [!abstract] Síntese Científica Verificável
> Estudo experimental de fronteira sobre co-digestão anaeróbia mesofílica ($35^\circ\text{C}$, período de $30\text{ dias}$) de biomassa forrageira (*Lolium*, ryegrass — RG) e esterco bovino (CM) em cinco proporções mássicas (`100% RG`, `100% CM`, `25:75`, `50:50` e `75:25`). A mistura equitativa `50% RG : 50% CM` (M4) atingiu o rendimento máximo de $299{,}048\text{ L CH}_4\text{/kg VS}$ ($0{,}299\text{ m}^3\text{ CH}_4\text{/kg VS}$) e grau de hidrólise final de $98{,}82\%$, com ajuste cinético validado pelos modelos de Gompertz modificado ($R^2 > 0{,}980$) e logístico ($R^2 > 0{,}993$).

## 1. Metadados e Proveniência

- **Autores / Ano:** Tariq Alkhrissat, Sandra T. Matarneh (2025).
- **Periódico:** *Results in Engineering*
- **DOI / URL Oficial:** `https://doi.org/10.1016/j.rineng.2025.104028` (OpenAlex ID: `https://openalex.org/W4406642361`)
- **Tipo de Estudo:** `EXPERIMENTAL`
- **Escala:** `bancada`
- **Perfil de Impacto:** `fronteira` (`111` citações registradas no OpenAlex em 2026-12-29)
- **Aplicabilidade ao Semiárido / Caatinga:** `media`

## 2. Parâmetros e Equações Extraídas

| Parâmetro | Faixa (mín / típico / máx) | Unidade | Condições / Escala | Status PITS |
| :--- | :---: | :---: | :--- | :---: |
| `rendimento_max_codigestao_bovino` | `— / 0.299 / —` | $\text{m}^3\text{ CH}_4\text{/kg VS}$ | Proporção ótima `50:50` forragem:esterco bovino a $35^\circ\text{C}$ por $30\text{ dias}$ ($299{,}048\text{ L CH}_4\text{/kg VS}$) | Evidência para [[EVO-001-Curva-Cinetica-Gompertz-e-Efeito-Termico-Biogas]] |
| `grau_hidrolise_30d` | `88.57 / 93.14 / 98.82` | $\%$ | Cinco misturas avaliadas M1–M5 ($88{,}57\%$; $90{,}89\%$; $93{,}14\%$; $98{,}82\%$; $97{,}43\%$) ao final de $30\text{ dias}$ | Evidência cinética (`TRH = 30 d`) |

## 3. Limitações e Condições de Contorno

- O regime térmico ($35^\circ\text{C}$) e a janela de $30\text{ dias}$ coincidem diretamente com o TRH mesofílico típico (`30 dias`, faixa `20–45 dias`) adotado em `data/literature/bioenergia_parametros.csv`.
- A classificação `media` justifica-se porque o co-substrato vegetal empregado é azevém (*ryegrass*, gramínea temperada), devendo no Semiárido brasileiro ser substituído na modelagem por palma forrageira (*Opuntia spp.*), conforme [[LIT-2017-Calabro-Pretratamento-BMP-Gompertz-Opuntia]] e [[LIT-2026-Barros-Biogas-Opuntia-Reciclo-Lodo-Semiarido]].

## 4. Conexões no Cofre

- Domínio relacionado: [[Biogas-e-Biodigestao-Semiarido]]
- Métodos numéricos para integração cinética: [[Metodos-Numericos-e-Simulacao-Web-Python]]
- Proposta de evolução vinculada: [[EVO-001-Curva-Cinetica-Gompertz-e-Efeito-Termico-Biogas]]
