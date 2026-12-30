---
title: "Parâmetro Candidato — Constante Cinética de Primeira Ordem em Ensaios BMP (k)"
tipo_nota: parametro_candidato
parametro_chave: "k_hidrolise_primeira_ordem_bmp"
dominio: biogas
status_pits: "CANDIDATO_EM_ESTUDO"
minimo: 0.23
tipico: 0.24
maximo: 0.31
unidade: "d^-1"
condicoes: "Digestão anaeróbia mesofílica em batelada (estudo interlaboratorial internacional com 4 substratos orgânicos sólidos e ISR 1 a 2; médias das 5 séries experimentais)"
tipo_estudo: EXPERIMENTAL
escala: laboratorio
doi_url: "https://doi.org/10.1002/jctb.2622"
nota_literatura: "[[LIT-2011-Raposo-Estudo-Interlaboratorial-BMP-Cinetica]]"
referencia: "Raposo et al. (2011), Journal of Chemical Technology & Biotechnology"
agente_responsavel: cientista-bioenergia-biogas
data_revisao: 2026-12-29
tags:
  - cerebro
  - parametro
  - dominio/biogas
---

# Parâmetro Candidato — Constante Cinética de Primeira Ordem em Ensaios BMP ($k$)

Navegação: [[00-Home-Super-Cerebro]] | [[Catalogo-Parametros.base]] | [[Inventario-Sincronizado-PITS]] | [[Biogas-e-Biodigestao-Semiarido]]

> [!warning] Regra de Monotonicidade e Proveniência
> - Monotonicidade verificada: `0.23 <= 0.24 <= 0.31` ($\text{d}^{-1}$).
> - Extraído diretamente das cinco médias interlaboratoriais reportadas por Raposo et al. (2011): $0{,}23$; $0{,}23$; $0{,}24$; $0{,}27$ e $0{,}31\text{ d}^{-1}$ (mínimo $0{,}23$, mediana $0{,}24$, máximo $0{,}31\text{ d}^{-1}$).

## 1. Definição Física e Escopo

- **Variável / Chave candidata:** `k_hidrolise_primeira_ordem_bmp`
- **Base-alvo na PITS:** `data/literature/bioenergia_parametros.csv` (futura expansão cinética proposta em [[EVO-001-Curva-Cinetica-Gompertz-e-Efeito-Termico-Biogas]])
- **Matéria-prima / Tecnologia:** Substratos orgânicos sólidos biodegradáveis sob protocolo BMP mesofílico ($B(t) = B_{\infty}\cdot(1 - e^{-k t})$).
- **Condições de referência:** Batelada mesofílica com razão inóculo/substrato $\text{ISR} \in \{1, 2\}$, volumes de metano expressos por massa de sólidos voláteis adicionados ($\text{VS}_{\text{add}}$).

## 2. Evidência Documental

- **Referência completa:** Raposo, F. et al. (2011). *Biochemical methane potential (BMP) of solid organic substrates: evaluation of anaerobic biodegradability using data from an international interlaboratory study*. Journal of Chemical Technology & Biotechnology.
- **DOI / URL oficial:** `https://doi.org/10.1002/jctb.2622`
- **Nota de literatura no cofre:** [[LIT-2011-Raposo-Estudo-Interlaboratorial-BMP-Cinetica]] (complementada pelo protocolo [[LIT-2009-Angelidaki-Protocolo-BMP-Residuos-Culturas]] e pela co-digestão bovina [[LIT-2025-Alkhrissat-Codigestao-Esterco-Bovino-Gompertz]]).

## 3. Checagem de Coerência e Pendências

- [x] Verificação assintótica (`vibe-math`): para $k = 0{,}24\text{ d}^{-1}$ e $\text{TRH} = 30\text{ dias}$ (`trh_biodigestor_mesofilico` típico da PITS), $1 - e^{-k\cdot\text{TRH}} = 0{,}9993$ em batelada ideal e $\frac{k\cdot\text{TRH}}{1 + k\cdot\text{TRH}} = 0{,}878$ em CSTR perfeitamente misturado sem curto-circuito hidráulico.
- [x] Unidade temporal ($\text{d}^{-1}$) diretamente compatível com `trhDias` ($\text{dias}$) em `src/lib/calcBioenergia.ts`.
- [ ] Antes de promoção a `VALIDADO_PRONTO_CSV`, calibrar subfaixa específica para fibras lignocelulósicas de esterco caprino/ovino e bovino extensivo da Caatinga (onde $k$ efetivo tende a ser inferior ao de carboidratos puros).
