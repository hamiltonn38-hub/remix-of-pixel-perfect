---
title: "EVO-003 — Balanço Hídrico Sazonal de Co-Digestão (Opuntia + Reuso da Fração Líquida do Digestato) Acoplado às Séries INMET"
tipo_nota: evolucao
id_evolucao: "EVO-003"
dominio: biogas
estagio: "1-Estudo"
prioridade: 3
impacto_plataforma: medio
delta_ipse_zero: true
respeita_guardrails: true
arquivos_alvo:
  - "src/lib/calcBioenergia.ts"
  - "src/lib/inmetApi.ts"
  - "docs/MODELO_BIOENERGIA.md"
data_criacao: 2026-12-29
agente_proponente: cientista-bioenergia-biogas
tags:
  - cerebro
  - evolucao
  - dominio/biogas
  - dominio/clima
---

# EVO-003 — Balanço Hídrico Sazonal de Co-Digestão (*Opuntia* + Reuso da Fração Líquida do Digestato) Acoplado às Séries INMET

Navegação: [[00-Home-Super-Cerebro]] | [[Funil-Evolucao-PITS.base]] | [[Biogas-e-Biodigestao-Semiarido]] | [[Climatologia-INMET-e-Geoespacial]]

> [!important] Verificação de Guardrails PITS
> - Preserva $\Delta\text{IPSE} = 0$ para módulos satélites? `sim` — diagnóstico hídrico exclusivo do módulo satélite de biodigestão (`/bioenergia`).
> - Mantém política zero dados fictícios (`null` $\rightarrow$ `"Dados indisponíveis"`)? `sim` — municípios associados a estações INMET com completude horária $< 80\%$ (critério WMO) exibem `"Dados indisponíveis"` no indicador sazonal, jamais assumindo precipitação zero ou seca sintética.
> - Exige atualização de `data/MANIFEST.json` ou CSV de literatura antes de entrar em `src/`? `sim` — requer catalogação formal da fração máxima de recirculação líquida sem inibição salina/amoniacal em `data/literature/bioenergia_parametros.csv`.

## 1. Problema Científico ou Técnico

No balanço hídrico atual de `src/lib/calcBioenergia.ts`, a demanda diária de água externa de diluição é estacionária ao longo do ano:
$$Q_{\text{água}} = \max\!\left(0,\ Q_{\text{afluente}} - Q_{\text{fresco, total}}\right)$$
sem contabilizar duas estratégias críticas de convivência com a seca no Semiárido cearense: (i) a recirculação controlada da fração líquida clarificada do digestato/lodo anaeróbio para abater captação de água bruta na estação seca; e (ii) o acoplamento mensal/sazonal com a disponibilidade pluviométrica verificada nas estações INMET, indicando meses críticos em que a co-digestão com palma forrageira (*Opuntia*, $\sim 91\%$ de umidade intrínseca em área agrícola simulada $A_{\text{palma}}$) reduz o estresse sobre cisternas e poços rurais.

## 2. Hipótese e Fundamentação

### 2.1. Evidências de Literatura Vinculadas

- Reologia experimental de *Opuntia ficus-indica* demonstrando que apenas $5\%\text{ (m/m)}$ de diluição com água bastam para reduzir a viscosidade aparente a $173\text{ cP}$ ($< 200\text{ cP}$) com produção estável de $210\text{ mL CH}_4\text{/g VS}$ em $\text{TRH} = 20\text{ dias}$: [[LIT-2023-Rizzioli-Biometano-Reologia-Diluicao-Opuntia]].
- Evidência experimental direta no Semiárido brasileiro (IPA/Pernambuco) de operação em três ciclos sequenciais com reciclo de lodo de *Opuntia stricta* Haw. atingindo $0{,}391\text{ L biogás/g VS}$ e $63{,}8\%\text{ CH}_4$ na carga de $5\text{ g VS/L}$: [[LIT-2026-Barros-Biogas-Opuntia-Reciclo-Lodo-Semiarido]] e [[PARAM-Biogas-BMP-Opuntia-Semiarido-Reciclo]].
- Interação ecológica entre déficit pluviométrico e pressão sobre biomassa na Caatinga: [[LIT-2017-Rito-Precipitacao-Perturbacao-Vegetacao-Caatinga]].

### 2.2. Formulação Preliminar do Balanço de Massa com Reciclo ($r_{\text{rec}}$)

Seja $r_{\text{rec}} \in [0,\ r_{\text{rec}}^{\max}]$ a fração da fase líquida do efluente ($Q_{\text{biofert}}$) recirculada para o tanque de mistura, com teor residual de sólidos totais $\text{TS}_{\text{rec}} < \text{TS}_{\text{alvo}}$:
$$Q_{\text{água, líquida}}(m) = \max\!\left(0,\ Q_{\text{afluente}} - Q_{\text{fresco, total}}(m) - Q_{\text{rec}}(m)\right)$$
sujeita às restrições físicas invioláveis:
1. Conservação exata de sólidos totais no nó de mistura ($\text{TS}_{\text{mistura}} = \text{TS}_{\text{alvo}}$);
2. Teto de segurança $r_{\text{rec}}^{\max}$ contra acúmulo de nitrogênio amoniacal total (TAN) e condutividade elétrica (salinidade), pois [[LIT-2026-Barros-Biogas-Opuntia-Reciclo-Lodo-Semiarido]] mostrou queda de rendimento em cargas elevadas ($10\text{–}15\text{ g VS/L}$);
3. Área de palma $A_{\text{palma}}$ estritamente agrícola simulada pelo usuário (nunca derivada de área nativa do MapBiomas), sem estimativas monetárias ou equivalências populistas.

## 3. Plano de Validação (Pré-Promoção para `src/`)

- [ ] Levantar na literatura revisada por pares os limites máximos seguros de $r_{\text{rec}}^{\max}$ e alcalinidade/TAN na co-digestão esterco ruminante + *Opuntia* (transição de `1-Estudo` para `2-Hipotese-Simulacao`).
- [ ] Verificar a disponibilidade e completude WMO ($\ge 80\%$) das normais mensais INMET em `data/raw/` para os 10 municípios-piloto.
- [ ] Testar balanço de massa fechado (entrada fresca + água externa = biogás mássico + biofertilizante líquido exportado).
- [ ] Revisão independente pelo `qa-verification-guardian` antes de qualquer alteração em `src/`.

## 4. Critério de Promoção e Impacto

- **Estágio atual:** `1-Estudo` (evidência experimental de baixa diluição e reciclo de lodo em *Opuntia* confirmada; falta parametrizar o teto químico de sais/amônia $r_{\text{rec}}^{\max}$ em co-digestão contínua com dejetos bovinos/caprinos).
- **Arquivos-alvo previstos na PITS:** `data/literature/bioenergia_parametros.csv`, `src/lib/calcBioenergia.ts`, `src/lib/inmetApi.ts` e `docs/MODELO_BIOENERGIA.md`.
