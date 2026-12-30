---
name: pits-scientific-guardrails
description: >-
  Enforces PITS scientific modeling invariants, zero-mock data provenance, and
  verification workflows for the Plataforma de Inteligência Territorial
  Socioenergética. Use whenever editing or auditing IPSE, IVS, PEL, or H2
  equations, municipal datasets, climate/IBGE/MapBiomas pipelines, charts,
  maps, or PDF/CSV report exports in this repository.
---

# PITS Scientific & Engineering Guardrails

Apply these invariants on every change to mathematical models, data ingestion, UI indicators, or exports in `remix-of-pixel-perfect` (Plataforma PITS — Framework HAMILTON). Never cite FUNDECI or non-existent project codes anywhere in code, data, UI, or deliverables.

## 1. Zero Fictional Data & Explicit Provenance

- **Prohibited:** Never invent numbers, citations, authors, fallback constants, or synthetic historical trends (e.g., linear growth multipliers).
- **Missing empirical data:** Any missing municipal record or failed/incomplete API query (such as biodigestor registries or INMET stations below threshold) MUST remain `null` and render explicitly as `"Dados indisponíveis"` — never substitute `0` or silent mock fallbacks.
- **Provenance manifest:** All official values must trace to a verified source (`IBGE`, `MapBiomas Col. 11`, `MapBiomas Alerta v2`, `INMET`, `IPECE/SEMA-CE`, `SFB/IFN-CE`, or peer-reviewed literature) with table/variable, year, query date, and SHA-256 hash recorded in `data/MANIFEST.json`.
- **Platform naming & faithful labels:** Always use `"Plataforma de Inteligência Territorial Socioenergética"` (PITS). Name indicators strictly after what they measure (e.g., IQM ICMS-CE measures solid waste management, not PSA; never conflate *cobertura arbórea* with *vegetação nativa*; the 20% threshold in Caatinga refers to Legal Reserve per rural property under Lei nº 12.651/2012, art. 12, II).

## 2. Core Mathematical & Physical Invariants

### IPSE & Socio-Environmental Subindices (`docs/MODELO.md`)
- **IVS directionality:** Higher IVS means **MORE socially vulnerable** ($C_1$ água, $C_2$ esgoto, $C_3$ lixo, $C_4$ déficit de renda via Censo 2022, default equal weights $w = [0.25, 0.25, 0.25, 0.25]$).
- **Two complementary IPSE lenses:**
  - Bioenergy readiness (Eq. 6): $\text{IPSE}_{\text{prontidão}} = \text{PEL} / \text{IVS}^*$
  - Social inclusion priority: $\text{IPSE}_{\text{inclusão}} = \text{PEL} \times \text{IVS}^*$
- **Climate adjustment & WMO rule:** $\text{IVS}^*_m = \max(\text{IVS}_m \cdot (1 + \delta_{\text{seca},m}), 0.05)$. Annual INMET BDMEP precipitation series require **$\ge 80\%$ completeness** of hourly records per WMO criteria; incomplete series must be flagged rather than treated as drought.
- **Support indicators separation:** `IB`, `IIE`, and `IGL` are transparent supporting indicators and do NOT enter the IPSE core formula.

### Hydrogen Satellite Model (`docs/MODELO_H2.md`)
- **Strict IPSE neutrality:** $\Delta\text{IPSE} = 0$. The $H_2$ module is a satellite analytical layer and must never modify $\text{IPSE}$ or $\text{PEL}$.
- **Stoichiometric ceilings (Mass & 1st Law):**
  - **Route A (Lignocellulosic gasification + full WGS):** $Y_{H2,\text{mol}}^{\max} = 2 - n + m/2$ for $\text{CH}_m\text{O}_n$, bounding native Caatinga biomass to $0.145\text{–}0.155\text{ kg H}_2\text{/kg dry biomass}$ (conservative/typical/optimistic ranges; never apply native forest area to cultivated *Opuntia ficus-indica* palm).
  - **Route B (Biogas Steam Reforming + PSA):** Strict ceiling of $4.0\text{ mol H}_2\text{/mol CH}_4$ ($\approx 0.5027\text{ kg H}_2\text{/kg CH}_4$), derived from real IBGE PPM livestock herds with IPCC 2019 regional factors, $f_{\text{coleta}} \in [5\%, 50\%]$, $\eta_{\text{bio}} = 0.65$, and PSA recovery $75\%\text{–}90\%$.
- **Explicit WGS water footprint:** Minimum stoichiometric reaction water is $M_{\text{H2O}} / M_{\text{H2}} = 18.015 / 2.016 \approx 8.936\text{ kg H}_2\text{O/kg H}_2$.
- **Mandatory uncertainty bands & disclaimer:** Always report Conservador / Típico / Otimista ranges with the transparency notice (*"Potencial teórico-tecnológico. Não é projeto de engenharia nem previsão de produção comercial."*).

## 3. Verification Workflow (Tools & Skills)

1. **Symbolic & Dimensional Checks:** Use the `vibe-math` MCP (or `sympy` and `uncertainty-and-units` skills) to verify algebraic derivations, unit conversions ($1\text{ MWh} = 3.6\text{ GJ}$, $\text{PCI}_{H2} = 120.0\text{ MJ/kg} = 33.33\text{ kWh/kg}$), and stoichiometric bounds before committing equation changes.
2. **Official Data Cross-Checks:** Use `ibge-br` and `agrobr` MCPs (alongside `scripts/verify_data.py`) to cross-check IBGE municipality codes (e.g., Cascavel = `2303501`, not Chorozinho `2303956`), SIDRA Censo 2022/Agro 2017/PEVS/PPM tables, and agricultural/deforestation figures.
3. **Geospatial Checks:** Use the `gis` MCP (or `geopandas` skill) for municipal polygons, Haversine station matching, and projection checks — never render synthetic geometric placeholders on maps.
4. **Code & Suite Gate:** After every edit, run:
   - `npm test` (Vitest suite for IPSE, Simulator, Diagnosis, H2, and Guardrails)
   - `npx tsc --noEmit` (strict TypeScript check)
   - `npm run build` (production Vite bundle)
