---
title: "Currículo Contínuo e Lacunas Científicas"
tipo_nota: memoria
dominio: governanca
ultima_atualizacao: 2026-12-29
agente_responsavel: super-cerebro-orchestrator
tags:
  - cerebro
  - memoria
  - curriculo
---

# Currículo Contínuo e Lacunas Científicas

Navegação: [[00-Home-Super-Cerebro]] | [[Inventario-Sincronizado-PITS]] | [[Mapa-Cognitivo-PITS.canvas|Mapa Cognitivo PITS]] | [[2026-12-29-Ciclo-Inaugural|Diário Ciclo Inaugural]]

Esta nota mantém a **fila priorizada de ciclos de aprendizado** do Super Cérebro PITS. Cada item fecha uma lacuna verificável identificada na documentação, nos CSVs de literatura ou nos módulos matemáticos da plataforma.

> [!info] Cobertura do Ciclo Inaugural (2026-12-29)
> Registrado em [[2026-12-29-Ciclo-Inaugural]]: **14 artigos científicos verificados** (OpenAlex + Europe PMC), **5 notas em `06-Parametros-Candidatos/`** (incluindo auditoria de `LACUNA_SEM_FONTE` UECE) e **4 propostas `EVO-001` a `EVO-004`** em `04-Laboratorio-Evolucao/`.

## Prioridade P1 — Críticas para Rigor e Coerência Científica

| Ciclo | Domínio | Lacuna / Pergunta Alvo | Base / MOC Vinculado | Status & Critério de Conclusão |
| :--- | :--- | :--- | :--- | :--- |
| **C1** | Hidrogênio & Biogás | Reconciliar condição de referência de $\rho_{\text{CH}_4}$ (`0.657` em `h2_parametros.csv` a 25 °C vs. `0.7168 kg/Nm3` em `bioenergia_parametros.csv` / ISO 6976:2016 a 0 °C, 1 atm), auditar faixa `0,145–0,155` vs. `0,1663–0,1687` em `docs/MODELO_H2.md` e corrigir DOIs divergentes detectados em `bmp_palma_forrageira` e `rendimento_h2_ch4` | [[Hidrogenio-e-Termoquimica-Biomassa]], [[Biogas-e-Biodigestao-Semiarido]], [[PARAM-Biogas-BMP-Opuntia-Semiarido-Reciclo\|PARAM BMP Opuntia]], [[PARAM-H2-Rendimento-Especifico-BSR-Biogas\|PARAM BSR]], [[2026-12-29-Ciclo-Autonomo-01-EVO002-e-Saneamento-C1\|Ciclo Autônomo 01]] | **Saneamento bibliográfico e metadados 25 °C/Sm³ concluídos em produção (Ciclo Autônomo 01):** resta apenas harmonização futura da unidade `Sm³` vs. `Nm³` na Rota B e auditoria da faixa `0,145–0,155` em `docs/MODELO_H2.md` |
| **C2** | Hidrogênio | Verificar existência de dados experimentais abertos para `rendimento_h2_campo_uece` (`SEM_FONTE` no CSV) e validar DOI de *Cenostigma pyramidale* (linha 29 de `h2_parametros.csv`) | [[Hidrogenio-e-Termoquimica-Biomassa]], [[PARAM-H2-Rendimento-Campo-Caatinga-UECE\|PARAM UECE]], [[Catalogo-Parametros.base]] | **Concluído (Ciclo Autônomo 01):** `LACUNA_SEM_FONTE` mantida como `null` após 2 rotas; DOI de *C. pyramidale* saneado para `10.5380/rf.v35i2.4632` (Quirino et al., 2005) |
| **C3** | Caatinga & PMFS | Reduzir a incerteza dominante de Sobol ($f_i$: 55,4% e $Y_i$: 26,9% da variância do IPSE Prontidão) buscando séries regionais de produtividade pós-corte e fração elegível sob PMFS | [[Manejo-Florestal-Caatinga-e-PMFS]], [[Vulnerabilidade-Socioeconomica-e-IPSE]], [[PARAM-Caatinga-Estoque-Biomassa-Aerea-Fitofisionomias\|PARAM AGB Caatinga]] | **Base regional fichada (`9–61 Mg/ha`, típico `39 Mg/ha`):** avançar para critérios de elegibilidade fundiária/APP e regeneração pós-corte |

## Prioridade P2 — Evolução dos Modelos Físicos e Territoriais

