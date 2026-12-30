# Plano de Implementação — Inteligência Geoespacial (Moran's I, LISA & Corredores Bioenergéticos)
**Plataforma de Inteligência Territorial Socioenergética (PITS)**  
*Passo 3 do roadmap: estatística espacial real sobre as malhas oficiais do IBGE e detecção de polos/corredores cooperativos bioenergéticos.*

---

## Princípios de Rigor
1. **Geometrias 100% Oficiais:** utiliza exclusivamente os polígonos e centróides de [malhas_ibge.json](../data/processed/malhas_ibge.json) (IBGE Malhas v3), jamais polígonos sintéticos.
2. **Decomposição Exata de Anselin (1995):** garante a identidade algébrica entre o Índice de Moran Global ($I$) e a média dos Índices Locais LISA ($I_i$) sob matriz de pesos padronizada por linha ($W$).
3. **Honestidade Amostral ($n = 10$):** declara explicitamente que os 10 municípios-piloto configuram amostra exploratória, exibindo pseudo-$p$-valores de permutação determinística (999 permutações) sem sobreinterpretar significância estatística.
4. **Validação Cruzada com PySAL (`gis` MCP):** os resultados de autocorrelação espacial são auditados contra `PySAL` (`esda` / `libpysal`) sobre GeoJSON geodésico gerado a partir da base oficial.

---

## Bloco G1 — Motor Espacial, Validação Cruzada PySAL/`gis` MCP, Auditoria & Testes (Etapa G1)
- [x] `src/lib/calcGeoespacial.ts`: distâncias geodésicas Haversine, matriz de pesos espaciais ($k$-NN e inverso da distância), Índice de Moran Global ($I$ + pseudo-$p$ determinístico), LISA (`HH / LL / HL / LH`) e extração de **Corredores Bioenergéticos Cooperativos** (energia PEL + potencial de biogás $\text{CH}_4$ combinados dentro de raio logístico configurável).
- [x] `scripts/audit/spatial_analysis.py` + `data/processed/municipios_espacial.geojson` + validação cruzada via `gis` MCP (PySAL) → relatório científico `docs/ANALISE_ESPACIAL.md`.
- [x] `src/test/calcGeoespacial.test.ts`: testes unitários e invariantes matemáticos (distância Crato–Juazeiro do Norte, padronização de linhas de $W$, identidade exata de Anselin $\frac{1}{n}\sum I_i = I$, determinismo e $\Delta\text{IPSE} = 0$).

## Bloco G2 — Mapa Regional Interativo (`MapaCaatinga`) & Painel de Corredores (`Comparador`) (Etapa G2)
- [x] `src/components/MapaCaatinga.tsx`: camada alternável **"Visão Regional (LISA & Corredores)"** renderizando os 10 polígonos oficiais do IBGE coloridos por cluster LISA (`HH / LL / HL / LH`) e linhas geodésicas de corredores bioenergéticos cooperativos clicáveis.
- [x] `src/components/geoespacial/CorredoresBioenergeticosCard.tsx` integrado em `src/pages/Comparador.tsx`: tabela/seletor de variável espacial (`PEL`, `Biogás CH₄`, `IVS`, `IPSE`), controle de raio logístico (`50–180 km`), KPIs de Moran Global e lista de corredores cooperativos recomendados.
- [x] Testes de integração UI e verificação final (`npm test`, `npx tsc --noEmit`, `npm run build`).
