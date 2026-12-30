---
title: "Parâmetro Candidato — Potencial Bioquímico de Metano de Palma Forrageira (Opuntia spp.) sem Pré-Tratamento Químico"
tipo_nota: parametro_candidato
parametro_chave: "bmp_opuntia_sem_pretratamento"
dominio: biogas
status_pits: "CANDIDATO_EM_ESTUDO"
minimo: 0.210
tipico: 0.249
maximo: 0.289
unidade: "Nm3 CH4/kg VS"
condicoes: "Digestão anaeróbia mesofílica de cladódios de Opuntia spp. sem pré-tratamento ácido/alcalino: semicontínuo com 5% m/m água a TRH 20 d (0.210), batelada com reciclo de lodo no Semiárido brasileiro a 5 g VS/L (0.249) e batelada BMP controle normalizada (0.289)"
tipo_estudo: EXPERIMENTAL
escala: bancada
doi_url: "https://doi.org/10.1002/bbb.70214"
nota_literatura: "[[LIT-2026-Barros-Biogas-Opuntia-Reciclo-Lodo-Semiarido]]"
referencia: "Rizzioli et al. (2023) RSER; Barros et al. (2026) Biofuels Bioprod Bioref; Calabrò et al. (2017) Waste Manag Res"
agente_responsavel: cientista-bioenergia-biogas
data_revisao: 2026-12-29
tags:
  - cerebro
  - parametro
  - dominio/biogas
---

# Parâmetro Candidato — Potencial Bioquímico de Metano de Palma Forrageira (*Opuntia spp.*) sem Pré-Tratamento Químico

Navegação: [[00-Home-Super-Cerebro]] | [[Catalogo-Parametros.base]] | [[Inventario-Sincronizado-PITS]] | [[Biogas-e-Biodigestao-Semiarido]]

> [!warning] Regra de Monotonicidade e Proveniência
> - Monotonicidade verificada: `0.210 <= 0.249 <= 0.289` ($\text{Nm}^3\text{ CH}_4\text{/kg VS}$).
> - Consolida três ensaios experimentais verificados sem pré-tratamento químico severo e documenta a correção de DOI para a linha `bmp_palma_forrageira` (`0.20 / 0.26 / 0.32 Nm3 CH4/kg VS`) de `data/literature/bioenergia_parametros.csv`.

## 1. Definição Física e Escopo

- **Variável / Chave candidata:** `bmp_opuntia_sem_pretratamento` (auditoria direta de `bmp_palma_forrageira`)
- **Base-alvo na PITS:** `data/literature/bioenergia_parametros.csv`
- **Matéria-prima / Tecnologia:** Cladódios de palma forrageira (*Opuntia ficus-indica* e *Opuntia stricta* Haw. cv. 'Orelha de Elefante Mexicana') em digestão anaeróbia mesofílica com baixa diluição hídrica externa e/ou reciclo de lodo.
- **Condições de referência:**
  - `minimo = 0.210`: operação semicontínua ($\text{TRH} = 20\text{ d}$, diluição hídrica de $5\%\text{ m/m}$, viscosidade aparente $173\text{ cP}$), reportada como $210\text{ mL CH}_4\text{/g VS}$ por Rizzioli et al. (2023);
  - `tipico = 0.249`: ensaio com palma cultivada no Semiárido brasileiro (IPA/Pernambuco, carga $5\text{ g VS/L}$, 3º ciclo de reciclo de lodo), reportado como $0{,}391\text{ L biogás/g VS}$ com $63{,}8\%\text{ CH}_4$ ($0{,}391 \times 0{,}638 = 0{,}2495\text{ m}^3\text{ CH}_4\text{/kg VS}$) por Barros et al. (2026);
  - `maximo = 0.289`: limite inferior normalizado sem adição de $\text{HCl}$ ($289\text{ NmL CH}_4\text{/g VS}_{\text{add}}$) em Calabrò et al. (2017).

## 2. Evidência Documental

- **Referência primária Semiárido BR (`doi_url`):** Barros et al. (2026), *Biofuels, Bioproducts and Biorefining*, `https://doi.org/10.1002/bbb.70214` ([[LIT-2026-Barros-Biogas-Opuntia-Reciclo-Lodo-Semiarido]]).
- **Referências complementares verificadas:**
  - Rizzioli et al. (2023), *Renewable and Sustainable Energy Reviews*, `https://doi.org/10.1016/j.rser.2023.114083` ([[LIT-2023-Rizzioli-Biometano-Reologia-Diluicao-Opuntia]]);
  - Calabrò et al. (2017), *Waste Management & Research*, `https://doi.org/10.1177/0734242x17741193` ([[LIT-2017-Calabro-Pretratamento-BMP-Gompertz-Opuntia]]).

## 3. Checagem de Coerência e Pendências

- [x] Totalmente coerente com a faixa vigente em `src/lib/calcBioenergia.ts` (`0.20 / 0.26 / 0.32 Nm3 CH4/kg VS`), confirmando que a parametrização atual não superestima o potencial físico da palma no Semiárido.
- [x] Identificado que o DOI registrado na linha 14 de `data/literature/bioenergia_parametros.csv` (`10.1016/j.biortech.2017.10.036`) aponta no CrossRef/OpenAlex para artigo de microalgas; a futura proposta de atualização documental deve substituir o DOI por `https://doi.org/10.1177/0734242x17741193` e `https://doi.org/10.1002/bbb.70214`.
- [ ] Harmonizar explicitamente a condição de temperatura/pressão de reporte entre $\text{L CH}_4\text{/kg VS}$ (Barros 2026; Rizzioli 2023) e $\text{Nm}^3\text{ CH}_4\text{/kg VS}$ ($0^\circ\text{C}, 1\text{ atm}$, Calabrò 2017) antes de promover a `VALIDADO_PRONTO_CSV`.
