---
title: "EVO-001 — Curva Cinética Temporal de Produção de Biogás (Gompertz Modificado e 1ª Ordem) com Efeito Térmico Mesofílico"
tipo_nota: evolucao
id_evolucao: "EVO-001"
dominio: biogas
estagio: "2-Hipotese-Simulacao"
prioridade: 1
impacto_plataforma: alto
delta_ipse_zero: true
respeita_guardrails: true
arquivos_alvo:
  - "src/lib/calcBioenergia.ts"
  - "src/components/bioenergia/BiogasPanel.tsx"
  - "src/test/calcBioenergia.test.ts"
  - "docs/MODELO_BIOENERGIA.md"
data_criacao: 2026-12-29
agente_proponente: cientista-bioenergia-biogas
tags:
  - cerebro
  - evolucao
  - dominio/biogas
---

# EVO-001 — Curva Cinética Temporal de Produção de Biogás (Gompertz Modificado e 1ª Ordem) com Efeito Térmico Mesofílico

Navegação: [[00-Home-Super-Cerebro]] | [[Funil-Evolucao-PITS.base]] | [[Biogas-e-Biodigestao-Semiarido]] | [[Metodos-Numericos-e-Simulacao-Web-Python]]

> [!important] Verificação de Guardrails PITS
> - Preserva $\Delta\text{IPSE} = 0$ para módulos satélites? `sim` — camada analítica interna ao Simulador Bioenergético (`/bioenergia`), sem tocar em `calcIPSE`, `PEL` ou `IVS`.
> - Mantém política zero dados fictícios (`null` $\rightarrow$ `"Dados indisponíveis"`)? `sim` — quando temperatura ambiente municipal INMET não estiver disponível com completude WMO $\ge 80\%$, o ajuste térmico dinâmico retorna `null` e opera apenas no regime isotérmico de referência ($35^\circ\text{C}$).
> - Exige atualização de `data/MANIFEST.json` ou CSV de literatura antes de entrar em `src/`? `sim` — homologação prévia de parâmetros cinéticos em `data/literature/bioenergia_parametros.csv`.

## 1. Problema Científico ou Técnico

Em `src/lib/calcBioenergia.ts` e `docs/MODELO_BIOENERGIA.md`, o parâmetro `trhDias` ($\text{TRH} \in [20, 45]\text{ dias}$, padrão $30\text{ dias}$) altera apenas o volume construtivo do reator ($V_{\text{útil}} = Q_{\text{afluente}} \cdot \text{TRH}$), enquanto o volume anual de metano recuperável $V_{\text{CH}_4}$ permanece fixado por um fator estático $\eta_{\text{bio}} = 0{,}65$. Fisicamente, reduzir o TRH abaixo da janela cinética de hidrólise ou operar sob oscilações térmicas sazonais reduz a fração efetivamente convertida do potencial último $B_0$ / $\text{BMP}$, especialmente na co-digestão de dejetos pecuários com cladódios de *Opuntia*.

## 2. Hipótese e Fundamentação

### 2.1. Evidências de Literatura Vinculadas

- Protocolo padrão de potencial último $B_\infty$ (CNTP, base $\text{VS}$): [[LIT-2009-Angelidaki-Protocolo-BMP-Residuos-Culturas]].
- Constantes cinéticas interlaboratoriais de primeira ordem $k \in [0{,}23;\ 0{,}31]\text{ d}^{-1}$: [[LIT-2011-Raposo-Estudo-Interlaboratorial-BMP-Cinetica]] e [[PARAM-Biogas-Constante-Cinetica-Primeira-Ordem]].
- Ajuste da equação de Gompertz modificada em co-digestão com esterco bovino a $35^\circ\text{C}$ por $30\text{ dias}$ ($R^2 > 0{,}980$, hidrólise $88{,}57\%\text{–}98{,}82\%$): [[LIT-2025-Alkhrissat-Codigestao-Esterco-Bovino-Gompertz]].
- Cinética de Gompertz modificada em cladódios de *Opuntia ficus-indica* ($\mu_{\max} = 18{,}6\text{ NmL CH}_4\text{/(g VS}_{\text{add}}\cdot\text{d)}$ no controle) e limiar contra acidificação em $\text{TRH} \ge 20\text{ dias}$: [[LIT-2017-Calabro-Pretratamento-BMP-Gompertz-Opuntia]] e [[LIT-2023-Rizzioli-Biometano-Reologia-Diluicao-Opuntia]].

