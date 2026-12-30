---
title: "Parâmetro em Lacuna — Rendimento Experimental Regional de H₂ com Espécies da Caatinga (UECE/Nutec/Irede)"
tipo_nota: parametro_candidato
parametro_chave: "rendimento_h2_campo_uece"
dominio: hidrogenio
status_pits: "LACUNA_SEM_FONTE"
minimo: null
tipico: null
maximo: null
unidade: "kg H2/kg biomassa seca"
condicoes: "Pesquisa regional sobre geração de hidrogênio renovável a partir de palma forrageira e espécies nativas da Caatinga; dados quantitativos ainda não publicados em periódico indexado ou relatório técnico aberto"
tipo_estudo: EXPERIMENTAL
escala: bancada
doi_url: "https://www.uece.br/noticias/uece-participa-de-projeto-de-hidrogenio-renovavel-com-especies-da-caatinga/"
nota_literatura: ""
referencia: "UECE / Nutec / Irede (2024) — Comunicado institucional sem tabela experimental aberta"
agente_responsavel: cientista-hidrogenio-termoquimica
data_revisao: 2026-12-29
tags:
  - cerebro
  - parametro
  - dominio/hidrogenio
---

# Parâmetro em Lacuna — Rendimento Experimental Regional de H₂ com Espécies da Caatinga (UECE/Nutec/Irede)

Navegação: [[00-Home-Super-Cerebro]] | [[Catalogo-Parametros.base]] | [[Inventario-Sincronizado-PITS]] | [[Hidrogenio-e-Termoquimica-Biomassa]]

> [!warning] Regra de Monotonicidade e Proveniência (`LACUNA_SEM_FONTE`)
> - Rastreia diretamente o registro `rendimento_h2_campo_uece` (`status = SEM_FONTE`) de `data/literature/h2_parametros.csv`.
> - Conforme a política zero dados fictícios (`docs/REGRAS.md`), `minimo`, `tipico` e `maximo` permanecem estritamente `null` até publicação de artigo revisado por pares ou relatório técnico público auditável com balanço de massa completo.

## 1. Definição Física e Escopo

- **Variável / Chave no CSV:** `rendimento_h2_campo_uece`
- **Base-alvo na PITS:** `data/literature/h2_parametros.csv`
- **Matéria-prima / Tecnologia:** Palma forrageira (*Opuntia ficus-indica*) e espécies lenhosas nativas/adaptadas da Caatinga submetidas a conversão para hidrogênio renovável no âmbito da iniciativa regional UECE / Nutec / Irede.
- **Condições de referência exigidas para futura homologação:** rendimento mássico em base seca ($\text{kg H}_2\text{/kg biomassa seca}$), teor de cinzas e umidade na alimentação, temperatura/pressão do reator, razão vapor/biomassa ($\text{SBR}$) e verificação contra o teto estequiométrico molecular $Y_{H2,\text{mol}}^{\max} = 2 - n + m/2$ ($0{,}1542\text{ kg/kg}$ para palma forrageira isenta de cinzas; $0{,}1663\text{–}0{,}1687\text{ kg/kg}$ para lenhosas catalogadas).

## 2. Evidência Documental e Auditoria em Duas Rotas de Busca (2026-12-29)

- **Registro institucional existente:** Comunicado público UECE (`https://www.uece.br/noticias/uece-participa-de-projeto-de-hidrogenio-renovavel-com-especies-da-caatinga/`), de caráter descritivo institucional, sem divulgação de série experimental de rendimento de $\text{H}_2$.
- **Rota de busca 1 — OpenAlex API (`openalex_cli.py`):** consulta `filter works --search "UECE Nutec Irede Caatinga hydrogen Opuntia"` retornou `count = 0` artigos científicos publicados até `2026-12-29`.
- **Rota de busca 2 — Europe PMC API (`europepmc_api.py`):** consulta `search "Caatinga hydrogen UECE"` retornou `3` registros abertos da UECE/URCA, todos restritos a fitoquímica farmacológica e ligações de hidrogênio em *docking* molecular (*Byrsonima crassifolia*, *Morisonia flexuosa* e *Libidibia ferrea*), sem nenhum ensaio energético de geração de $\text{H}_2$.
- **Referências termoquímicas de contorno no cofre:** [[LIT-2013-Sandeep-Gaseificacao-Oxi-Vapor-Biomassa-H2]] e [[LIT-2023-Brito-Reforma-Vapor-Syngas-Biomassa-H2]].

## 3. Checagem de Coerência e Pendências

- [x] Duas rotas independentes de busca bibliográfica (OpenAlex e Europe PMC) executadas e documentadas sem improvisação numérica.
- [x] Mantido `null` em `minimo`, `tipico` e `maximo` tanto em `data/literature/h2_parametros.csv` quanto neste catálogo.
- [ ] Reexecutar varredura em ciclos futuros do [[Curriculo-Continuo-e-Lacunas]] (Ciclo C2) para detectar eventual publicação de dissertação, patente ou artigo indexado do consórcio regional.
