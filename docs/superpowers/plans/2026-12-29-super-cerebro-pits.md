# Super Cérebro PITS & Cofre Cognitivo Obsidian Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implantar o **Super Cérebro da PITS** — um cofre Obsidian estruturado (`cerebro/`), um Conselho Científico de 4 especialistas integrado aos 6 agentes de engenharia de `.agents/TEAM.md`, um utilitário determinístico de sincronia/auditoria (`scripts/cerebro_sync.py`), uma rodada inaugural real de literatura científica e propostas de evolução, testes Vitest de guardrail e uma automação recorrente de aprendizado contínuo.

**Architecture:** Arquitetura Cognitiva Dual (Abordagem A) separando a **Ala Científica** (pesquisa bibliográfica seminal + fronteira, modelagem físico-química/territorial e proposição no cofre `cerebro/`) da **Ala de Engenharia & Operação** (execução em código React/TS/Python e gate independente do `qa-verification-guardian`), mediadas por um funil de homologação em 4 estágios (`1-Estudo` -> `2-Hipotese-Simulacao` -> `3-Pronto-Para-PITS` -> `4-Implementado`). O cofre vive fora de `src/` para isolamento total de bundle/lint, sendo sincronizado com `data/MANIFEST.json` e `data/literature/*.csv` via Python puro.

**Tech Stack:** Obsidian Vault (Markdown YAML frontmatter, `[[wikilinks]]`, `.base` YAML Views/Kanban, JSON Canvas 1.0 `.canvas`), Python 3 stdlib (`argparse`, `json`, `csv`, `re`, `pathlib`, `unittest`), Vitest (`jsdom`), Antigravity Skills/Roles e Scheduled Automations (`sidecar.json`).

