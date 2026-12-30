---
name: pits-scientific-research-council
description: Defines the scientific research council protocol for PITS: dual seminal + frontier literature searches (OpenAlex, PubMed, Europe PMC, arXiv), strict anti-hallucination DOI verification, Semiárido applicability scoring, empirical range extraction, symbolic/dimensional checks (`vibe-math`, `sympy`, `cantera`), `PARAM-*.md` curation for `SEM_FONTE` gaps, and `EVO-XXX` proposal drafting.
---

# PITS Scientific Research Council Skill

Habilidade compartilhada pelo núcleo cognitivo (`super-cerebro-orchestrator`) e pela Ala Científica (`curador-literatura-cientifica`, `cientista-bioenergia-biogas`, `cientista-hidrogenio-termoquimica`, `cientista-territorial-caatinga`) da **Plataforma de Inteligência Territorial Socioenergética (PITS)**. Subordina-se integralmente a `.agents/skills/pits-scientific-guardrails/SKILL.md` e `docs/REGRAS.md`.

## 1. Protocolo Duplo de Busca: Seminal + Fronteira

Para cada pergunta científica ou lacuna em `cerebro/05-Memoria-da-Equipe/Curriculo-Continuo-e-Lacunas.md`, execute sempre busca complementar:

1. **Pilar Seminal (`perfil_impacto: seminal`):** obras clássicas de alta citação que fundamentam equações, constantes ou métodos consolidados (ex.: cinética Gompertz/ADM1, limites de gaseificação/WGS, ecologia da Caatinga, sensibilidade Sobol).
2. **Pilar de Fronteira (`perfil_impacto: fronteira`):** publicações recentes (janela **2022–2026+**) com dados experimentais atualizados, revisões sistemáticas, co-digestão/reforma moderna ou simulações computacionais de ponta.

Bases prioritárias e skills correspondentes:
- `literature-search-openalex`: mapeamento amplo, contagem aproximada de citações, DOIs e busca por artigos altamente citados ou recentes.
- `pubmed-database` e `literature-search-europepmc`: bioenergia, digestão anaeróbia, ecologia/ciências ambientais e recuperação de textos abertos (PMC).
- `literature-search-arxiv`: métodos numéricos, simulação estocástica, otimização multiobjetivo e modelagem física/termodinâmica.
- `citation-management` e `scientific-critical-thinking`: verificação bibliográfica, avaliação de risco de viés, escala e validade externa.

## 2. Regra Estrita Anti-Alucinação de DOIs e Metadados

- **Nunca** cite DOI, URL, autor, periódico, ano, contagem de citações ou número experimental de memória.
- Todo `doi_url` gravado em `LIT-*.md` ou `PARAM-*.md` deve começar com `https://` (preferencialmente `https://doi.org/...`) e ter sido **efetivamente retornado e conferido** na consulta da sessão.
- Separe com rigor: fato reportado pelos autores vs. interpretação/adaptação proposta para a PITS.
- Se uma fonte não for encontrada ou estiver indisponível após duas rotas de busca distintas, registre a lacuna explicitamente como `LACUNA_SEM_FONTE` (`minimo: null`, `tipico: null`, `maximo: null`), nunca improvisando valores.

## 3. Pontuação de Aplicabilidade ao Semiárido (`aplicabilidade_semiarido`)

Classifique cada artigo fichado com justificativa explícita na seção de limitações:

| Classificação | Critério Objetivo |
| :--- | :--- |
| `alta` | Estudo realizado na Caatinga/Semiárido brasileiro ou sob condições análogas de clima quente/seco, sazonalidade hídrica e matérias-primas/sistemas equivalentes (dejetos pecuários extensivos, *Opuntia ficus-indica*, espécies nativas sob PMFS). |
| `media` | Estudo tropical/subtropical ou de escala piloto/industrial cujas condições de temperatura, substrato ou operação são parcialmente transferíveis com ajuste explícito de condição de contorno. |
| `contextual` | Referência teórica, metodológica ou conduzida em clima temperado/laboratório idealizado — útil para fundamentação de equações ou limites físicos, mas **não transferível diretamente** como faixa regional sem ressalva. |

## 4. Extração Empírica de Faixas e Verificação Dimensional