### 2.2. Formulação Matemática Proposta

1. **Curva acumulada em batelada — Gompertz Modificado:**
   $$B_{\text{Gomp}}(t) = B_{\infty} \cdot \exp\!\left\{ -\exp\!\left[ \frac{\mu_{\max} \cdot e}{B_{\infty}} (\lambda - t) + 1 \right] \right\} \quad [\text{Nm}^3\text{ CH}_4\text{/kg VS}]$$
   onde $B_{\infty}$ é o potencial último ($\text{Nm}^3\text{ CH}_4\text{/kg VS}$), $\mu_{\max}$ é a taxa específica máxima diária ($\text{Nm}^3\text{ CH}_4\cdot\text{kg VS}^{-1}\cdot\text{d}^{-1}$), $\lambda \ge 0$ é a fase *lag* ($\text{dias}$) e $e = \exp(1)$.

2. **Modelo complementar de 1ª ordem e fator de conversão em reator contínuo ($\text{TRH}$):**
   $$B_{1}(t) = B_{\infty}\left(1 - e^{-k(T)\cdot t}\right), \qquad f_{\text{cin}}(\text{TRH}, T) = \frac{k(T)\cdot \text{TRH}}{1 + k(T)\cdot \text{TRH}} \cdot \eta_{\text{hidr}}$$
   com dependência térmica mesofílica ($20^\circ\text{C} \le T \le 40^\circ\text{C}$) tipo Arrhenius/ cardinal em torno de $T_{\text{ref}} = 35^\circ\text{C}$:
   $$k(T) = k_{35} \cdot \theta^{(T - 35)}, \qquad 0 \le f_{\text{cin}}(\text{TRH}, T) \le 1$$

3. **Invariantes físicos garantidos:**
   - **Limite assintótico:** quando $\text{TRH} \to \infty$, $B_{\text{Gomp}}(t) \to B_{\infty}$ e $f_{\text{cin}} \to \eta_{\text{hidr}} \le 1$, impedindo qualquer violação do teto estequiométrico de metano ($B_0$ IPCC / $\text{BMP}_{\text{palma}}$).
   - **Monotonicidade:** $\frac{\partial B_{\text{Gomp}}}{\partial t} \ge 0$ e $\frac{\partial f_{\text{cin}}}{\partial \text{TRH}} > 0$, preservando `min <= tipico <= max` nas faixas Conservador, Típico e Otimista.
   - **1ª Lei e rotas exclusivas:** $\eta_e + \eta_{\text{th}} \le 85\%$ permanece intacto, sem qualquer adição entre rotas elétrica, CHP, térmica e biometano, e sem introdução de estimativas monetárias, preços unitários, tempos de retorno financeiro ou equivalências populistas.

## 3. Plano de Validação (Pré-Promoção para `src/`)

- [x] Revisão preliminar de aderência a `docs/REGRAS.md` e `.agents/skills/pits-scientific-guardrails/SKILL.md` ($\Delta\text{IPSE} = 0$, unidades SI/CNTP a $0^\circ\text{C}, 1\text{ atm}$).
- [x] Checagem numérica inicial (`vibe-math`) da fração convertida em $t = 30\text{ dias}$ para $k = 0{,}24\text{ d}^{-1}$.
- [ ] Protótipo Python reproduzível gerando vetores de teste áureos (*golden vectors*) para Gompertz modificado e 1ª ordem em $\text{TRH} \in \{15, 20, 30, 45\}\text{ dias}$.
- [ ] Homologação de $\theta$, $\lambda$ e $k_{\text{esterco}}$ em `06-Parametros-Candidatos/` até estágio `VALIDADO_PRONTO_CSV`.
- [ ] Revisão independente (separação Escritor/Revisor via `qa-verification-guardian`) antes de editar `src/lib/calcBioenergia.ts`.

## 4. Critério de Promoção e Impacto

- **Estágio atual:** `2-Hipotese-Simulacao` (equações fechadas e limites assintóticos verificados; aguarda fechamento da subfaixa de $\lambda$ e $\theta$ para dejetos de ruminantes no Semiárido antes de subir para `3-Pronto-Para-PITS`).
- **Arquivos-alvo previstos na PITS:** `data/literature/bioenergia_parametros.csv`, `src/lib/calcBioenergia.ts`, `src/components/bioenergia/BiogasPanel.tsx`, `src/test/calcBioenergia.test.ts` e `docs/MODELO_BIOENERGIA.md`.
