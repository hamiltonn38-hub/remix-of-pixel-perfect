---
title: "EVO-004 — Otimização Multiobjetivo Territorial (Fronteira de Pareto 3D: ΔPEL × Redução do IVS × Demanda Hídrica) como Camada Satélite"
tipo_nota: evolucao
id_evolucao: "EVO-004"
dominio: socioeconomia_ipse
estagio: "1-Estudo"
prioridade: 4
impacto_plataforma: alto
delta_ipse_zero: true
respeita_guardrails: true
arquivos_alvo:
  - "src/lib/calcSensibilidade.ts"
  - "src/pages/Simulador.tsx"
  - "src/test/calcSensibilidade.test.ts"
data_criacao: 2026-12-29
agente_proponente: cientista-territorial-caatinga
tags:
  - cerebro
  - evolucao
  - dominio/socioeconomia
  - dominio/simulacao
---

# EVO-004 — Otimização Multiobjetivo Territorial (Fronteira de Pareto 3D: $\Delta\text{PEL} \times -\Delta\text{IVS} \times \text{Estresse Hídrico}$) como Camada Satélite

Navegação: [[00-Home-Super-Cerebro]] | [[Funil-Evolucao-PITS.base]] | [[Vulnerabilidade-Socioeconomica-e-IPSE]] | [[Metodos-Numericos-e-Simulacao-Web-Python]]

> [!important] Verificação de Guardrails PITS
> - Preserva $\Delta\text{IPSE} = 0$ para módulos satélites? `sim` — camada exploratória satélite de apoio à decisão sobre portfólios simulados; os valores oficiais de `IPSE`, `PEL` e `IVS` dos 10 municípios-piloto permanecem inalterados.
> - Mantém política zero dados fictícios (`null` $\rightarrow$ `"Dados indisponíveis"`)? `sim` — restrições hídricas ou climáticas sem série INMET válida ($\ge 80\%$ WMO) são sinalizadas explicitamente como indisponíveis, sem imputação sintética.
> - Exige atualização de `data/MANIFEST.json` ou CSV de literatura antes de entrar em `src/`? `não` se restrita às equações físicas já homologadas em `calcSimulador.ts`, `calcBioenergia.ts` e `calcH2.ts`.

## 1. Problema Científico ou Técnico

A função `calcFronteiraParetoSimulador` existente em `src/lib/calcSensibilidade.ts` resolve uma fronteira de Pareto bidimensional ($\max \Delta\text{PEL}$, $\max (-\Delta\text{IVS})$) sobre uma grade discreta $(\alpha, \beta)$. Contudo, no Semiárido cearense, portfólios com igual ganho energético $\Delta\text{PEL}$ podem impor pressões hídricas e ecológicas radicalmente distintas (ex.: demanda de água de diluição na biodigestão, água estequiométrica de reação WGS de $8{,}936\text{ kg H}_2\text{O/kg H}_2$, ou pressão sobre remanescentes florestais em zonas áridas). Falta estender a análise para um problema multiobjetivo tridimensional explícito sob o nexo água-energia-vulnerabilidade social.

## 2. Hipótese e Fundamentação

### 2.1. Evidências de Literatura Vinculadas

- Modelagem multiobjetivo sinérgica no nexo água-energia-carbono com seleção pelo método do ponto ideal (ponto utopia) e predominância bioenergética de resíduos pecuários ($70{,}50\%$): [[LIT-2025-Yang-Otimizacao-Multiobjetivo-Nexo-Agua-Bioenergia]].
- Limiares ecológicos de degradação florestal na Caatinga ($4{,}34\%$ de cobertura florestal arbórea remanescente e expansão de $390\%$ de arbustais degradados) exigindo priorização de restauração e SAFs: [[LIT-2023-Araujo-Perturbacao-Antropica-Limiar-Caatinga]].
- Colimitação entre déficit de precipitação e perturbação crônica por extração de lenha: [[LIT-2017-Rito-Precipitacao-Perturbacao-Vegetacao-Caatinga]].
- Concentração espacial do estoque de biomassa aérea da Caatinga ($86\%$ da biomassa em $27\%$ da área; faixa central $9\text{–}61\text{ Mg/ha}$): [[LIT-2020-Castanho-Biomassa-Aerea-Heterogeneidade-Caatinga]] e [[PARAM-Caatinga-Estoque-Biomassa-Aerea-Fitofisionomias]].

### 2.2. Formulação Matemática Multiobjetivo Proposta

Dado o vetor de decisão territorial $\mathbf{x}$ (áreas anuais de restauração e SAFs, meta de substituição eficiente de lenha, fator de coleta pecuária elegível e alocação de redução das carências censitárias $C_1\dots C_4$):

$$\max_{\mathbf{x} \in \Omega} \mathbf{F}(\mathbf{x}) = \Big(\underbrace{\Delta\text{PEL}(\mathbf{x})}_{\text{MWh/ano}},\ \underbrace{-\Delta\text{IVS}(\mathbf{x})}_{\text{redução de vulnerabilidade}},\ \underbrace{-W_{\text{hid}}(\mathbf{x})}_{\text{minimização de demanda hídrica em }\text{m}^3\text{/ano}}\Big)$$

sujeito às barreiras físicas e legais da PITS ($\Omega$):
- Reserva Legal mínima de $20\%$ **por imóvel rural** na Caatinga (Lei nº 12.651/2012, art. 12, II — nunca distorcida como meta agregada municipal);
- Exclusividade mútua entre rotas energéticas (sem dupla contagem entre uso direto de biogás e reforma para $\text{H}_2$);
- Seleção determinística do portfólio de compromisso (*knee point*) pela menor distância euclidiana ao ponto utopia normalizado $(1, 1, 1)$, prototipada inicialmente em Python (`pymoo` NSGA-II / NSGA-III com semente fixa `42`) e exportada para filtragem exata não-dominada em TypeScript puro, sem qualquer variável especulativa de custo monetário unitário ou tempo de retorno financeiro.

## 3. Plano de Validação (Pré-Promoção para `src/`)

- [ ] Construir protótipo exploratório em Python (`pymoo`, NSGA-II, semente `42`) para os 10 municípios-piloto comparando a fronteira 2D atual com a fronteira 3D sob restrição hídrica.
- [ ] Verificar preservação exata da não-dominância de Pareto ($\nexists \mathbf{x}' : \mathbf{F}(\mathbf{x}') \ge \mathbf{F}(\mathbf{x}) \land \mathbf{F}(\mathbf{x}') \ne \mathbf{F}(\mathbf{x})$) e determinismo de desempate.
- [ ] Avaliar clareza visual e acessibilidade WCAG 2.2 AA da projeção 2D com codificação cromática Caatinga (`--hydro`, `--primary`, `--secondary`) junto ao `ui-ux-aesthetic-specialist`.
- [ ] Revisão independente pelo `qa-verification-guardian` antes de abertura de implementação em `src/`.

## 4. Critério de Promoção e Impacto

- **Estágio atual:** `1-Estudo` (formulação conceitual ancorada na literatura 2023–2025 e compatível com `calcFronteiraParetoSimulador`; aguarda prototipação `pymoo` para avançar a `2-Hipotese-Simulacao`).
- **Arquivos-alvo previstos na PITS:** `src/lib/calcSensibilidade.ts`, `src/pages/Simulador.tsx` e `src/test/calcSensibilidade.test.ts`.