1. **Estrutura de faixa:** Extraia `minimo`, `tipico` e `maximo` sempre no mesmo referencial físico, garantindo **`minimo <= tipico <= maximo`**. Se a fonte reportar apenas um valor pontual, registre-o em `tipico` e mantenha `minimo: null` e `maximo: null` (nunca invente banda artificial).
2. **Condições de contorno obrigatórias:** Documente `unidade`, temperatura e pressão (ex.: CNTP `0 °C, 1 atm` vs. condição padrão `15–25 °C`), base (`seca`, `seca livre de cinzas`, `úmida`, `sólidos voláteis`), `tipo_estudo` (`EXPERIMENTAL`, `SIMULACAO`, `REVISAO`) e `escala` (`laboratorio`, `bancada`, `piloto`, `industrial`, `nacional`).
3. **Verificação simbólica, dimensional e termodinâmica:**
   - Use `vibe-math` / `sympy` para conferência algébrica e conversão de unidades (`Nm³` vs. `m³`, `MJ/kg` vs. `MWh/t`, `ρ_CH4` ISO 6976:2016 vs. condições alternativas).
   - Use `cantera` (quando aplicável) para equilíbrios termoquímicos de gaseificação/reforma/WGS.
   - Confirme barreiras físicas da PITS: CHP $\eta_e + \eta_{th} \le 85\%$; Rota A biomassa $\le 0{,}18\text{ kg H}_2/\text{kg seca}$ (e limite $\text{CH}_m\text{O}_n$); Rota B reforma $\le 4{,}0\text{ mol H}_2/\text{mol CH}_4$; H₂ `1.000 kg = 33,33 MWh PCI`; água estequiométrica mínima `8,936 kg H2O/kg H2` (`8,9–9,0 m³/t H2`); pasto seco mitigando $< 5\%$ do $\text{CH}_4$ basal frente a esterqueira líquida.
   - Em análises territoriais/otimização, utilize `ibge-br`, `agrobr`, `gis`, `geopandas` e `pymoo`, exigindo completude WMO $\ge 80\%$ em séries INMET e semente fixa em simulações estocásticas.

## 5. Curadoria de `PARAM-*.md` para Lacunas `SEM_FONTE`

1. Consulte a seção `Lacunas Científicas Abertas (SEM_FONTE)` em `cerebro/05-Memoria-da-Equipe/Inventario-Sincronizado-PITS.md`.
2. Crie ou atualize `cerebro/06-Parametros-Candidatos/PARAM-<Dominio>-<Slug>.md` com `tipo_nota: parametro_candidato` e `status_pits`:
   - `LACUNA_SEM_FONTE`: ainda sem fonte primária validada (`minimo`, `tipico`, `maximo` = `null`).
   - `CANDIDATO_EM_ESTUDO`: há fonte `LIT-*.md` verificada (`doi_url` `https://...` + `unidade`), em revisão física/dimensional.
   - `VALIDADO_PRONTO_CSV`: auditado pelo cientista de domínio e pronto para inclusão via proposta `3-Pronto-Para-PITS`.
   - `HOMOLOGADO_EM_PRODUCAO`: já incorporado ao CSV oficial, `data/MANIFEST.json` e aprovado pelo QA.

## 6. Estrutura Mínima de Propostas `EVO-XXX`

Cada proposta em `cerebro/04-Laboratorio-Evolucao/EVO-<NNN>-<Slug>.md` deve conter:

- Frontmatter completo (`tipo_nota: evolucao`, `id_evolucao`, `dominio`, `estagio`, `prioridade`, `impacto_plataforma`, `delta_ipse_zero`, `respeita_guardrails: true`, `arquivos_alvo`, `data_criacao`, `agente_proponente`, `tags: [evolucao, ...]`).
- **Problema científico/técnico:** vínculo direto com módulo (`src/lib/`, `docs/MODELO*.md`) ou lacuna do `Curriculo-Continuo-e-Lacunas.md`.
- **Fundamentação:** `[[wikilinks]]` para notas `LIT-*.md` e/ou `PARAM-*.md` verificadas.
- **Equações/algoritmo proposto:** unidades SI/CNTP, condições de contorno e checagem de limites físicos.
- **Conformidade com guardrails:** $\Delta\text{IPSE} = 0$ (se satélite), zero dados fictícios (`null` → `"Dados indisponíveis"`), zero termos especulativos/populistas (`LCOE`, `LCOH`, `payback`, `R$/kWh`, `R$/MWh`, `R$/kg`, custo nivelado, equivalências de carros/casas/famílias), zero tokens institucionais proibidos e impacto em `data/MANIFEST.json`.
- **Plano de validação pré-promoção:** teste unitário/protótipo reproduzível, critérios de regressão e revisão independente do `qa-verification-guardian`.
