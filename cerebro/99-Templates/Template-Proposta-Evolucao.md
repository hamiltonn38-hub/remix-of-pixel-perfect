---
title: "{{title}}"
tipo_nota: evolucao
id_evolucao: "EVO-000"
dominio: biogas
estagio: "1-Estudo"
prioridade: 2
impacto_plataforma: medio
delta_ipse_zero: true
respeita_guardrails: true
arquivos_alvo:
  - "src/lib/calcBioenergia.ts"
data_criacao: "{{date:YYYY-MM-DD}}"
agente_proponente: cientista-bioenergia-biogas
tags:
  - cerebro
  - evolucao
---

# {{title}}

Navegação: [[00-Home-Super-Cerebro]] | [[Funil-Evolucao-PITS.base]]

> [!important] Verificação de Guardrails PITS
> - Preserva $\Delta\text{IPSE} = 0$ para módulos satélites? (`sim` / `não`)
> - Mantém política zero dados fictícios (`null` $\rightarrow$ `"Dados indisponíveis"`)? (`sim` / `não`)
> - Exige atualização de `data/MANIFEST.json` ou CSV de literatura antes de entrar em `src/`? (`sim` / `não`)

## 1. Problema Científico ou Técnico

Descrever claramente a lacuna identificada na Plataforma de Inteligência Territorial Socioenergética (PITS), com referência ao módulo ou equação afetada.

## 2. Hipótese e Fundamentação

- Evidências de literatura vinculadas (`[[...]]`).
- Formulação matemática ou algorítmica proposta (incluindo unidades e limites físicos).

## 3. Plano de Validação (Pré-Promoção para `src/`)

- [ ] Revisão de aderência às regras de `docs/REGRAS.md` e `.agents/skills/pits-scientific-guardrails/SKILL.md`.
- [ ] Verificação de conservação de massa / 1ª Lei da Termodinâmica / monotonicidade.
- [ ] Teste unitário ou protótipo numérico reproduzível (Python/Vitest).
- [ ] Revisão independente (separação Escritor/Revisor) antes de abrir mudança em `src/`.

## 4. Critério de Promoção e Impacto

- **Estágio atual:** `1-Estudo` → `2-Hipotese-Simulacao` → `3-Pronto-Para-PITS` → `4-Implementado`.
- **Arquivos-alvo previstos na PITS:** listar módulos candidatos em `src/lib/`, `src/components/`, `data/literature/` ou `docs/`.