| Ciclo | Domínio | Lacuna / Pergunta Alvo | Base / MOC Vinculado | Status & Critério de Conclusão |
| :--- | :--- | :--- | :--- | :--- |
| **C4** | Biogás | Cinética dinâmica de digestão anaeróbia (Gompertz modificado / efeito de temperatura mesofílica sazonal), baixa diluição de *Opuntia* e faixas empíricas de $f_{\text{coleta}}$ por sistema criatório no Semiárido | [[Biogas-e-Biodigestao-Semiarido]], [[EVO-001-Curva-Cinetica-Gompertz-e-Efeito-Termico-Biogas\|EVO-001]], [[EVO-003-Balanco-Hidrico-Sazonal-Opuntia-Digestato-INMET\|EVO-003]], [[PARAM-Biogas-Constante-Cinetica-Primeira-Ordem\|PARAM k 1ª Ordem]] | **Em maturação (`EVO-001` em `2-Hipotese-Simulacao`; `EVO-003` em `1-Estudo`):** fechar $\lambda$, $\theta$, $r_{\text{rec}}^{\max}$ e *golden vectors* Python |
| **C5** | Clima & GIS | Expansão metodológica de $n = 10$ para matriz de contiguidade Queen/Rook ($n = 184$ municípios CE), uso de SPI/anomalia hídrica em $\delta_{\text{seca}}$ e distâncias por malha viária | [[Climatologia-INMET-e-Geoespacial]], [[LIT-2017-Rito-Precipitacao-Perturbacao-Vegetacao-Caatinga\|Rito et al. (2017)]], [[LIT-2019-Cunha-Secas-Extremas-Brasil-IDI-SPI\|Cunha et al. (2019)]], [[EVO-003-Balanco-Hidrico-Sazonal-Opuntia-Digestato-INMET\|EVO-003]] | **Em andamento ([[2026-12-29-Teste-Automacao-Diaria\|Teste Automação]]):** base seminal IDI/SPI fichada; próximo passo é detalhar fontes abertas (INMET/FUNCEME) e matriz Queen/Rook ($n = 184$) |
| **C6** | IPSE & Otimização | Elicitação estruturada de pesos do IVS vs. equiponderação, comparação de validade convergente com IVS-IPEA (explicitando ano) e fronteira de Pareto multiobjetivo (`pymoo`) | [[Vulnerabilidade-Socioeconomica-e-IPSE]], [[Metodos-Numericos-e-Simulacao-Web-Python]], [[EVO-004-Otimizacao-Multiobjetivo-Pareto-PEL-IVS-Agua\|EVO-004]] | **Em estudo (`EVO-004` em `1-Estudo`):** construir protótipo `pymoo` (NSGA-II, semente `42`) com $\Delta\text{IPSE} = 0$ |

## Prioridade P3 — Engenharia de Simulação e Performance Web

| Ciclo | Domínio | Lacuna / Pergunta Alvo | Base / MOC Vinculado | Status & Critério de Conclusão |
| :--- | :--- | :--- | :--- | :--- |
| **C7** | Simulação & Arquitetura | Arquitetura de Web Workers para Monte Carlo / Sobol em larga escala no Vite 5 + React 18 sem bloquear a interface nem degradar chunks (`manualChunks`) | [[Metodos-Numericos-e-Simulacao-Web-Python]], [[Arquitetura-PITS-React-Vite-Guardrails]], [[EVO-002-Propagacao-Incerteza-Monte-Carlo-Sobol-Bioenergia-H2\|EVO-002]] | **Concluído (`EVO-002` promovida para `4-Implementado` no Ciclo Autônomo 01):** motor Monte Carlo Triangular Truncada + Sobol/Jansen entregue em Biogás e $\text{H}_2$ com UI acessível e `104/104` testes verdes |
| **C8** | Termoquímica | Simulação de equilíbrio/gaseificação (Cantera) avaliando impacto do teor de cinzas e minerais de palma forrageira (*Opuntia ficus-indica*) e espécies nativas | [[Hidrogenio-e-Termoquimica-Biomassa]], [[LIT-2013-Sandeep-Gaseificacao-Oxi-Vapor-Biomassa-H2\|Sandeep & Dasappa (2013)]], [[LIT-2023-Brito-Reforma-Vapor-Syngas-Biomassa-H2\|Brito et al. (2023)]] | **Base de contorno fichada:** executar estudo Cantera comparando contra teto molecular estequiométrico e faixas do CSV |

## Protocolo de Fechamento de Ciclo

1. Registrar achados verificados em `01-Literatura/` (`tipo_nota: literatura`), `06-Parametros-Candidatos/` (`tipo_nota: parametro_candidato`) ou `04-Laboratorio-Evolucao/` (`tipo_nota: evolucao`).
2. Gravar lições aprendidas em `05-Memoria-da-Equipe/Diario-de-Aprendizado/` usando o template de memória.
3. Executar `python3 scripts/cerebro_sync.py --sync` e `python3 scripts/cerebro_sync.py --check`.
4. Atualizar esta tabela apenas após evidência verificada.
