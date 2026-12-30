---
name: pits-super-cerebro-obsidian
description: Governs the PITS Obsidian cognitive vault (`cerebro/`), YAML frontmatter schemas, `[[wikilinks]]`, `.base` views, JSON Canvas 1.0 `.canvas` files, 4-stage homologation funnel, and mandatory `scripts/cerebro_sync.py` synchronization and auditing. Use whenever reading, creating, updating, or auditing notes, bases, canvases, or evolution proposals in `cerebro/` or coordinating Super Cérebro workflows.
---

# PITS Super Cérebro & Cofre Obsidian Skill

Habilidade operacional para manter o cofre Obsidian **`cerebro/`** da **Plataforma de Inteligência Territorial Socioenergética (PITS)** — Framework HAMILTON íntegro, navegável, rastreável e sincronizado com o repositório de produção. Complementa obrigatoriamente `.agents/skills/pits-scientific-guardrails/SKILL.md` e `docs/REGRAS.md`.

## 1. Estrutura Obrigatória do Cofre (`cerebro/`)

O cofre contém exclusivamente `.md`, `.base`, `.canvas` e configuração `.obsidian/` (zero código `.ts`/`.tsx`/`.js`, garantindo isolamento total de `tsc`, `eslint` e `vite build`):

| Pasta | Conteúdo e Convenção de Nome |
| :--- | :--- |
| `00-Painel-Central/` | `00-Home-Super-Cerebro.md`, `Mapa-Cognitivo-PITS.canvas`, `Base-Literatura.base`, `Funil-Evolucao-PITS.base`, `Catalogo-Parametros.base` |
| `01-Literatura/` | Fichamentos verificados: `LIT-<ANO>-<PrimeiroAutor>-<Slug>.md` |
| `02-Dominios-Cientificos/` | 5 MOCs: `Biogas-e-Biodigestao-Semiarido.md`, `Hidrogenio-e-Termoquimica-Biomassa.md`, `Manejo-Florestal-Caatinga-e-PMFS.md`, `Climatologia-INMET-e-Geoespacial.md`, `Vulnerabilidade-Socioeconomica-e-IPSE.md` |
| `03-Engenharia-Simulacao/` | MOCs técnicos: `Metodos-Numericos-e-Simulacao-Web-Python.md`, `Arquitetura-PITS-React-Vite-Guardrails.md` |
| `04-Laboratorio-Evolucao/` | Propostas estruturadas: `EVO-<NNN>-<Slug>.md` |
| `05-Memoria-da-Equipe/` | `Inventario-Sincronizado-PITS.md` (gerado por `--sync`), `Curriculo-Continuo-e-Lacunas.md`, `Diario-de-Aprendizado/` |
| `06-Parametros-Candidatos/` | Lacunas `SEM_FONTE` e candidatos em maturação: `PARAM-<Dominio>-<Slug>.md` |
| `99-Templates/` | `Template-Artigo-Cientifico.md`, `Template-Proposta-Evolucao.md`, `Template-Parametro-Candidato.md`, `Template-Licao-Aprendida.md` |

## 2. Esquemas Obrigatórios de Frontmatter YAML

Toda nota `.md` fora de `99-Templates/` e `.obsidian/` exige bloco YAML iniciado na linha 1 e fechado por `---`, contendo obrigatoriamente `title` (string não vazia), `tipo_nota` e `tags` (lista não vazia).

Tipos aceitos em `tipo_nota`: `literatura`, `evolucao`, `parametro_candidato`, `dominio`, `engenharia`, `memoria`, `painel`.

1. **`literatura` (`01-Literatura/LIT-*.md`):**
   - Exigidos pelo validador: `doi_url` iniciando com `https://`, `ano` inteiro (`1900`–`2100`), `tipo_estudo` ∈ `{EXPERIMENTAL, SIMULACAO, REVISAO}`, `perfil_impacto` ∈ `{seminal, fronteira}`.
   - Campos completos de catalogação (`Base-Literatura.base`): `dominio`, `autores`, `periodico`, `escala` ∈ `{laboratorio, bancada, piloto, industrial, nacional}`, `aplicabilidade_semiarido` ∈ `{alta, media, contextual}`, `citacoes_aprox`, `data_leitura`, `agente_responsavel`, `tags` (incluir `literatura` e `dominio/<eixo>`).
2. **`evolucao` (`04-Laboratorio-Evolucao/EVO-*.md`):**
   - Exigidos pelo validador: `estagio` ∈ `{1-Estudo, 2-Hipotese-Simulacao, 3-Pronto-Para-PITS, 4-Implementado}`, `respeita_guardrails: true`.
   - Campos completos (`Funil-Evolucao-PITS.base`): `id_evolucao`, `dominio`, `prioridade` (inteiro), `impacto_plataforma` ∈ `{alto, medio}`, `delta_ipse_zero` (`true` para módulos satélites), `arquivos_alvo`, `data_criacao`, `agente_proponente`, `tags` (incluir `evolucao`).
