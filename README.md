# PITS — Plataforma de Inteligência Territorial Socioenergética

Plataforma web de inteligência territorial e planejamento socioenergético para municípios do semiárido cearense (Bioma Caatinga), desenvolvida no âmbito do **Projeto FUNDECI/2025.0016** (Framework HAMILTON).

## Princípios de Rigor Científico e Transparência

- **Zero dados fictícios:** todos os números exibidos provêm de bases públicas oficiais ou literatura científica revisada por pares, com hashes criptográficos SHA-256 registrados em [`data/MANIFEST.json`](data/MANIFEST.json).
- **Dados indisponíveis declarados:** lacunas empíricas (ex.: ausência de cadastro de biodigestores ou séries horárias do INMET abaixo de 80% de completude) são explicitadas na interface e nas exportações, nunca preenchidas com zero.
- **Explicabilidade acessível:** todo indicador e gráfico conta com o módulo **Entenda** (o que mede, o que indica no município, impacto no planejamento, fórmula, fonte e limitações), além de página dedicada de **Guia & Glossário** e **Comparador Territorial**.

## Fontes Oficiais Integradas

- **IBGE Censo Demográfico 2022 (SIDRA Tabelas 4714, 6803, 6806, 6892, 10299):** população, área territorial, carências domiciliares (água, esgoto, lixo) e rendimento mediano.
- **IBGE Censo Agropecuário 2017 (Tabela 6881 e Práticas Sustentáveis):** SAFs, uso da terra, adubação orgânica, orientação técnica (ATER), energia solar rural, manejo florestal e associativismo.
- **IBGE PEVS 2025 (Tabela 289), PPM (Tabela 3939) e PIB Municipal (Tabela 5938):** extração de lenha, efetivos de rebanhos e PIB/VAB municipal.
- **MapBiomas Brasil (Coleção 11, 1985–2025) & MapBiomas Alerta v2 (SAD-Caatinga):** cobertura/uso do solo e alertas validados de desmatamento.
- **SFB / IFN-CE & Rede de Manejo Florestal da Caatinga (Gariglio et al., 2010; Sampaio & Silva, 2005):** estoques de biomassa e parâmetros de manejo rotativo (PMFS).
- **INMET (BDMEP 2024 & Normais Climatológicas 1991–2020 N208):** precipitação observada com critério WMO ($\ge 80\%$) e normais mensais/anuais por estação WMO.
- **IPECE / SEMA-CE (IQM 2026):** gestão de resíduos sólidos e coeficientes do ICMS Socioambiental.

## Como Executar Localmente

```sh
# 1. Instalar dependências do frontend
npm install

# 2. (Opcional) Atualizar bases oficiais complementares e reprocessar dados
python scripts/download_enrichment.py
python scripts/process_all.py

# 3. Iniciar servidor de desenvolvimento
npm run dev
```

## Testes e Verificação

```sh
npm test              # Suíte Vitest (cálculos IPSE, Simulador, Diagnóstico, H2 e Guardrails)
npx tsc --noEmit      # Verificação estrita de tipos TypeScript
npm run build         # Build de produção (Vite)
```
