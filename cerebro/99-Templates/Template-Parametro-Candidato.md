---
title: "{{title}}"
tipo_nota: parametro_candidato
parametro_chave: "chave_canonica"
dominio: biogas
status_pits: "CANDIDATO_EM_ESTUDO"
minimo: null
tipico: null
maximo: null
unidade: "unidade"
condicoes: ""
tipo_estudo: EXPERIMENTAL
escala: bancada
doi_url: "https://doi.org/"
nota_literatura: ""
referencia: ""
agente_responsavel: cientista-bioenergia-biogas
data_revisao: "{{date:YYYY-MM-DD}}"
tags:
  - cerebro
  - parametro
---

# {{title}}

Navegação: [[00-Home-Super-Cerebro]] | [[Catalogo-Parametros.base]] | [[Inventario-Sincronizado-PITS]]

> [!warning] Regra de Monotonicidade e Proveniência
> - Quando `status_pits` for diferente de `LACUNA_SEM_FONTE`, os campos `doi_url` (iniciando com `https://`) e `unidade` são obrigatórios.
> - Todos os valores numéricos preenchidos devem satisfazer `minimo <= tipico <= maximo`. Valores desconhecidos permanecem `null`.

## 1. Definição Física e Escopo

- **Variável / Chave no CSV:** `chave_canonica`
- **Base-alvo na PITS:** `data/literature/bioenergia_parametros.csv` | `data/literature/h2_parametros.csv`
- **Matéria-prima / Tecnologia:** especificar exatamente.
- **Condições de referência:** temperatura, pressão, base seca/úmida, escala (laboratório, bancada, piloto, industrial).

## 2. Evidência Documental

- **Referência completa:** autor(es), ano, periódico/norma técnica.
- **DOI / URL oficial:** `https://...`
- **Nota de literatura no cofre:** vincular `[[...]]` quando existir.

## 3. Checagem de Coerência e Pendências

- [ ] Comparado com a faixa já registrada na PITS (sem regressão sem justificativa).
- [ ] Unidade compatível com `src/lib/` (SI / Nm³ a 0 °C e 1 atm / MJ/kg base seca).
- [ ] Verificado se existe divergência entre normas (ex.: condição normal 0 °C vs. condição padrão 15–25 °C).
