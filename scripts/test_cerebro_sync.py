from __future__ import annotations

import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import cerebro_sync


REQUIRED_SUBDIRS = (
    "00-Painel-Central",
    "01-Literatura",
    "02-Dominios-Cientificos",
    "03-Engenharia-Simulacao",
    "04-Laboratorio-Evolucao",
    "05-Memoria-da-Equipe",
    "06-Parametros-Candidatos",
    "99-Templates",
)


def create_minimal_vault(root: Path) -> Path:
    vault = root / "cerebro"
    for sub in REQUIRED_SUBDIRS:
        (vault / sub).mkdir(parents=True, exist_ok=True)
    return vault


class TestCerebroSync(unittest.TestCase):
    def test_extract_wikilinks_handles_table_pipes_headings_and_ignores_code_blocks(self) -> None:
        markdown = """# Exemplo de Wikilinks

Texto com [[Nota A]] e embed ![[Diagrama-PITS.canvas]].
Tabela markdown:
| Origem | Destino |
| --- | --- |
| A | [[Nota B\\|Alias Tabela]] |
| B | [[Nota C#Secao 2|Alias Padrao]] |
| C | [[Base-Literatura.base#Vista]] |
| D | [[#Secao Local]] |

```markdown
Exemplo ignorado [[Nota Inexistente]] e ![[Outro.canvas]]
```

Link final [[Nota D#^bloco-1]].
"""
        links = cerebro_sync.extract_wikilinks(markdown)
        self.assertEqual(
            links,
            [
                "Nota A",
                "Diagrama-PITS.canvas",
                "Nota B",
                "Nota C",
                "Base-Literatura.base",
                "Nota D",
            ],
        )

    def test_parse_frontmatter_reads_scalars_numbers_booleans_nulls_and_lists(self) -> None:
        text = """---
title: "Estudo Caatinga 2026"
tipo_nota: literatura
ano: 2024
fator_conversao: 0.155
respeita_guardrails: true
revisado: false
minimo: null
tipico: ~
maximo:
doi_url: ""
tags_inline: [caatinga, h2, "bioresiduos"]
tags:
  - literatura
  - caatinga
  - "h2-verde"
---
Corpo da nota.
"""
        parsed = cerebro_sync.parse_frontmatter(text)
        self.assertIsNotNone(parsed)
        assert parsed is not None
        self.assertEqual(parsed["title"], "Estudo Caatinga 2026")
        self.assertEqual(parsed["tipo_nota"], "literatura")
        self.assertEqual(parsed["ano"], 2024)
        self.assertIsInstance(parsed["ano"], int)
        self.assertAlmostEqual(parsed["fator_conversao"], 0.155)
        self.assertIs(parsed["respeita_guardrails"], True)
        self.assertIs(parsed["revisado"], False)
        self.assertIsNone(parsed["minimo"])
        self.assertIsNone(parsed["tipico"])
        self.assertIsNone(parsed["maximo"])
        self.assertEqual(parsed["doi_url"], "")
        self.assertEqual(parsed["tags_inline"], ["caatinga", "h2", "bioresiduos"])
        self.assertEqual(parsed["tags"], ["literatura", "caatinga", "h2-verde"])

        self.assertIsNone(cerebro_sync.parse_frontmatter("# Sem frontmatter\nTexto."))
        self.assertIsNone(cerebro_sync.parse_frontmatter("---\ntitle: Aberto\nSem fechamento"))

    def test_validate_vault_catches_broken_links_bad_canvas_bad_base_and_non_monotonic_param(
        self,
    ) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            vault = create_minimal_vault(Path(tmp))

            # Nota valida referenciada por outras notas
            (vault / "00-Painel-Central" / "00-Home-Super-Cerebro.md").write_text(
                "---\n"
                "title: Home\n"
                "tipo_nota: painel\n"
                "tags: [painel]\n"
                "---\n"
                "Painel principal.\n",
                encoding="utf-8",
            )

            # Nota com link quebrado
            (vault / "02-Dominios-Cientificos" / "Nota-Quebrada.md").write_text(
                "---\n"
                "title: Nota Quebrada\n"
                "tipo_nota: dominio\n"
                "tags: [dominio]\n"
                "---\n"
                "Link quebrado para [[Destino-Inexistente]].\n",
                encoding="utf-8",
            )

            # Parametro candidato nao-monotonico (minimo > tipico)
            (vault / "06-Parametros-Candidatos" / "PARAM-Ruim.md").write_text(
                "---\n"
                "title: Parametro Ruim\n"
                "tipo_nota: parametro_candidato\n"
                "status_pits: CANDIDATO_EM_ESTUDO\n"
                "doi_url: https://doi.org/10.1000/test\n"
                "unidade: kg H2/kg\n"
                "minimo: 0.20\n"
                "tipico: 0.10\n"
                "maximo: 0.30\n"
                "tags: [parametro]\n"
                "---\n"
                "Texto.\n",
                encoding="utf-8",
            )

            # Canvas invalido: edge apontando para no inexistente + file node inexistente + id duplicado
            bad_canvas = {
                "nodes": [
                    {"id": "n1", "type": "text", "text": "No 1"},
                    {"id": "n1", "type": "file", "file": "00-Painel-Central/Nao-Existe.md"},
                ],
                "edges": [
                    {"id": "e1", "fromNode": "n1", "toNode": "n_fantasma"},
                ],
            }
            (vault / "03-Engenharia-Simulacao" / "Mapa-Ruim.canvas").write_text(
                json.dumps(bad_canvas), encoding="utf-8"
            )

            # Arquivo .base com TAB literal e sem views:
            (vault / "01-Literatura" / "Base-Ruim.base").write_text(
                "filters:\n\t- tipo_nota == 'literatura'\n",
                encoding="utf-8",
            )

            errors = cerebro_sync.validate_vault(vault)
            joined = "\n".join(errors)

            self.assertIn("Destino-Inexistente", joined)
            self.assertIn("PARAM-Ruim.md", joined)
            self.assertIn("n_fantasma", joined)
            self.assertIn("Nao-Existe.md", joined)
            self.assertIn("n1", joined)
            self.assertIn("Base-Ruim.base", joined)

            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                exit_code = cerebro_sync.main(["--check", "--vault", str(vault)])
            self.assertEqual(exit_code, 1)
            self.assertIn("FALHA", buf.getvalue())

    def test_validate_vault_blocks_forbidden_institutional_tokens(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            vault = create_minimal_vault(root)
            agents_dir = root / ".agents"
            (agents_dir / "roles").mkdir(parents=True, exist_ok=True)
            (agents_dir / "skills" / "pits-scientific-guardrails").mkdir(
                parents=True, exist_ok=True
            )

            forbidden_name = "FUND" + "ECI"
            forbidden_code = "2025.00" + "16"

            # Deve ser bloqueado no vault
            (vault / "05-Memoria-da-Equipe" / "Nota-Proibida.md").write_text(
                "---\n"
                "title: Nota Proibida\n"
                "tipo_nota: memoria\n"
                "tags: [memoria]\n"
                "---\n"
                f"Mencao indevida a {forbidden_name}.\n",
                encoding="utf-8",
            )

            # Deve ser bloqueado em .agents/roles
            (agents_dir / "roles" / "role-ruim.md").write_text(
                f"Codigo bloqueado {forbidden_code}.\n",
                encoding="utf-8",
            )

            # pits-scientific-guardrails/SKILL.md deve ser excluido da varredura
            (agents_dir / "skills" / "pits-scientific-guardrails" / "SKILL.md").write_text(
                f"Nunca cite {forbidden_name}.\n",
                encoding="utf-8",
            )

            errors = cerebro_sync.validate_vault(vault, agents_dir=agents_dir)
            joined = "\n".join(errors)
            self.assertIn("Nota-Proibida.md", joined)
            self.assertIn("role-ruim.md", joined)
            self.assertNotIn("SKILL.md", joined)

    def test_validate_vault_accepts_valid_vault_and_lacuna_param(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            vault = create_minimal_vault(Path(tmp))
            (vault / "00-Painel-Central" / "00-Home-Super-Cerebro.md").write_text(
                "---\ntitle: Home\ntipo_nota: painel\ntags: [painel]\n---\n"
                "Ver [[LIT-Test]] e [[EVO-Test]] e [[PARAM-Lacuna]].\n",
                encoding="utf-8",
            )
            (vault / "01-Literatura" / "LIT-Test.md").write_text(
                "---\n"
                "title: Artigo Teste\n"
                "tipo_nota: literatura\n"
                "doi_url: https://doi.org/10.1000/ok\n"
                "ano: 2024\n"
                "tipo_estudo: EXPERIMENTAL\n"
                "perfil_impacto: seminal\n"
                "tags: [literatura]\n"
                "---\n"
                "Conteudo valido.\n",
                encoding="utf-8",
            )
            (vault / "04-Laboratorio-Evolucao" / "EVO-Test.md").write_text(
                "---\n"
                "title: Evolucao Teste\n"
                "tipo_nota: evolucao\n"
                "estagio: 1-Estudo\n"
                "respeita_guardrails: true\n"
                "tags: [evolucao]\n"
                "---\n"
                "Conteudo valido.\n",
                encoding="utf-8",
            )
            (vault / "06-Parametros-Candidatos" / "PARAM-Lacuna.md").write_text(
                "---\n"
                "title: Lacuna UECE\n"
                "tipo_nota: parametro_candidato\n"
                "status_pits: LACUNA_SEM_FONTE\n"
                'doi_url: ""\n'
                "minimo: null\n"
                "tipico: null\n"
                "maximo: null\n"
                "tags: [parametro, lacuna]\n"
                "---\n"
                "Lacuna declarada.\n",
                encoding="utf-8",
            )
            (vault / "01-Literatura" / "Base-Ok.base").write_text(
                "filters:\n  and:\n    - 'tipo_nota == \"literatura\"'\nviews:\n  - type: table\n    name: Tudo\n",
                encoding="utf-8",
            )
            canvas_ok = {
                "nodes": [
                    {"id": "n1", "type": "file", "file": "00-Painel-Central/00-Home-Super-Cerebro.md"},
                    {"id": "n2", "type": "link", "url": "https://doi.org/10.1000/ok"},
                ],
                "edges": [{"id": "e1", "fromNode": "n1", "toNode": "n2"}],
            }
            (vault / "03-Engenharia-Simulacao" / "Mapa-Ok.canvas").write_text(
                json.dumps(canvas_ok), encoding="utf-8"
            )

            errors = cerebro_sync.validate_vault(vault)
            self.assertEqual(errors, [])

            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                exit_code = cerebro_sync.main(["--check", "--vault", str(vault)])
            self.assertEqual(exit_code, 0)
            self.assertIn("[CHECK] OK", buf.getvalue())

    def test_sync_inventory_generates_utf8_report_from_real_repo(self) -> None:
        repo_root = Path(__file__).resolve().parent.parent
        with tempfile.TemporaryDirectory() as tmp:
            vault = create_minimal_vault(Path(tmp))
            (vault / "01-Literatura" / "LIT-Exemplo.md").write_text(
                "---\ntitle: Exemplo\ntipo_nota: literatura\ntags: [lit]\n---\n",
                encoding="utf-8",
            )
            (vault / "04-Laboratorio-Evolucao" / "EVO-001.md").write_text(
                "---\n"
                "title: EVO 001\n"
                "tipo_nota: evolucao\n"
                "estagio: 2-Hipotese-Simulacao\n"
                "respeita_guardrails: true\n"
                "tags: [evo]\n"
                "---\n",
                encoding="utf-8",
            )

            output_path = cerebro_sync.sync_inventory(repo_root, vault)
            self.assertEqual(
                output_path,
                vault / "05-Memoria-da-Equipe" / "Inventario-Sincronizado-PITS.md",
            )
            self.assertTrue(output_path.exists())

            content = output_path.read_text(encoding="utf-8")
            fm = cerebro_sync.parse_frontmatter(content)
            self.assertIsNotNone(fm)
            assert fm is not None
            self.assertEqual(fm["tipo_nota"], "memoria")
            self.assertEqual(fm["dominio"], "governanca")
            self.assertEqual(fm["agente_responsavel"], "super-cerebro-orchestrator")
            self.assertEqual(fm["tags"], ["cerebro", "inventario", "proveniencia"])

            # Verifica conteudo real do repositorio
            self.assertIn("Plataforma de Inteligência Territorial Socioenergética (PITS)", content)
            self.assertIn("Quixadá", content)
            self.assertIn("2311306", content)
            self.assertIn("Cascavel", content)
            self.assertIn("2303501", content)
            self.assertIn("rendimento_h2_campo_uece", content)
            self.assertIn("rendimento_fermentacao_escura", content)
            self.assertIn("SEM_FONTE", content)
            self.assertIn("CONFIRMADO", content)
            self.assertIn("2-Hipotese-Simulacao", content)
            self.assertIn("[[00-Home-Super-Cerebro]]", content)
            self.assertIn("[[Curriculo-Continuo-e-Lacunas]]", content)
            self.assertIn("| `05-Memoria-da-Equipe` | 1 |", content)

            second_path = cerebro_sync.sync_inventory(repo_root, vault)
            second_content = second_path.read_text(encoding="utf-8")
            self.assertEqual(content, second_content)

    def test_sync_inventory_is_idempotent_with_existing_memoria_notes(self) -> None:
        repo_root = Path(__file__).resolve().parent.parent
        with tempfile.TemporaryDirectory() as tmp:
            vault = create_minimal_vault(Path(tmp))
            (vault / "05-Memoria-da-Equipe" / "Curriculo-Continuo-e-Lacunas.md").write_text(
                "---\n"
                "title: Curriculo\n"
                "tipo_nota: memoria\n"
                "dominio: governanca\n"
                "ultima_atualizacao: 2026-12-29\n"
                "agente_responsavel: super-cerebro-orchestrator\n"
                "tags: [cerebro, memoria]\n"
                "---\n",
                encoding="utf-8",
            )

            first_path = cerebro_sync.sync_inventory(repo_root, vault)
            first_content = first_path.read_text(encoding="utf-8")
            self.assertIn("| `05-Memoria-da-Equipe` | 2 |", first_content)

            second_path = cerebro_sync.sync_inventory(repo_root, vault)
            second_content = second_path.read_text(encoding="utf-8")
            self.assertIn("| `05-Memoria-da-Equipe` | 2 |", second_content)
            self.assertEqual(first_content, second_content)


if __name__ == "__main__":
    unittest.main()
