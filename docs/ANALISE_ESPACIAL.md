# Relatório de Inteligência Geoespacial (Moran's I, LISA & Corredores Bioenergéticos)
**Plataforma de Inteligência Territorial Socioenergética (PITS)** — Framework HAMILTON  
*Gerado automaticamente por `scripts/audit/spatial_analysis.py` em 15/12/2026 13:23 sobre malhas oficiais IBGE (`data/processed/malhas_ibge.json`) e GeoJSON auditado (`data/processed/municipios_espacial.geojson`).*

> [!NOTE]
> **Nota de Rigor Amostral:** A análise atual cobre os **10 municípios-piloto** ($k = 3$ vizinhos mais próximos ponderados pelo inverso da distância, 999 permutações determinísticas). Os pseudo-$p$-valores têm caráter **exploratório**; a expansão estadual para os 184 municípios do Ceará elevará o poder estatístico dos clusters LISA.

---

## 1. Autocorrelação Espacial Global (Índice de Moran $I$)

| Variável Territorial | Moran Global ($I$) | Esperado $E[I]$ | Pseudo-$p$ (999 perm.) |
| :--- | :---: | :---: | :---: |
| **PEL (MWh/ano — Caatinga PMFS)** | `+0.1460` | `-0.1111` | `0.2920` |
| **Biogás Teórico Rebanho (Nm³ CH₄/ano)** | `-0.0584` | `-0.1111` | `0.8360` |
| **Vulnerabilidade Social (IVS — Censo 2022)** | `+0.2207` | `-0.1111` | `0.1630` |

---

## 2. Decomposição LISA (Anselin, 1995) — Potencial Energético Local (PEL)

| Município | PEL (MWh/ano) | $z_i$ | Lag Espacial ($Wz_i$) | Moran Local ($I_i$) | Quadrante LISA |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Canindé | 129,039 | +1.634 | -0.075 | -0.1229 | **HL** |
| Tauá | 114,150 | +1.270 | -0.195 | -0.2473 | **HL** |
| Crateús | 104,990 | +1.046 | +0.408 | +0.4264 | **HH** |
| Sobral | 74,069 | +0.290 | +1.094 | +0.3171 | **HH** |
| Quixadá | 71,051 | +0.216 | +0.062 | +0.0133 | **HH** |
| Crato | 47,586 | -0.358 | -1.030 | +0.3683 | **LL** |
| Senador Pompeu | 28,938 | -0.814 | +0.125 | -0.1016 | **LH** |
| Cascavel | 23,373 | -0.950 | +0.481 | -0.4568 | **LH** |
| Iguatu | 22,414 | -0.973 | -0.858 | +0.8347 | **LL** |
| Juazeiro do Norte | 6,525 | -1.362 | -0.315 | +0.4284 | **LL** |

---

## 3. Corredores Bioenergéticos Cooperativos (Raio Logístico $\le 120\text{ km}$)

| Par Municipal (Corredor) | Distância Geodésica | PEL Combinado (PMFS) | Potencial CH₄ Combinado (PPM) |
| :--- | :---: | :---: | :---: |
| Juazeiro do Norte ↔ Crato | **23.2 km** | 54,111 MWh/ano | 811,699 Nm³/ano |
| Quixadá ↔ Canindé | **81.5 km** | 200,089 MWh/ano | 1,588,349 Nm³/ano |
| Iguatu ↔ Senador Pompeu | **87.3 km** | 51,352 MWh/ano | 2,083,154 Nm³/ano |
| Quixadá ↔ Senador Pompeu | **88.7 km** | 99,989 MWh/ano | 1,733,053 Nm³/ano |
| Iguatu ↔ Juazeiro do Norte | **91.7 km** | 28,939 MWh/ano | 1,649,229 Nm³/ano |
| Crateús ↔ Tauá | **96.6 km** | 219,140 MWh/ano | 2,345,967 Nm³/ano |
| Senador Pompeu ↔ Tauá | **99.2 km** | 143,088 MWh/ano | 2,152,866 Nm³/ano |
| Iguatu ↔ Crato | **100.2 km** | 69,999 MWh/ano | 1,961,160 Nm³/ano |
| Quixadá ↔ Cascavel | **107.3 km** | 94,424 MWh/ano | 1,216,784 Nm³/ano |
| Sobral ↔ Canindé | **110.2 km** | 203,107 MWh/ano | 1,238,771 Nm³/ano |
| Iguatu ↔ Tauá | **117.8 km** | 136,563 MWh/ano | 2,868,402 Nm³/ano |

---

## 4. Validação Cruzada Independente via `gis` MCP (PySAL / GeoPandas — SIRGAS 2000 UTM 24S `EPSG:31984`)

Auditoria independente executada diretamente sobre `data/processed/municipios_espacial.geojson` reprojetado para **SIRGAS 2000 / UTM Zona 24S (`EPSG:31984`)** com banda de distância de `150 km`:
- **Moran Global (`IVS` — PySAL `esda.Moran`):** $I = +0{,}1495$, $z = +1{,}0030$, $p = 0{,}165$ (concordante com o motor $k$-NN inverso-distância: $I = +0{,}2207$, $p = 0{,}163$, confirmando padrão positivo moderado exploratório em $n = 10$).
- **Moran Local (`PEL_MWH` — PySAL `esda.Moran_Local`):** confirmou os contrastes locais entre o polo urbanizado de baixa área nativa do Cariri (Juazeiro do Norte / Crato, $p_{\text{local}} = 0{,}016$) e os polos de alta biomassa nativa do Sertão (Tauá, Crateús, Canindé).
