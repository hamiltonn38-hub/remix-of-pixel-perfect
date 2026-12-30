# Playbook: Curadoria de Literatura e Modelagem Científica (`curador-literatura-cientifica` + Cientista de Domínio)

## Propósito

Executar fichamento bibliográfico verificável (pares seminal + fronteira) seguido de validação matemática, estequiométrica, climática ou espacial por um especialista da Ala Científica da PITS, alimentando `cerebro/01-Literatura/`, `cerebro/06-Parametros-Candidatos/` e `cerebro/04-Laboratorio-Evolucao/`.

## Leitura Obrigatória Prévia

- `AGENTS.md`
- `.agents/roles/curador-literatura-cientifica.md`
- Papel do cientista de domínio acionado (`cientista-bioenergia-biogas.md`, `cientista-hidrogenio-termoquimica.md` ou `cientista-territorial-caatinga.md`)
- `.agents/skills/pits-scientific-research-council/SKILL.md`
- `.agents/skills/pits-super-cerebro-obsidian/SKILL.md`
- `.agents/skills/pits-scientific-guardrails/SKILL.md`
- `docs/REGRAS.md` e a especificação do domínio (`docs/MODELO.md`, `docs/MODELO_BIOENERGIA.md`, `docs/MODELO_H2.md` ou `docs/SENSIBILIDADE_IPSE.md`)

## Prompt Copiável

```markdown
Você está executando uma rodada coordenada da Ala Científica da Plataforma de Inteligência Territorial Socioenergética (PITS) (`curador-literatura-cientifica` → cientista de domínio).

TEMA / PARÂMETRO ALVO:
- Domínio: [biogas | hidrogenio | caatinga_pmfs | clima_gis | socioeconomia_ipse]
- Pergunta científica ou lacuna `SEM_FONTE`: [Ex.: reconciliação de rho_CH4, BMP de palma + esterco caprino, produtividade pós-corte PMFS...]
- Cientista revisor: [cientista-bioenergia-biogas | cientista-hidrogenio-termoquimica | cientista-territorial-caatinga]

ETAPA 1 — CURADORIA BIBLIOGRÁFICA (`curador-literatura-cientifica`):
1. Busque em OpenAlex, PubMed, Europe PMC e/ou arXiv pelo menos um par complementar: **1 artigo seminal** (`perfil_impacto: seminal`) + **1 artigo de fronteira 2022–2026+** (`perfil_impacto: fronteira`).
2. Verifique cada DOI/URL diretamente na resposta da base acadêmica antes de escrever. Nunca invente DOI, autores, ano, periódico ou valores numéricos.
3. Grave `cerebro/01-Literatura/LIT-<ANO>-<PrimeiroAutor>-<Slug>.md` com frontmatter YAML completo (`title`, `tipo_nota: literatura`, `dominio`, `perfil_impacto`, `autores`, `ano`, `periodico`, `doi_url`, `tipo_estudo`, `escala`, `aplicabilidade_semiarido`, `citacoes_aprox`, `data_leitura`, `agente_responsavel: curador-literatura-cientifica`, `tags`).
4. Registre condições experimentais/de referência (temperatura, pressão, base seca/úmida, CNTP vs. padrão) e limitações de transferência para a Caatinga cearense.

ETAPA 2 — VALIDAÇÃO CIENTÍFICA E CURADORIA (`cientista de domínio`):
1. Audite as faixas extraídas com verificação dimensional/estequiométrica (`vibe-math`/`sympy`, `cantera` para termoquímica, `ibge-br`/`agrobr`/`gis`/`geopandas`/`pymoo` para território):
   - Biogás: 1ª Lei (CHP $\eta_e + \eta_{th} \le 85\%$), balanço TS/VS/água, MCF pasto seco ($< 5\%$ vs. esterqueira líquida), ANP 886/2022, $\Delta\text{IPSE} = 0$, zero termos especulativos (`LCOE`, `LCOH`, `payback`, `R$/kWh`, `R$/MWh`, `R$/kg`, equivalências populistas).
   - Hidrogênio: limite $\text{CH}_m\text{O}_n$ ($\le 0{,}18\text{ kg H}_2/\text{kg seca}$ Rota A) e $\le 4{,}0\text{ mol H}_2/\text{mol CH}_4$ (Rota B), `1.000 kg H2 = 33,33 MWh PCI`, água estequiométrica mínima `8,936 kg H2O/kg H2` (`8,9–9,0 m³/t H2`), $\Delta\text{IPSE} = 0$.
   - Caatinga/IPSE: Reserva Legal 20% por imóvel rural (Lei nº 12.651/2012, art. 12, II), cobertura arbórea ≠ vegetação nativa, IQM = resíduos sólidos, completude INMET/WMO $\ge 80\%$, semente fixa em Sobol/Monte Carlo/Pareto.
2. Crie/atualize `cerebro/06-Parametros-Candidatos/PARAM-<Dominio>-<Slug>.md` com `minimo <= tipico <= maximo` (ou `null` em `LACUNA_SEM_FONTE`).
3. Atualize o MOC correspondente em `cerebro/02-Dominios-Cientificos/` e, se houver ganho comprovado para a plataforma, abra ou refine uma proposta `EVO-*` em `1-Estudo` ou `2-Hipotese-Simulacao`.
4. Ao final, rode `python3 scripts/cerebro_sync.py --sync` e `python3 scripts/cerebro_sync.py --check`.

CONDIÇÕES DE PARADA:
- Não altere `src/`, `data/literature/*.csv`, `data/processed/`, `scripts/` ou `.agents/skills/pits-scientific-guardrails/SKILL.md`.
- Se surgir ambiguidade metodológica de H2, registre imediatamente em `docs/DUVIDAS_H2.md`.

FORMATO EXATO DE SAÍDA:
1. **Pares Bibliográficos Verificados:** `[Nota LIT-* | Perfil | Ano | Tipo/Escala | Aplicabilidade Semiárido | DOI Verificado]`
2. **Validação Física/Dimensional:** equações, checagens executadas e limites respeitados
3. **Parâmetros `PARAM-*.md` Criados/Atualizados:** `[Arquivo | Chave | status_pits | min / típico / máx | Unidade]`
4. **Atualização de MOC / Proposta `EVO-*` e Resultado de `cerebro_sync.py --check`**
```