3. **`parametro_candidato` (`06-Parametros-Candidatos/PARAM-*.md`):**
   - Exigidos pelo validador: `status_pits` ∈ `{LACUNA_SEM_FONTE, CANDIDATO_EM_ESTUDO, VALIDADO_PRONTO_CSV, HOMOLOGADO_EM_PRODUCAO}`.
   - Quando `status_pits != LACUNA_SEM_FONTE`: `doi_url` iniciando com `https://` e `unidade` não vazia são obrigatórios.
   - `minimo`, `tipico` e `maximo` devem ser numéricos ou `null`, obedecendo monotonicidade estrita `minimo <= tipico <= maximo`.
   - Campos adicionais (`Catalogo-Parametros.base`): `parametro_chave`, `dominio`, `condicoes`, `nota_literatura`, `referencia`, `agente_responsavel`, `tags` (incluir `parametro`).
4. **`dominio`, `engenharia`, `memoria`, `painel`:**
   - Exigem `title`, `tipo_nota`, `tags`, além de `dominio`, `ultima_atualizacao` e `agente_responsavel`.

## 3. Convenções Obsidian (`wikilinks`, `.base` e `.canvas`)

- **`[[wikilinks]]`:** Sempre conecte novas notas a um MOC de domínio e/ou a `[[00-Home-Super-Cerebro]]`. Nunca crie notas órfãs.
  - Fora de tabelas: `[[Nome-da-Nota]]` ou `[[Nome-da-Nota|Alias legível]]`.
  - Dentro de tabelas Markdown: **escape o pipe** com barra invertida (`[[Nome-da-Nota\|Alias legível]]`) para evitar quebra da coluna no Obsidian.
  - Todos os `[[wikilinks]]` fora de blocos de código cercados e de `99-Templates/` precisam resolver para um arquivo existente no cofre.
- **Obsidian Bases (`.base`):**
  - Use indentação com espaços (zero caracteres `TAB` literais) e mantenha a chave de topo `views:`.
  - Referencie propriedades de frontmatter sempre com o prefixo `note.` (ex.: `note.estagio`, `note.status_pits`, `note.ano`, `note.prioridade`).
  - Em `Funil-Evolucao-PITS.base`, preserve o agrupamento Kanban por `note.estagio` com `groupOrder: ["1-Estudo", "2-Hipotese-Simulacao", "3-Pronto-Para-PITS", "4-Implementado"]`.
- **JSON Canvas 1.0 (`.canvas`):**
  - JSON válido com listas `nodes` e `edges`.
  - Use IDs únicos de **16 caracteres hexadecimais** (`[0-9a-f]{16}`, padrão Obsidian Canvas 1.0) para nós e arestas.
  - Tipos de nó permitidos: `text` (exige `text`), `file` (exige `file` relativo existente dentro de `cerebro/`), `link` (exige `url`), `group`.
  - Toda aresta exige `fromNode` e `toNode` apontando para IDs de nós existentes.

## 4. Funil de Homologação em 4 Estágios

| Estágio | Significado | Critério de Entrada / Saída | Responsável |
| :--- | :--- | :--- | :--- |
| `1-Estudo` | Problema ou oportunidade mapeada com leitura inicial | Possui `LIT-*.md` vinculada ou lacuna real do repositório | Ala Científica / `github-forum-research-scout` |
| `2-Hipotese-Simulacao` | Formulação matemática/algorítmica em validação | Limites físicos, monotonicidade, `ΔIPSE = 0` e unidades testados | Cientista de domínio + `super-cerebro-orchestrator` |
| `3-Pronto-Para-PITS` | Proposta madura, auditada e pronta para código | Evidências fechadas, `arquivos_alvo` definidos e handoff emitido | `super-cerebro-orchestrator` → `tech-lead-orchestrator` |
| `4-Implementado` | Alteração integrada ao repositório e aprovada | Só após veredito `APROVADO` do `qa-verification-guardian` (`npm test`, `tsc`, `lint`, `build`, `cerebro_sync.py --check`) | `tech-lead-orchestrator` / `qa-verification-guardian` |

## 5. Sincronização e Auditoria Obrigatórias (`scripts/cerebro_sync.py`)

Execute sempre após criar, editar ou mover notas, bases, canvases ou arquivos de `.agents/`:

```bash
python3 scripts/cerebro_sync.py --sync
python3 scripts/cerebro_sync.py --check
```

- `--sync`: atualiza deterministicamente `cerebro/05-Memoria-da-Equipe/Inventario-Sincronizado-PITS.md` a partir de `data/MANIFEST.json`, `data/processed/municipios_processed.json`, `data/literature/bioenergia_parametros.csv`, `data/literature/h2_parametros.csv` e contagens do cofre.
- `--check`: audita pastas obrigatórias, frontmatter YAML, monotonicidade de `PARAM-*.md`, resolução de `[[wikilinks]]`, integridade de `.canvas`/`.base` e varredura de tokens institucionais proibidos em `cerebro/` e `.agents/`. Qualquer código diferente de `0` bloqueia o fechamento da tarefa.
