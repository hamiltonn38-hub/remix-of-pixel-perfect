---
title: "Steam reforming of biomass gasification gas for hydrogen production: From thermodynamic analysis to experimental validation"
tipo_nota: literatura
dominio: hidrogenio
perfil_impacto: fronteira
autores: "Brito et al."
ano: 2023
periodico: "Fuel Processing Technology"
doi_url: "https://doi.org/10.1016/j.fuproc.2023.107859"
tipo_estudo: EXPERIMENTAL
escala: bancada
aplicabilidade_semiarido: media
citacoes_aprox: 101
data_leitura: 2026-12-29
agente_responsavel: curador-literatura-cientifica
tags:
  - cerebro
  - literatura
  - dominio/hidrogenio
---

# Steam reforming of biomass gasification gas for hydrogen production: From thermodynamic analysis to experimental validation

Navegação: [[00-Home-Super-Cerebro]] | [[Base-Literatura.base]] | [[Hidrogenio-e-Termoquimica-Biomassa]]

> [!abstract] Síntese Científica Verificável
> Avaliação termodinâmica por minimização da energia livre de Gibbs (Aspen Plus V12, $200\text{–}1100^\circ\text{C}$, $1\text{–}20\text{ bar}$, razão molar vapor/carbono $S/C \in [0;\ 10]$) seguida de validação experimental em bancada ($700\text{–}800^\circ\text{C}$) para reforma a vapor de gás de síntese proveniente da gaseificação de três biomassas (lignina, *Miscanthus* e eucalipto). A janela ótima de $725\text{–}850^\circ\text{C}$, $1\text{ bar}$ e $S/C = 3$ assegurou conversão quase completa de hidrocarbonetos leves ($>99\%$), pureza de $\text{H}_2$ de $51{,}2\%\text{–}52{,}7\%$, rendimento de $\text{H}_2$ de $48{,}7\%\text{–}61{,}8\%$ e mitigação de deposição de coque para $S/C > 2$ e $T > 700^\circ\text{C}$.

## 1. Metadados e Proveniência

- **Autores / Ano:** João Brito, Filomena Pinto, Alexandre F. P. Ferreira, M.A. Soria, Luís Miguel Madeira (2023).
- **Periódico:** *Fuel Processing Technology*
- **DOI / URL Oficial:** `https://doi.org/10.1016/j.fuproc.2023.107859` (OpenAlex ID: `https://openalex.org/W4380050643`)
- **Tipo de Estudo:** `EXPERIMENTAL` (acoplado a equilíbrio termodinâmico de Gibbs)
- **Escala:** `bancada`
- **Perfil de Impacto:** `fronteira` (`101` citações registradas no OpenAlex em 2026-12-29)
- **Aplicabilidade ao Semiárido / Caatinga:** `media`

## 2. Parâmetros e Equações Extraídas

| Parâmetro | Faixa (mín / típico / máx) | Unidade | Condições / Escala | Status PITS |
| :--- | :---: | :---: | :--- | :---: |
| `temperatura_otima_reforma_syngas` | `725 / 785 / 850` | $^\circ\text{C}$ | $1\text{ bar}$, $S/C = 3$, conversão de hidrocarbonetos $>99\%$ e supressão de coque ($S/C > 2$, $T > 700^\circ\text{C}$) | Coerente com janela `750–900 °C` de `h2_parametros.csv` |
| `pureza_h2_pos_reforma_syngas` | `51.2 / — / 52.7` | $\%$ molar | Correntes de syngas de lignina antes de unidade PSA final | Exige etapa PSA (`recuperacao_h2_psa` `0.75–0.90`) |

## 3. Limitações e Condições de Contorno

- Confirma por que a Rota A da PITS exige condicionamento catalítico e purificação PSA a jusante do gaseificador: mesmo em equilíbrio de Gibbs favorável ($725\text{–}850^\circ\text{C}$, $1\text{ bar}$, $S/C = 3$), a corrente reformada contém $\sim 51\%\text{–}53\%$ de $\text{H}_2$ antes da separação de $\text{CO}_2$.
- A exigência de $S/C > 2$ para evitar coqueificação reforça a diretriz da PITS de distinguir claramente a água estequiométrica consumida na reação WGS ($8{,}936\text{ kg H}_2\text{O/kg H}_2$) da vazão total de vapor circulante no reator.

## 4. Conexões no Cofre

- Domínio relacionado: [[Hidrogenio-e-Termoquimica-Biomassa]]
- Par seminal de gaseificação: [[LIT-2013-Sandeep-Gaseificacao-Oxi-Vapor-Biomassa-H2]]
- Reforma a vapor de biogás (Rota B): [[LIT-2025-Singh-Reforma-Vapor-Seca-Biogas-H2]]
- Simulação termoquímica (Cantera/equilíbrio): [[Metodos-Numericos-e-Simulacao-Web-Python]]