**Spec:** [docs/superpowers/specs/2026-12-29-super-cerebro-pits-design.md](file:///c:/Users/Hamilton/remix-of-pixel-perfect/docs/superpowers/specs/2026-12-29-super-cerebro-pits-design.md)

## Global Constraints

- **Arquivos estritamente somente leitura:** `.agents/skills/pits-scientific-guardrails/SKILL.md` e `docs/prompts/EXECUTOR_H2.md` nunca podem ser modificados; asserções existentes em `src/test/guardrails*.test.ts` nunca podem ser enfraquecidas.
- **Nomenclatura oficial obrigatória:** `"Plataforma de Inteligência Territorial Socioenergética"` (PITS) — Framework HAMILTON.
- **Proibição de citações bloqueadas e dados inventados:** Zero ocorrências dos padrões bloqueados em `src/test/guardrailsInstitucional.test.ts`; zero DOIs, autores ou números inventados de memória; dados ausentes permanecem `null` / `"Dados indisponíveis"`.
- **Invariantes físicos e de domínio:** Neutralidade estrita $\Delta\text{IPSE} = 0$ nos módulos satélites (Biogás e H₂), monotonicidade `minimo <= tipico <= maximo`, teto 1ª Lei CHP $\le 85\%$, teto estequiométrico H₂ ($4.0\text{ mol H}_2/\text{mol CH}_4$ e $\le 0.18\text{ kg H}_2/\text{kg seca}$), proibição de termos especulativos/populistas (`LCOE`, `LCOH`, `payback`, `R$/kg`, equivalências de carros/casas) em código/UI protegidos.
- **Isolamento de build e Windows:** Zero arquivos `.ts`/`.tsx`/`.js` dentro de `cerebro/`; Python 3 stdlib com `encoding="utf-8"`; no Windows PowerShell usar `npm.cmd`, `npx.cmd` e `py -3` (ou `python`) evitando alterações no Git commit sem pedido explícito do usuário.
- **Segurança de automação:** Toda automação agendada (`sidecar.json`) nasce **DISABLED** — nunca habilitar automaticamente em `config.json` ou via RPC.

## Review Focus

- **Wikilinks com alias escapado em tabelas e subcaminhos (`[[Nota\|Alias]]`, `[[Nota#Secao]]`, `[[Nota#^bloco]]`):** `extract_wikilinks()` deve extrair apenas o alvo do arquivo base sem falhar por causa de `\|`, `#heading` ou `#^block`, nem marcar links internos à mesma nota (`[[#Secao]]`) como quebrados.
- **Blocos de código cercados (` ``` `) contendo exemplos de `[[wikilinks]]`:** `extract_wikilinks()` deve ignorar texto dentro de fenced code blocks e pasta `99-Templates/` para evitar falsos positivos em documentação de exemplos.
- **Parâmetros `SEM_FONTE` com valores nulos vs. parâmetros numéricos não monotônicos:** `validate_vault()` deve aceitar `minimo: null`, `tipico: null`, `maximo: null` e `doi_url: ""` quando `status_pits == "LACUNA_SEM_FONTE"`, mas rejeitar `minimo > tipico` ou `tipico > maximo` ou `doi_url` sem `https://` quando `status_pits != "LACUNA_SEM_FONTE"`.
- **Integridade de `.canvas` e `.base`:** `validate_vault()` deve rejeitar JSON inválido, IDs duplicados ou arestas `fromNode`/`toNode` apontando para nós inexistentes em `.canvas`, bem como tabulações (`\t`) ou ausência de `views:` em arquivos `.base`.
- **Vazamento de identificadores institucionais proibidos ou falhas de UTF-8 no Windows:** `validate_vault()` deve ler arquivos com `encoding="utf-8"` e falhar se qualquer nota em `cerebro/` ou arquivo em `.agents/` contiver padrões proibidos por `src/test/guardrailsInstitucional.test.ts`.

---

## Mapa de Arquivos do Projeto

| Ação | Caminho | Responsabilidade |
| :--- | :--- | :--- |
| Criar | `scripts/cerebro_sync.py` | CLI `--sync` e `--check` para sincronizar `MANIFEST.json`/`data/literature/*.csv` e auditar `cerebro/` e `.agents/` |
| Criar | `scripts/test_cerebro_sync.py` | Suíte `unittest` cobrindo parser YAML, wikilinks, `.canvas`, `.base`, monotonicidade, `SEM_FONTE` e guardrails |
| Modificar | `.gitignore` | Ignorar apenas estado efêmero de janela do Obsidian (`cerebro/.obsidian/workspace*.json`, `cache`) |
| Criar | `cerebro/.obsidian/{app,core-plugins,graph,templates}.json` | Configuração nativa do cofre (Bases, Canvas, Templates, Grafo colorido por domínio Caatinga) |
| Criar | `cerebro/00-Painel-Central/{00-Home-Super-Cerebro.md,Mapa-Cognitivo-PITS.canvas,Base-Literatura.base,Funil-Evolucao-PITS.base,Catalogo-Parametros.base}` | Painel inicial, mapa visual JSON Canvas e 3 bancos de dados Obsidian Bases (incluindo Kanban de evolução) |
| Criar | `cerebro/02-Dominios-Cientificos/*.md` (5 arquivos) | MOCs científicos de Biogás, H₂, Caatinga/PMFS, Clima/GIS e Vulnerabilidade/IPSE |
| Criar | `cerebro/03-Engenharia-Simulacao/*.md` (2 arquivos) | MOCs de métodos numéricos/simulação e arquitetura PITS React/Vite/Guardrails |
| Criar | `cerebro/05-Memoria-da-Equipe/{Curriculo-Continuo-e-Lacunas.md,Inventario-Sincronizado-PITS.md}` | Fila priorizada de estudos contínuos e inventário espelhado por `cerebro_sync.py --sync` |
| Criar | `cerebro/99-Templates/*.md` (4 arquivos) | Templates Obsidian (Literatura, Evolução, Parâmetro Candidato, Lição Aprendida) |
| Criar | `.agents/roles/{super-cerebro-orchestrator,curador-literatura-cientifica,cientista-bioenergia-biogas,cientista-hidrogenio-termoquimica,cientista-territorial-caatinga}.md` | Coordenador cognitivo + 4 cientistas especialistas |
| Criar | `.agents/skills/{pits-super-cerebro-obsidian,pits-scientific-research-council}/SKILL.md` | Skills modulares para operação do cofre e pesquisa científica rigorosa |
| Criar | `.agents/prompts/{ciclo-aprendizado-super-cerebro,curadoria-literatura-e-modelagem,homologacao-proposta-para-codigo}.md` | Playbooks copiáveis de aprendizado contínuo, curadoria e homologação |
| Modificar | `AGENTS.md`, `.agents/TEAM.md`, `.agents/roles/{tech-lead-orchestrator,github-forum-research-scout,qa-verification-guardian}.md` | Integração formal da Ala Científica, cofre `cerebro/` e gate `cerebro_sync.py --check` |
| Criar | `cerebro/01-Literatura/LIT-*.md` (>= 8 arquivos), `cerebro/06-Parametros-Candidatos/PARAM-*.md` (>= 4), `cerebro/04-Laboratorio-Evolucao/EVO-001..004.md` (>= 4), `cerebro/05-Memoria-da-Equipe/Diario-de-Aprendizado/2026-12-29-Ciclo-Inaugural.md` | Ciclo inaugural real verificado via APIs acadêmicas + primeiras propostas de evolução da PITS |
| Criar | `src/test/guardrailsSuperCerebro.test.ts` | Teste Vitest verificando integridade do cofre, `.canvas`, `.agents/` e zero citações bloqueadas |
| Criar | `<configDir>/sidecars/pits-super-cerebro-aprendizado/sidecar.json` | Automação agendada diária (`America/Fortaleza`, criada DISABLED) |

---

### Task 1: Motor de Sincronização e Auditoria (`scripts/cerebro_sync.py`)

**Files:**
- Create: `scripts/cerebro_sync.py`
- Test: `scripts/test_cerebro_sync.py`

**Interfaces:**
- Consumes: `data/MANIFEST.json`, `data/literature/bioenergia_parametros.csv`, `data/literature/h2_parametros.csv`, `data/processed/municipios_processed.json`
- Produces:
  - `parse_frontmatter(text: str) -> dict[str, object] | None`
  - `extract_wikilinks(text: str) -> list[str]`
  - `validate_vault(vault_dir: Path, agents_dir: Path | None = None) -> list[str]`
  - `sync_inventory(repo_root: Path, vault_dir: Path) -> Path`
  - `main(argv: list[str] | None = None) -> int` (flags `--sync`, `--check`, `--vault`, `--repo-root`)

- [ ] **Step 1: Write the failing unit test suite `scripts/test_cerebro_sync.py`**

```python
import json
import tempfile
import unittest
from pathlib import Path

from cerebro_sync import extract_wikilinks, parse_frontmatter, sync_inventory, validate_vault


class TestCerebroSync(unittest.TestCase):
    def test_extract_wikilinks_handles_table_pipes_headings_and_ignores_code_blocks(self):
        md = (
            "Veja [[Nota A\\|Alias]], [[Nota B#Secao]], [[Nota C#^bloco]], [[#Local]].\n"
            "```markdown\n[[LinkFalsoEmCodigo]]\n```\n"
            "Embutido ![[Base-Literatura.base#Tabela]]"
        )
        self.assertEqual(
            extract_wikilinks(md),
            ["Nota A", "Nota B", "Nota C", "Base-Literatura.base"],
        )

    def test_parse_frontmatter_reads_scalars_numbers_booleans_nulls_and_lists(self):
        md = (
            "---\n"
            'title: "Teste"\n'
            "tipo_nota: parametro_candidato\n"
            "minimo: 0.20\n"
            "tipico: null\n"
            "respeita_guardrails: true\n"
            "tags:\n"
            "  - parametro\n"
            "  - dominio/biogas\n"
            "---\nCorpo"
        )
        fm = parse_frontmatter(md)
        self.assertEqual(fm["title"], "Teste")
        self.assertEqual(fm["minimo"], 0.2)
        self.assertIsNone(fm["tipico"])
        self.assertIs(fm["respeita_guardrails"], True)
        self.assertEqual(fm["tags"], ["parametro", "dominio/biogas"])

    def test_validate_vault_catches_broken_links_bad_canvas_bad_base_and_non_monotonic_param(self):
        with tempfile.TemporaryDirectory() as tmp:
            v = Path(tmp) / "cerebro"
            for d in [
                "00-Painel-Central", "01-Literatura", "02-Dominios-Cientificos",
                "03-Engenharia-Simulacao", "04-Laboratorio-Evolucao",
                "05-Memoria-da-Equipe", "06-Parametros-Candidatos", "99-Templates",
            ]:
                (v / d).mkdir(parents=True)
            (v / "00-Painel-Central" / "Home.md").write_text(
                "---\ntitle: Home\ntipo_nota: painel\ntags:\n  - cerebro\n---\n[[Inexistente]]\n",
                encoding="utf-8",
            )
            (v / "00-Painel-Central" / "Bad.canvas").write_text(
                json.dumps({"nodes": [{"id": "a", "type": "text", "x": 0, "y": 0, "width": 100, "height": 100, "text": "x"}],
                            "edges": [{"id": "e1", "fromNode": "a", "toNode": "missing"}]}),
                encoding="utf-8",
            )
            (v / "00-Painel-Central" / "Bad.base").write_text("filters:\n\t- 'a == 1'\n", encoding="utf-8")
            (v / "06-Parametros-Candidatos" / "PARAM-Ruim.md").write_text(
                "---\ntitle: Ruim\ntipo_nota: parametro_candidato\nstatus_pits: CANDIDATO_EM_ESTUDO\n"
                "minimo: 0.5\ntipico: 0.3\nmaximo: 0.8\nunidade: 'd^-1'\ndoi_url: 'http://inseguro'\n"
                "tags:\n  - parametro\n---\n",
                encoding="utf-8",
            )
            (v / "06-Parametros-Candidatos" / "PARAM-SemFonte.md").write_text(
                "---\ntitle: Lacuna\ntipo_nota: parametro_candidato\nstatus_pits: LACUNA_SEM_FONTE\n"
                "minimo: null\ntipico: null\nmaximo: null\nunidade: 'kg/kg'\ndoi_url: ''\n"
                "tags:\n  - parametro\n---\n",
                encoding="utf-8",
            )
            errors = validate_vault(v)
            joined = "\n".join(errors)
            self.assertIn("Inexistente", joined)
            self.assertIn("missing", joined)
            self.assertIn("Bad.base", joined)
            self.assertIn("PARAM-Ruim.md", joined)
            self.assertNotIn("PARAM-SemFonte.md", joined)

    def test_validate_vault_blocks_forbidden_institutional_tokens(self):
        with tempfile.TemporaryDirectory() as tmp:
            v = Path(tmp) / "cerebro"
            for d in [
                "00-Painel-Central", "01-Literatura", "02-Dominios-Cientificos",
                "03-Engenharia-Simulacao", "04-Laboratorio-Evolucao",
                "05-Memoria-da-Equipe", "06-Parametros-Candidatos", "99-Templates",
            ]:
                (v / d).mkdir(parents=True)
            bad_token = "FUND" + "ECI"
            (v / "00-Painel-Central" / "Nota.md").write_text(
                f"---\ntitle: T\ntipo_nota: painel\ntags:\n  - cerebro\n---\nTexto {bad_token}\n",
                encoding="utf-8",
            )
            errors = validate_vault(v)
            self.assertTrue(any("proibido" in e.lower() for e in errors))

    def test_sync_inventory_generates_utf8_report_from_real_repo(self):
        repo_root = Path(__file__).resolve().parent.parent
        with tempfile.TemporaryDirectory() as tmp:
            v = Path(tmp) / "cerebro"
            (v / "05-Memoria-da-Equipe").mkdir(parents=True)
            out = sync_inventory(repo_root, v)
            content = out.read_text(encoding="utf-8")
            self.assertIn("Quixadá", content)
            self.assertIn("rendimento_h2_campo_uece", content)
            self.assertIn("SEM_FONTE", content)
```

- [ ] **Step 2: Run test suite to verify it fails before implementation**

Run: `py -3 -m unittest scripts/test_cerebro_sync.py -v` (fallback `python -m unittest scripts/test_cerebro_sync.py -v`)
Expected: FAIL with `ModuleNotFoundError: No module named 'cerebro_sync'`.

- [ ] **Step 3: Implement `scripts/cerebro_sync.py` (Python 3 stdlib only, UTF-8)**

Implement `parse_frontmatter`, `extract_wikilinks`, `validate_vault`, `sync_inventory`, and CLI `main` respecting:
- Required folders: `00-Painel-Central`, `01-Literatura`, `02-Dominios-Cientificos`, `03-Engenharia-Simulacao`, `04-Laboratorio-Evolucao`, `05-Memoria-da-Equipe`, `06-Parametros-Candidatos`, `99-Templates`.
- Frontmatter rules per `tipo_nota` (`literatura`, `evolucao`, `parametro_candidato`, `dominio`, `engenharia`, `memoria`, `painel`) matching Section 5.2 and 5.3 of the spec.
- Wikilink index matching both basename without `.md` (`LIT-2024-...`) and exact filename with extension (`Base-Literatura.base`, `Mapa-Cognitivo-PITS.canvas`) as well as vault-relative paths; stripping `\\|...`, `|...`, and `#...`, skipping pure `#...` local heading links and fenced code blocks.
- Canvas JSON validation: unique IDs across `nodes` + `edges`, required fields per node `type`, valid `fromNode`/`toNode` references.
- Base YAML validation: UTF-8 readable, no literal tabs `\t`, contains top-level `views:`.
- Institutional guardrail regex check on all `.md`/`.base`/`.canvas` in `cerebro/` and optionally `.agents/` (using patterns compiled without writing literal blocked words in comments).
- `--sync` writes `cerebro/05-Memoria-da-Equipe/Inventario-Sincronizado-PITS.md` with valid YAML frontmatter, SHA-256 hash table from `data/MANIFEST.json`, 10-municipality overview from `data/processed/municipios_processed.json`, counts of `CONFIRMADO` vs `SEM_FONTE` rows in `data/literature/bioenergia_parametros.csv` and `data/literature/h2_parametros.csv`, explicit list of `SEM_FONTE` gaps, and current vault note counts by folder/stage.

- [ ] **Step 4: Run unit tests to verify they pass**

Run: `py -3 -m unittest scripts/test_cerebro_sync.py -v`
Expected: PASS (all 5 test methods OK, exit code 0).

---

### Task 2: Fundação do Cofre Obsidian (`cerebro/`) e `.gitignore`

**Files:**
- Modify: `.gitignore`
- Create: `cerebro/.obsidian/app.json`, `cerebro/.obsidian/core-plugins.json`, `cerebro/.obsidian/graph.json`, `cerebro/.obsidian/templates.json`
- Create: `cerebro/99-Templates/Template-Artigo-Cientifico.md`, `Template-Proposta-Evolucao.md`, `Template-Parametro-Candidato.md`, `Template-Licao-Aprendida.md`
- Create: `cerebro/00-Painel-Central/00-Home-Super-Cerebro.md`, `Mapa-Cognitivo-PITS.canvas`, `Base-Literatura.base`, `Funil-Evolucao-PITS.base`, `Catalogo-Parametros.base`
- Create: `cerebro/02-Dominios-Cientificos/Biogas-e-Biodigestao-Semiarido.md`, `Hidrogenio-e-Termoquimica-Biomassa.md`, `Manejo-Florestal-Caatinga-e-PMFS.md`, `Climatologia-INMET-e-Geoespacial.md`, `Vulnerabilidade-Socioeconomica-e-IPSE.md`
- Create: `cerebro/03-Engenharia-Simulacao/Metodos-Numericos-e-Simulacao-Web-Python.md`, `Arquitetura-PITS-React-Vite-Guardrails.md`
- Create: `cerebro/05-Memoria-da-Equipe/Curriculo-Continuo-e-Lacunas.md`

**Interfaces:**
- Consumes: `scripts/cerebro_sync.py` (`--sync` and `--check`), `docs/MODELO*.md`, `docs/REGRAS.md`
- Produces: Complete navigable Obsidian vault ready for Obsidian Desktop ("Open folder as vault" -> `cerebro/`), with valid `.base` views (`table`, `cards`, `kanban`), valid JSON Canvas 1.0 `.canvas`, and 5 scientific + 2 engineering MOCs.

- [ ] **Step 1: Update `.gitignore` to ignore ephemeral Obsidian session files**

Append:
```gitignore
# Obsidian ephemeral UI state (keep vault notes, bases, canvas and graph config tracked)
cerebro/.obsidian/workspace.json
cerebro/.obsidian/workspace-mobile.json
cerebro/.obsidian/cache
```

- [ ] **Step 2: Create `cerebro/.obsidian/` configuration files**

Configure `core-plugins.json` enabling `file-explorer`, `global-search`, `switcher`, `graph`, `backlink`, `outgoing-link`, `tag-pane`, `properties`, `page-preview`, `templates`, `note-composer`, `command-palette`, `canvas`, `bases`, `outline`; `templates.json` pointing to `99-Templates`; `graph.json` with Caatinga-inspired color groups for `#literatura`, `#evolucao`, `#parametro`, `#dominio/biogas`, `#dominio/hidrogenio`, `#dominio/caatinga`, `#engenharia`.

- [ ] **Step 3: Create the 4 Obsidian Templates in `cerebro/99-Templates/`**

Use the exact YAML frontmatter schemas from Spec Section 5.2 for `Template-Artigo-Cientifico.md`, `Template-Proposta-Evolucao.md`, `Template-Parametro-Candidato.md`, and `Template-Licao-Aprendida.md`.

- [ ] **Step 4: Create `cerebro/00-Painel-Central/` (Home MOC, 3 `.base` files, `Mapa-Cognitivo-PITS.canvas`)**

- `Base-Literatura.base`: filters `file.hasTag("literatura")`, views `Tabela Científica` (`table`, sorted by `ano` DESC) and `Galeria de Artigos` (`cards`). Note properties prefixed with `note.` under `properties:`.
- `Funil-Evolucao-PITS.base`: filters `file.hasTag("evolucao")`, views `Kanban de Evolução` (`kanban`, `groupBy: { property: note.estagio, direction: ASC }`, `groupOrder: ["1-Estudo", "2-Hipotese-Simulacao", "3-Pronto-Para-PITS", "4-Implementado"]`) and `Roadmap Priorizado` (`table`, sorted by `prioridade` ASC).
- `Catalogo-Parametros.base`: filters `file.hasTag("parametro")`, views `Parâmetros & Lacunas` (`table`, grouped by `status_pits`) and `Kanban de Curadoria` (`kanban`, `groupOrder: ["LACUNA_SEM_FONTE", "CANDIDATO_EM_ESTUDO", "VALIDADO_PRONTO_CSV", "HOMOLOGADO_EM_PRODUCAO"]`).
- `Mapa-Cognitivo-PITS.canvas`: valid JSON Canvas 1.0 with 16-char lowercase hex IDs, non-overlapping groups (`Super Cérebro`, `Ala Científica`, `Ala de Engenharia`, `Modelos PITS`, `Funil de Evolução`), file nodes pointing to real vault notes, and labeled directed edges.
- `00-Home-Super-Cerebro.md`: central dashboard with links to all 5 scientific MOCs, 2 engineering MOCs, `[[Inventario-Sincronizado-PITS]]`, `[[Curriculo-Continuo-e-Lacunas]]`, and embeds `![[Funil-Evolucao-PITS.base]]`, `![[Base-Literatura.base]]`, `![[Catalogo-Parametros.base]]`.

- [ ] **Step 5: Create the 5 Scientific Domain MOCs (`02-Dominios-Cientificos/`), 2 Engineering MOCs (`03-Engenharia-Simulacao/`), and `05-Memoria-da-Equipe/Curriculo-Continuo-e-Lacunas.md`**

Ground every equation, parameter, and open research question directly in `docs/MODELO.md`, `docs/MODELO_BIOENERGIA.md`, `docs/MODELO_H2.md`, `docs/SENSIBILIDADE_IPSE.md`, and `package.json`. Include LaTeX formulas, `[[wikilinks]]`, and concrete next study targets.

- [ ] **Step 6: Sync inventory and validate the vault foundation**

Run: `py -3 scripts/cerebro_sync.py --sync` and `py -3 scripts/cerebro_sync.py --check`
Expected: Both exit with code `0`; `cerebro/05-Memoria-da-Equipe/Inventario-Sincronizado-PITS.md` created with real `MANIFEST.json` hashes and 0 validation errors.

---

### Task 3: Expansão da Equipe Integrada em `.agents/` e Constituição (`AGENTS.md`, `TEAM.md`)

**Files:**
- Create: `.agents/roles/super-cerebro-orchestrator.md`
- Create: `.agents/roles/curador-literatura-cientifica.md`
- Create: `.agents/roles/cientista-bioenergia-biogas.md`
- Create: `.agents/roles/cientista-hidrogenio-termoquimica.md`
- Create: `.agents/roles/cientista-territorial-caatinga.md`
- Create: `.agents/skills/pits-super-cerebro-obsidian/SKILL.md`
- Create: `.agents/skills/pits-scientific-research-council/SKILL.md`
- Create: `.agents/prompts/ciclo-aprendizado-super-cerebro.md`
- Create: `.agents/prompts/curadoria-literatura-e-modelagem.md`
- Create: `.agents/prompts/homologacao-proposta-para-codigo.md`
- Modify: `AGENTS.md`, `.agents/TEAM.md`, `.agents/roles/tech-lead-orchestrator.md`, `.agents/roles/github-forum-research-scout.md`, `.agents/roles/qa-verification-guardian.md`

**Interfaces:**
- Consumes: `cerebro/` structure and schemas from Task 2, `scripts/cerebro_sync.py` from Task 1, existing `.agents/TEAM.md` and `.agents/skills/pits-scientific-guardrails/SKILL.md` (read-only).
- Produces: Complete 11-agent operational constitution, roles, progressive-disclosure `SKILL.md` files (following `agentskills.io` YAML frontmatter), and executable playbooks with explicit handoff between Scientific Wing and Engineering Wing.

- [ ] **Step 1: Create the 5 new role definitions in `.agents/roles/`**

Follow the exact structural convention of existing `.agents/roles/*.md` (`Objetivo`, `Responsabilidades`, `Limites de Atuação`, `Artefatos de Entrada e Saída`, `Protocolo de Acionamento e Handoff`, `Critérios Objetivos de Verificação`). Explicitly enforce zero-mock, DOI verification, $\Delta\text{IPSE} = 0$, and read-only protection of `pits-scientific-guardrails/SKILL.md`.

- [ ] **Step 2: Create the 2 new modular skills in `.agents/skills/`**

- `pits-super-cerebro-obsidian/SKILL.md`: YAML frontmatter (`name`, `description`), vault directory contract, frontmatter schemas, Obsidian Markdown/Base/Canvas rules, `py -3 scripts/cerebro_sync.py --sync` & `--check` workflow, and 4-stage funnel protocol.
- `pits-scientific-research-council/SKILL.md`: YAML frontmatter (`name`, `description`), dual search protocol (seminal high-citation + recent frontier papers via OpenAlex/PubMed/Europe PMC/arXiv), empirical range extraction (`min/tipico/max`), dimensional & stoichiometric verification (`vibe-math`/`sympy`), Semiárido applicability scoring, and `EVO-XXX` drafting rules.

- [ ] **Step 3: Create the 3 new executable playbooks in `.agents/prompts/`**

Create `ciclo-aprendizado-super-cerebro.md`, `curadoria-literatura-e-modelagem.md`, and `homologacao-proposta-para-codigo.md` with mandatory pre-reads, copyable prompt blocks, stop conditions, and exact verification commands.

- [ ] **Step 4: Update `AGENTS.md`, `.agents/TEAM.md`, and the 3 bridging roles (`tech-lead-orchestrator.md`, `github-forum-research-scout.md`, `qa-verification-guardian.md`)**

Update cleanly to register `cerebro/`, `scripts/cerebro_sync.py`, the 11-agent dual-wing lifecycle diagram, routing matrix entries for scientific research/learning cycles, post-task memory feedback rule, and `cerebro_sync.py --check` in the QA gate. Do NOT touch `.agents/skills/pits-scientific-guardrails/SKILL.md` or `docs/prompts/EXECUTOR_H2.md`.

- [ ] **Step 5: Verify `.agents/` and `cerebro/` integrity**

Run: `py -3 scripts/cerebro_sync.py --check`
Expected: Exit code `0` (zero guardrail violations across `cerebro/` and `.agents/`).

---

### Task 4: Ciclo Inaugural Real de Pesquisa Científica, Parâmetros Candidatos e Propostas de Evolução

**Files:**
- Create: `cerebro/01-Literatura/LIT-*.md` (>= 8 verified real scientific articles)
- Create: `cerebro/06-Parametros-Candidatos/PARAM-*.md` (>= 4 candidate/gap parameter notes)
- Create: `cerebro/04-Laboratorio-Evolucao/EVO-001-*.md` through `EVO-004-*.md` (>= 4 concrete platform progression proposals)
- Create: `cerebro/05-Memoria-da-Equipe/Diario-de-Aprendizado/2026-12-29-Ciclo-Inaugural.md`
- Modify: `cerebro/02-Dominios-Cientificos/*.md` and `cerebro/03-Engenharia-Simulacao/*.md` (add `[[wikilinks]]` to the newly curated `LIT-*`, `PARAM-*`, and `EVO-*` notes)

**Interfaces:**
- Consumes: Live scholarly APIs (OpenAlex API / Europe PMC / PubMed via `literature-search-openalex` or verified web/API queries), `cerebro/` templates & schemas from Task 2, `scripts/cerebro_sync.py`.
- Produces: First live-researched scientific corpus in `cerebro/` with 100% real verified DOIs, citation counts, empirical ranges, and actionable `EVO-001..004` proposals ready to drive PITS development.

- [ ] **Step 1: Execute real scholarly literature queries (Seminal + Frontier) across all PITS pillars**

Query live OpenAlex / Crossref / Europe PMC APIs (zero citations from memory!) for:
1. **Biogás — Cinética anaeróbia & BMP** (seminal classic e.g. Angelidaki et al. BMP protocol / Batstone et al. ADM1 + recent frontier 2023–2026 on modified Gompertz/co-digestion kinetic modeling).
2. **Biogás no Semiárido — Palma forrageira (*Opuntia ficus-indica*) & estercos** (seminal/experimental Calabrò et al. / Krümpel et al. + recent 2023–2026 co-digestion/water-saving studies).
3. **Hidrogênio — Gaseificação de biomassa lignocelulósica & Reforma a vapor de biogás (BSR + PSA)** (seminal review + recent 2023–2026 thermodynamic/exergy & water footprint study).
4. **Caatinga — Manejo Florestal Sustentável (PMFS), biomassa seca & dinâmica climática** (seminal Caatinga biomass/PMFS paper + recent 2023–2026 remote sensing / dry-forest energy sustainability study).
5. **Simulação, Análise de Sensibilidade & Decisão Multicritério Socioenergética** (seminal Sobol/Saltelli global sensitivity analysis or Monte Carlo energy uncertainty + recent 2023–2026 decentralized bioenergy optimization paper).

- [ ] **Step 2: Author >= 8 verified `LIT-*.md` notes in `cerebro/01-Literatura/`**

Every note MUST contain verified `doi_url` (`https://doi.org/...`), exact authors, publication year, journal, citation count from the live query, key equations/empirical findings, Semiárido applicability analysis, and links to the corresponding domain MOC in `02-Dominios-Cientificos/`.

- [ ] **Step 3: Author >= 4 `PARAM-*.md` notes in `cerebro/06-Parametros-Candidatos/`**

Include:
- Real `SEM_FONTE` gaps tracked from `data/literature/h2_parametros.csv` (`rendimento_h2_campo_uece` with `status_pits: LACUNA_SEM_FONTE`);
- Verified kinetic / co-digestion / thermodynamic candidate parameters extracted from Step 2 (`status_pits: CANDIDATO_EM_ESTUDO`, `minimo <= tipico <= maximo`, real `doi_url` and `nota_literatura: "[[LIT-...]]"`).

- [ ] **Step 4: Author >= 4 concrete evolution proposals `EVO-001`..`EVO-004` in `cerebro/04-Laboratorio-Evolucao/`**

Design 4 high-value, guardrail-compliant proposals for PITS:
- `EVO-001`: **Curva Cinética Temporal de Produção de Biogás (Gompertz Modificado / 1ª Ordem) e Efeito Térmico Sazonal no Simulador Bioenergético** (`estagio: 2-Hipotese-Simulacao`, $\Delta\text{IPSE} = 0$).
- `EVO-002`: **Análise de Incerteza Monte Carlo e Sensibilidade Global (Sobol) nas Faixas Conservador/Típico/Otimista de Biogás e H₂** (`estagio: 2-Hipotese-Simulacao`, $\Delta\text{IPSE} = 0$).
- `EVO-003`: **Balanço Hídrico de Co-Digestão Acoplado à Sazonalidade Pluviométrica INMET e Reuso de Fração Líquida do Digestato** (`estagio: 1-Estudo`, $\Delta\text{IPSE} = 0$).
- `EVO-004`: **Otimização Multiobjetivo Territorial (Fronteira de Pareto PEL × IVS × Estresse Hídrico) para Priorização Municipal** (`estagio: 1-Estudo`, preservando IPSE oficial intacto).

- [ ] **Step 5: Cross-link domain MOCs, log `2026-12-29-Ciclo-Inaugural.md`, sync and validate**

Update `02-Dominios-Cientificos/*.md` and `03-Engenharia-Simulacao/*.md` with links to the new notes, write `cerebro/05-Memoria-da-Equipe/Diario-de-Aprendizado/2026-12-29-Ciclo-Inaugural.md`, and run:
`py -3 scripts/cerebro_sync.py --sync` and `py -3 scripts/cerebro_sync.py --check`
Expected: Both exit code `0`, inventory reflects >= 8 literature notes, >= 4 candidate parameters, >= 4 evolution proposals, and 0 broken links or guardrail violations.

---

### Task 5: Teste Automatizado Vitest (`src/test/guardrailsSuperCerebro.test.ts`) e Gate Completo de Qualidade

**Files:**
- Create: `src/test/guardrailsSuperCerebro.test.ts`

**Interfaces:**
- Consumes: `cerebro/`, `.agents/`, `scripts/cerebro_sync.py`
- Produces: Automated Vitest regression guardrail ensuring future edits to PITS never break the Super Brain vault structure, `.canvas` JSON validity, `.agents/` 11-role catalog, or institutional guardrails.

- [ ] **Step 1: Write `src/test/guardrailsSuperCerebro.test.ts`**

Test assertions:
1. All 8 required folders in `cerebro/` and all 5 files in `cerebro/00-Painel-Central/` exist.
2. `cerebro/00-Painel-Central/Mapa-Cognitivo-PITS.canvas` parses as valid JSON with unique IDs and all edge `fromNode`/`toNode` resolving to existing nodes.
3. All 11 role files in `.agents/roles/`, 8 skill directories in `.agents/skills/`, and 9 playbooks in `.agents/prompts/` exist, and `.agents/skills/pits-scientific-guardrails/SKILL.md` remains intact.
4. Zero files in `cerebro/` or `.agents/` (excluding this test) contain patterns blocked by `guardrailsInstitucional.test.ts`.
5. `cerebro/01-Literatura/` contains >= 8 `LIT-*.md` files with `doi_url: "https://` and `cerebro/04-Laboratorio-Evolucao/` contains >= 4 `EVO-*.md` files.

- [ ] **Step 2: Run the complete verification gate**

Run in order:
1. `py -3 -m unittest scripts/test_cerebro_sync.py -v`
2. `py -3 scripts/cerebro_sync.py --check`
3. `npm.cmd test`
4. `npx.cmd tsc --noEmit`
5. `npm.cmd run lint`
6. `npm.cmd run build`

Expected: All 6 commands return exit code `0`, 100% of Vitest tests pass, 0 TypeScript errors, 0 ESLint errors (no new warnings beyond pre-existing baseline), and clean production Vite + PWA build.

---

### Task 6: Automação Agendada de Evolução Contínua (`pits-super-cerebro-aprendizado`)

**Files:**
- Create: `C:\Users\Hamilton\.gemini\config\sidecars\pits-super-cerebro-aprendizado\sidecar.json`

**Interfaces:**
- Consumes: `.agents/prompts/ciclo-aprendizado-super-cerebro.md`, `cerebro/05-Memoria-da-Equipe/Curriculo-Continuo-e-Lacunas.md`, `scripts/cerebro_sync.py`
- Produces: Native Antigravity recurring scheduled automation (`CRON_TZ=America/Fortaleza 0 8 * * *`, created **DISABLED**) with explicit scoped permissions (`workspace_uris`, `read_url` for OpenAlex/Europe PMC/Crossref/PubMed/arXiv/GitHub, and `command(py -3 scripts/cerebro_sync.py)`), surfaced via `<automation-card sidecar-id="pits-super-cerebro-aprendizado"></automation-card>`.

- [ ] **Step 1: Write `sidecar.json` following the `automation` skill strictly**

Use exact positional `args`:
`["CRON_TZ=America/Fortaleza 0 8 * * *", "agentapi", "new-conversation", "--model=pro", "--", "<self-contained prompt referencing .agents/prompts/ciclo-aprendizado-super-cerebro.md, cerebro/05-Memoria-da-Equipe/Curriculo-Continuo-e-Lacunas.md, and scripts/cerebro_sync.py>"]`, `"restart_policy": "always"`, `"display_name": "Super Cérebro PITS — Estudo Científico Diário"`, and minimal scoped `agent_permissions` (zero wildcards like `*`). NEVER enable it automatically.

- [ ] **Step 2: Surface the disabled state prominently with `<automation-card>`**

Follow `automation` skill Steps 4.3–4.4: state boldly on the first line of the automation section that **`Super Cérebro PITS — Estudo Científico Diário`** is created **DISABLED** and will not run until enabled, emit `<automation-card sidecar-id="pits-super-cerebro-aprendizado"></automation-card>` on its own line, and offer to run a test or wait for user enablement.
