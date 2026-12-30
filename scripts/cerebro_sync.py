from __future__ import annotations

import argparse
import csv
from datetime import datetime, timezone
import json
from pathlib import Path
import re
import sys

PLATFORM_NAME = "Plataforma de Inteligência Territorial Socioenergética (PITS)"

REQUIRED_VAULT_DIRS: tuple[str, ...] = (
    "00-Painel-Central",
    "01-Literatura",
    "02-Dominios-Cientificos",
    "03-Engenharia-Simulacao",
    "04-Laboratorio-Evolucao",
    "05-Memoria-da-Equipe",
    "06-Parametros-Candidatos",
    "99-Templates",
)

VALID_TIPO_NOTA = frozenset(
    {
        "literatura",
        "evolucao",
        "parametro_candidato",
        "dominio",
        "engenharia",
        "memoria",
        "painel",
    }
)
VALID_TIPO_ESTUDO = frozenset({"EXPERIMENTAL", "SIMULACAO", "REVISAO"})
VALID_PERFIL_IMPACTO = frozenset({"seminal", "fronteira"})
VALID_ESTAGIO = frozenset(
    {
        "1-Estudo",
        "2-Hipotese-Simulacao",
        "3-Pronto-Para-PITS",
        "4-Implementado",
    }
)
VALID_STATUS_PITS = frozenset(
    {
        "LACUNA_SEM_FONTE",
        "CANDIDATO_EM_ESTUDO",
        "VALIDADO_PRONTO_CSV",
        "HOMOLOGADO_EM_PRODUCAO",
    }
)
VALID_CANVAS_NODE_TYPES = frozenset({"text", "file", "link", "group"})

# Padrões construídos por concatenação para evitar tokens literais proibidos no código-fonte.
FORBIDDEN_PATTERNS: tuple[re.Pattern[str], ...] = (
    re.compile(r"\bFUND" + r"ECI\b", re.IGNORECASE),
    re.compile(r"2025\.00" + r"16"),
)

_INT_RE = re.compile(r"[+-]?\d+")
_FLOAT_RE = re.compile(r"[+-]?(?:\d+\.\d*|\.\d+|\d+(?:\.\d+)?[eE][+-]?\d+)")
_FENCED_CODE_RE = re.compile(r"```[\s\S]*?```|~~~[\s\S]*?~~~")
_WIKILINK_RE = re.compile(r"!?\[\[([^\[\]\r\n]+?)\]\]")
_INLINE_COMMENT_RE = re.compile(r"\s+#.*$")


def _unquote(value: str) -> str | None:
    if len(value) >= 2 and value[0] == '"' and value[-1] == '"':
        return value[1:-1].replace('\\"', '"').replace("\\\\", "\\")
    if len(value) >= 2 and value[0] == "'" and value[-1] == "'":
        return value[1:-1].replace("''", "'")
    return None


def _split_inline_list(inner: str) -> list[str]:
    items: list[str] = []
    current: list[str] = []
    quote: str | None = None
    escaped = False
    for ch in inner:
        if escaped:
            current.append(ch)
            escaped = False
            continue
        if ch == "\\" and quote == '"':
            current.append(ch)
            escaped = True
            continue
        if ch in ('"', "'"):
            if quote is None:
                quote = ch
            elif quote == ch:
                quote = None
            current.append(ch)
            continue
        if ch == "," and quote is None:
            token = "".join(current).strip()
            if token:
                items.append(token)
            current = []
            continue
        current.append(ch)
    tail = "".join(current).strip()
    if tail:
        items.append(tail)
    return items


def _parse_scalar(raw: str) -> object:
    text = raw.strip()
    if not text:
        return None
    unquoted = _unquote(text)
    if unquoted is not None:
        return unquoted
    cleaned = _INLINE_COMMENT_RE.sub("", text).strip()
    unquoted_after = _unquote(cleaned)
    if unquoted_after is not None:
        return unquoted_after
    lower = cleaned.lower()
    if lower in ("null", "~"):
        return None
    if lower == "true":
        return True
    if lower == "false":
        return False
    if _INT_RE.fullmatch(cleaned):
        return int(cleaned)
    if _FLOAT_RE.fullmatch(cleaned):
        return float(cleaned)
    return cleaned


def _parse_value(raw: str) -> object:
    text = raw.strip()
    if text.startswith("[") and text.endswith("]"):
        inner = text[1:-1].strip()
        if not inner:
            return []
        return [_parse_scalar(item) for item in _split_inline_list(inner)]
    return _parse_scalar(text)


def parse_frontmatter(text: str) -> dict[str, object] | None:
    """Analisa o frontmatter YAML padrão do Obsidian delimitado por '---' na linha 1."""
    if text.startswith("\ufeff"):
        text = text[1:]
    lines = text.replace("\r\n", "\n").replace("\r", "\n").split("\n")
    if not lines or lines[0].strip() != "---":
        return None

    end_idx: int | None = None
    for idx in range(1, len(lines)):
        if lines[idx].strip() == "---":
            end_idx = idx
            break
    if end_idx is None:
        return None

    result: dict[str, object] = {}
    current_list_key: str | None = None

    for raw_line in lines[1:end_idx]:
        stripped = raw_line.strip()
        if not stripped or stripped.startswith("#"):
            continue

        if current_list_key is not None and (stripped.startswith("- ") or stripped == "-"):
            item_raw = stripped[2:].strip() if stripped.startswith("- ") else ""
            existing = result.get(current_list_key)
            if not isinstance(existing, list):
                existing = []
                result[current_list_key] = existing
            existing.append(_parse_scalar(item_raw) if item_raw else None)
            continue

        if not raw_line.startswith((" ", "\t")) and ":" in raw_line:
            key, _, raw_val = raw_line.partition(":")
            key_clean = key.strip()
            if not key_clean:
                continue
            val_clean = raw_val.strip()
            if val_clean == "" or val_clean.startswith("#"):
                result[key_clean] = None
                current_list_key = key_clean
            else:
                current_list_key = None
                result[key_clean] = _parse_value(val_clean)
        else:
            current_list_key = None

    return result


def extract_wikilinks(text: str) -> list[str]:
    """Extrai nomes-alvo limpos de wikilinks e embeds fora de blocos de código cercados."""
    without_code = _FENCED_CODE_RE.sub("", text)
    targets: list[str] = []
    for match in _WIKILINK_RE.finditer(without_code):
        inner = match.group(1)
        # Remove alias de tabela (\|...) ou alias padrão (|...) antes do subcaminho (#...)
        without_alias = re.split(r"\\?\|", inner, maxsplit=1)[0]
        target = without_alias.split("#", 1)[0].strip()
        if target:
            targets.append(target)
    return targets


def _is_number(value: object) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool)


def _is_ignored_vault_rel(rel: Path) -> bool:
    return any(part.startswith(".") for part in rel.parts)


def _scan_forbidden_tokens(content: str, label: str, errors: list[str]) -> None:
    for pattern in FORBIDDEN_PATTERNS:
        if pattern.search(content):
            errors.append(
                f"{label}: token institucional proibido detectado (padrão {pattern.pattern})."
            )


def _validate_markdown_note(
    path: Path,
    rel_posix: str,
    content: str,
    file_index: set[str],
    errors: list[str],
) -> None:
    fm = parse_frontmatter(content)
    if fm is None:
        errors.append(f"{rel_posix}: frontmatter YAML ausente ou não fechado com '---'.")
        return

    title = fm.get("title")
    if not isinstance(title, str) or not title.strip():
        errors.append(f"{rel_posix}: campo obrigatório 'title' ausente ou vazio.")

    tipo_nota = fm.get("tipo_nota")
    if not isinstance(tipo_nota, str) or tipo_nota not in VALID_TIPO_NOTA:
        errors.append(
            f"{rel_posix}: 'tipo_nota' inválido ({tipo_nota!r}); esperado um de {sorted(VALID_TIPO_NOTA)}."
        )

    tags = fm.get("tags")
    if not isinstance(tags, list) or len(tags) == 0 or any(
        not isinstance(t, str) or not t.strip() for t in tags
    ):
        errors.append(f"{rel_posix}: campo obrigatório 'tags' deve ser uma lista não vazia.")

    if tipo_nota == "literatura":
        doi_url = fm.get("doi_url")
        if not isinstance(doi_url, str) or not doi_url.startswith("https://"):
            errors.append(f"{rel_posix}: literatura exige 'doi_url' iniciando com 'https://'.")
        ano = fm.get("ano")
        if not isinstance(ano, int) or isinstance(ano, bool) or not (1900 <= ano <= 2100):
            errors.append(f"{rel_posix}: literatura exige 'ano' inteiro entre 1900 e 2100.")
        tipo_estudo = fm.get("tipo_estudo")
        if not isinstance(tipo_estudo, str) or tipo_estudo not in VALID_TIPO_ESTUDO:
            errors.append(
                f"{rel_posix}: literatura exige 'tipo_estudo' em {sorted(VALID_TIPO_ESTUDO)}."
            )
        perfil_impacto = fm.get("perfil_impacto")
        if not isinstance(perfil_impacto, str) or perfil_impacto not in VALID_PERFIL_IMPACTO:
            errors.append(
                f"{rel_posix}: literatura exige 'perfil_impacto' em {sorted(VALID_PERFIL_IMPACTO)}."
            )

    elif tipo_nota == "evolucao":
        estagio = fm.get("estagio")
        if not isinstance(estagio, str) or estagio not in VALID_ESTAGIO:
            errors.append(f"{rel_posix}: evolucao exige 'estagio' em {sorted(VALID_ESTAGIO)}.")
        if fm.get("respeita_guardrails") is not True:
            errors.append(f"{rel_posix}: evolucao exige 'respeita_guardrails: true'.")

    elif tipo_nota == "parametro_candidato":
        status_pits = fm.get("status_pits")
        if not isinstance(status_pits, str) or status_pits not in VALID_STATUS_PITS:
            errors.append(
                f"{rel_posix}: parametro_candidato exige 'status_pits' em {sorted(VALID_STATUS_PITS)}."
            )
        if status_pits != "LACUNA_SEM_FONTE":
            doi_url = fm.get("doi_url")
            if not isinstance(doi_url, str) or not doi_url.startswith("https://"):
                errors.append(
                    f"{rel_posix}: parametro_candidato ({status_pits}) exige 'doi_url' com 'https://'."
                )
            unidade = fm.get("unidade")
            if not isinstance(unidade, str) or not unidade.strip():
                errors.append(
                    f"{rel_posix}: parametro_candidato ({status_pits}) exige 'unidade' não vazia."
                )

        minimo = fm.get("minimo")
        tipico = fm.get("tipico")
        maximo = fm.get("maximo")
        for field_name, field_val in (("minimo", minimo), ("tipico", tipico), ("maximo", maximo)):
            if field_val is not None and not _is_number(field_val):
                errors.append(
                    f"{rel_posix}: campo '{field_name}' deve ser numérico ou null (recebido {field_val!r})."
                )
        if _is_number(minimo) and _is_number(tipico) and float(minimo) > float(tipico):  # type: ignore[arg-type]
            errors.append(
                f"{rel_posix}: violação de monotonicidade (minimo {minimo} > tipico {tipico})."
            )
        if _is_number(tipico) and _is_number(maximo) and float(tipico) > float(maximo):  # type: ignore[arg-type]
            errors.append(
                f"{rel_posix}: violação de monotonicidade (tipico {tipico} > maximo {maximo})."
            )
        if _is_number(minimo) and _is_number(maximo) and float(minimo) > float(maximo):  # type: ignore[arg-type]
            errors.append(
                f"{rel_posix}: violação de monotonicidade (minimo {minimo} > maximo {maximo})."
            )

    for target in extract_wikilinks(content):
        if target not in file_index:
            errors.append(f"{rel_posix}: wikilink quebrado [[{target}]].")


def _validate_canvas_file(
    vault_dir: Path, rel_posix: str, content: str, errors: list[str]
) -> None:
    try:
        data = json.loads(content)
    except json.JSONDecodeError as exc:
        errors.append(f"{rel_posix}: JSON inválido no Canvas ({exc}).")
        return

    if not isinstance(data, dict):
        errors.append(f"{rel_posix}: raiz do Canvas deve ser um objeto JSON.")
        return

    nodes = data.get("nodes")
    edges = data.get("edges")
    if not isinstance(nodes, list) or not isinstance(edges, list):
        errors.append(f"{rel_posix}: Canvas exige listas 'nodes' e 'edges'.")
        return

    seen_ids: set[str] = set()
    node_ids: set[str] = set()
    vault_resolved = vault_dir.resolve()

    for idx, node in enumerate(nodes):
        if not isinstance(node, dict):
            errors.append(f"{rel_posix}: node[{idx}] deve ser um objeto.")
            continue
        node_id = node.get("id")
        if not isinstance(node_id, str) or not node_id.strip():
            errors.append(f"{rel_posix}: node[{idx}] sem 'id' válido.")
            continue
        if node_id in seen_ids:
            errors.append(f"{rel_posix}: id duplicado no Canvas: {node_id!r}.")
        seen_ids.add(node_id)
        node_ids.add(node_id)

        ntype = node.get("type")
        if not isinstance(ntype, str) or ntype not in VALID_CANVAS_NODE_TYPES:
            errors.append(
                f"{rel_posix}: node {node_id!r} com type inválido ({ntype!r})."
            )
            continue

        if ntype == "text":
            if not isinstance(node.get("text"), str):
                errors.append(f"{rel_posix}: node text {node_id!r} exige campo 'text' string.")
        elif ntype == "file":
            file_ref = node.get("file")
            if not isinstance(file_ref, str) or not file_ref.strip():
                errors.append(f"{rel_posix}: node file {node_id!r} exige campo 'file' não vazio.")
            else:
                target_path = (vault_dir / file_ref).resolve()
                try:
                    target_path.relative_to(vault_resolved)
                    inside_vault = True
                except ValueError:
                    inside_vault = False
                if not inside_vault or not target_path.exists():
                    errors.append(
                        f"{rel_posix}: node file {node_id!r} aponta para arquivo inexistente ({file_ref})."
                    )
        elif ntype == "link":
            url_ref = node.get("url")
            if not isinstance(url_ref, str) or not url_ref.strip():
                errors.append(f"{rel_posix}: node link {node_id!r} exige campo 'url' não vazio.")

    for idx, edge in enumerate(edges):
        if not isinstance(edge, dict):
            errors.append(f"{rel_posix}: edge[{idx}] deve ser um objeto.")
            continue
        edge_id = edge.get("id")
        if not isinstance(edge_id, str) or not edge_id.strip():
            errors.append(f"{rel_posix}: edge[{idx}] sem 'id' válido.")
        else:
            if edge_id in seen_ids:
                errors.append(f"{rel_posix}: id duplicado no Canvas: {edge_id!r}.")
            seen_ids.add(edge_id)

        from_node = edge.get("fromNode")
        to_node = edge.get("toNode")
        if not isinstance(from_node, str) or from_node not in node_ids:
            errors.append(
                f"{rel_posix}: edge {edge_id!r} referencia 'fromNode' inexistente ({from_node!r})."
            )
        if not isinstance(to_node, str) or to_node not in node_ids:
            errors.append(
                f"{rel_posix}: edge {edge_id!r} referencia 'toNode' inexistente ({to_node!r})."
            )


def _validate_base_file(rel_posix: str, content: str, errors: list[str]) -> None:
    if "\t" in content:
        errors.append(f"{rel_posix}: arquivo .base contém caractere TAB literal proibido.")
    if not re.search(r"^views\s*:", content, re.MULTILINE):
        errors.append(f"{rel_posix}: arquivo .base deve conter chave de topo 'views:'.")


def validate_vault(vault_dir: Path, agents_dir: Path | None = None) -> list[str]:
    """Audita estrutura, frontmatter, wikilinks, Canvas, Bases e guardrails do vault Obsidian."""
    errors: list[str] = []
    if not vault_dir.exists() or not vault_dir.is_dir():
        return [f"Diretório do vault inexistente: {vault_dir}"]

    for subdir in REQUIRED_VAULT_DIRS:
        sub_path = vault_dir / subdir
        if not sub_path.exists() or not sub_path.is_dir():
            errors.append(f"Subpasta obrigatória ausente no vault: {subdir}")

    file_index: set[str] = set()
    vault_files: list[Path] = []
    for path in sorted(vault_dir.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(vault_dir)
        if _is_ignored_vault_rel(rel):
            continue
        vault_files.append(path)
        file_index.add(path.name)
        rel_posix = rel.as_posix()
        file_index.add(rel_posix)
        if path.suffix.lower() == ".md":
            file_index.add(path.stem)
            file_index.add(rel.with_suffix("").as_posix())

    for path in vault_files:
        rel = path.relative_to(vault_dir)
        rel_posix = rel.as_posix()
        suffix = path.suffix.lower()
        if suffix not in {".md", ".canvas", ".base"}:
            continue

        try:
            content = path.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError) as exc:
            errors.append(f"{rel_posix}: falha de leitura UTF-8 ({exc}).")
            continue

        _scan_forbidden_tokens(content, rel_posix, errors)

        if suffix == ".md":
            if rel.parts and rel.parts[0] == "99-Templates":
                continue
            _validate_markdown_note(path, rel_posix, content, file_index, errors)
        elif suffix == ".canvas":
            _validate_canvas_file(vault_dir, rel_posix, content, errors)
        elif suffix == ".base":
            _validate_base_file(rel_posix, content, errors)

    if agents_dir is not None and agents_dir.exists() and agents_dir.is_dir():
        for path in sorted(agents_dir.rglob("*.md")):
            if not path.is_file():
                continue
            rel = path.relative_to(agents_dir)
            if path.name == "SKILL.md" and path.parent.name == "pits-scientific-guardrails":
                continue
            try:
                content = path.read_text(encoding="utf-8")
            except (UnicodeDecodeError, OSError) as exc:
                errors.append(f".agents/{rel.as_posix()}: falha de leitura UTF-8 ({exc}).")
                continue
            _scan_forbidden_tokens(content, f".agents/{rel.as_posix()}", errors)

    return errors


def _read_param_csv(csv_path: Path, source_label: str) -> tuple[dict[str, int], list[dict[str, str]]]:
    counts: dict[str, int] = {"CONFIRMADO": 0, "SEM_FONTE": 0, "OUTRO": 0}
    gaps: list[dict[str, str]] = []
    if not csv_path.exists():
        return counts, gaps

    with csv_path.open("r", encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        for row in reader:
            status = (row.get("status") or "").strip()
            if status == "CONFIRMADO":
                counts["CONFIRMADO"] += 1
            elif status == "SEM_FONTE":
                counts["SEM_FONTE"] += 1
                gaps.append(
                    {
                        "arquivo": source_label,
                        "parametro": (row.get("parametro") or "").strip() or "Dados indisponíveis",
                        "tecnologia": (row.get("tecnologia") or "").strip() or "Dados indisponíveis",
                        "materia_prima": (row.get("materia_prima") or "").strip() or "Dados indisponíveis",
                        "condicoes": (row.get("condicoes") or "").strip() or "Dados indisponíveis",
                        "referencia": (row.get("referencia") or "").strip() or "Dados indisponíveis",
                    }
                )
            else:
                counts["OUTRO"] += 1
    return counts, gaps


def _fmt_value(value: object) -> str:
    if value is None or value == "":
        return "Dados indisponíveis"
    return str(value)


def _md_cell(value: object) -> str:
    return _fmt_value(value).replace("\r", " ").replace("\n", " ").replace("|", "\\|")


def sync_inventory(repo_root: Path, vault_dir: Path) -> Path:
    """Sincroniza manifesto, bases municipais, parâmetros e inventário do vault no Obsidian."""
    manifest_path = repo_root / "data" / "MANIFEST.json"
    bio_csv_path = repo_root / "data" / "literature" / "bioenergia_parametros.csv"
    h2_csv_path = repo_root / "data" / "literature" / "h2_parametros.csv"
    mun_json_path = repo_root / "data" / "processed" / "municipios_processed.json"

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    municipios = json.loads(mun_json_path.read_text(encoding="utf-8"))

    bio_counts, bio_gaps = _read_param_csv(bio_csv_path, "bioenergia_parametros.csv")
    h2_counts, h2_gaps = _read_param_csv(h2_csv_path, "h2_parametros.csv")
    all_gaps = bio_gaps + h2_gaps

    out_dir = vault_dir / "05-Memoria-da-Equipe"
    out_path = out_dir / "Inventario-Sincronizado-PITS.md"

    folder_counts: dict[str, int] = {folder: 0 for folder in REQUIRED_VAULT_DIRS}
    evo_stage_counts: dict[str, int] = {stage: 0 for stage in sorted(VALID_ESTAGIO)}
    evo_stage_counts["desconhecido"] = 0

    for md_path in sorted(vault_dir.rglob("*.md")):
        rel = md_path.relative_to(vault_dir)
        if _is_ignored_vault_rel(rel):
            continue
        top_folder = rel.parts[0] if len(rel.parts) > 1 else "(raiz)"
        folder_counts[top_folder] = folder_counts.get(top_folder, 0) + 1

        if md_path.stem.startswith("EVO-"):
            try:
                fm = parse_frontmatter(md_path.read_text(encoding="utf-8"))
            except (UnicodeDecodeError, OSError):
                fm = None
            estagio = fm.get("estagio") if isinstance(fm, dict) else None
            if isinstance(estagio, str) and estagio in VALID_ESTAGIO:
                evo_stage_counts[estagio] += 1
            else:
                evo_stage_counts["desconhecido"] += 1

    if not out_path.exists():
        folder_counts["05-Memoria-da-Equipe"] = folder_counts.get("05-Memoria-da-Equipe", 0) + 1

    today_iso = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    hashes = manifest.get("arquivos_brutos_hashes") or {}

    lines: list[str] = [
        "---",
        'title: "Inventário Sincronizado PITS"',
        "tipo_nota: memoria",
        "dominio: governanca",
        f"ultima_atualizacao: {today_iso}",
        "agente_responsavel: super-cerebro-orchestrator",
        "tags: [cerebro, inventario, proveniencia]",
        "---",
        "",
        f"# Inventário Sincronizado — {PLATFORM_NAME}",
        "",
        "Navegação: [[00-Home-Super-Cerebro]] | [[Curriculo-Continuo-e-Lacunas]]",
        "",
        "## 1. Proveniência Criptográfica (`data/MANIFEST.json`)",
        "",
        f"- **Gerado em:** `{_fmt_value(manifest.get('gerado_em'))}`",
        f"- **Total de registros de proveniência:** `{_fmt_value(manifest.get('total_registros_proveniencia'))}`",
        f"- **Arquivos brutos rastreados (SHA-256):** `{len(hashes)}`",
        "",
        "| Arquivo Bruto | Prefixo SHA-256 | Hash SHA-256 Completo |",
        "| :--- | :--- | :--- |",
    ]

    for fname, sha in sorted(hashes.items()):
        sha_str = _fmt_value(sha)
        prefix = sha_str[:12] if sha_str != "Dados indisponíveis" else sha_str
        lines.append(f"| `{fname}` | `{prefix}` | `{sha_str}` |")

    lines.extend(
        [
            "",
            "## 2. Municípios-Piloto da Caatinga Cearense (`municipios_processed.json`)",
            "",
            "| Código IBGE | Município | População (2022) | IVS (2022) | Bovinos (PPM 2025) | Suínos (PPM 2025) | Caprinos (PPM 2025) | Ovinos (PPM 2025) |",
            "| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: |",
        ]
    )

    for ibge_code, mun in sorted(municipios.items(), key=lambda item: str(item[1].get("nome") or item[0])):
        demo = mun.get("demografia_censo2022") or {}
        ivs_block = mun.get("ivs_proprio_censo2022") or {}
        ppm = mun.get("pecuaria_ppm") or {}
        lines.append(
            f"| `{_md_cell(mun.get('codigoIBGE') or ibge_code)}` "
            f"| {_md_cell(mun.get('nome'))} "
            f"| {_md_cell(demo.get('populacao_hab'))} "
            f"| {_md_cell(ivs_block.get('ivs'))} "
            f"| {_md_cell(ppm.get('bovino'))} "
            f"| {_md_cell(ppm.get('suino'))} "
            f"| {_md_cell(ppm.get('caprino'))} "
            f"| {_md_cell(ppm.get('ovino'))} |"
        )

    total_confirmado = bio_counts["CONFIRMADO"] + h2_counts["CONFIRMADO"]
    total_sem_fonte = bio_counts["SEM_FONTE"] + h2_counts["SEM_FONTE"]

    lines.extend(
        [
            "",
            "## 3. Catálogo de Parâmetros da Literatura",
            "",
            "| Base CSV | CONFIRMADO | SEM_FONTE | Outros |",
            "| :--- | ---: | ---: | ---: |",
            f"| `data/literature/bioenergia_parametros.csv` | {bio_counts['CONFIRMADO']} | {bio_counts['SEM_FONTE']} | {bio_counts['OUTRO']} |",
            f"| `data/literature/h2_parametros.csv` | {h2_counts['CONFIRMADO']} | {h2_counts['SEM_FONTE']} | {h2_counts['OUTRO']} |",
            f"| **Total** | **{total_confirmado}** | **{total_sem_fonte}** | **{bio_counts['OUTRO'] + h2_counts['OUTRO']}** |",
            "",
            "### Lacunas Científicas Abertas (`SEM_FONTE`)",
            "",
        ]
    )

    if all_gaps:
        lines.append(
            "| Origem | Parâmetro | Tecnologia | Matéria-Prima | Observação / Condições |"
        )
        lines.append("| :--- | :--- | :--- | :--- | :--- |")
        for gap in all_gaps:
            lines.append(
                f"| `{_md_cell(gap['arquivo'])}` | `{_md_cell(gap['parametro'])}` | {_md_cell(gap['tecnologia'])} | {_md_cell(gap['materia_prima'])} | {_md_cell(gap['condicoes'])} |"
            )
    else:
        lines.append("Nenhuma lacuna `SEM_FONTE` registrada nos CSVs de literatura.")

    lines.extend(
        [
            "",
            "## 4. Inventário Atual do Vault Obsidian (`cerebro/`)",
            "",
            "| Pasta do Vault | Notas Markdown (`.md`) |",
            "| :--- | ---: |",
        ]
    )
    for folder, count in folder_counts.items():
        lines.append(f"| `{folder}` | {count} |")

    lines.extend(
        [
            "",
            "### Notas de Evolução (`EVO-*`) por Estágio",
            "",
            "| Estágio | Quantidade |",
            "| :--- | ---: |",
        ]
    )
    for stage, count in evo_stage_counts.items():
        if stage == "desconhecido" and count == 0:
            continue
        lines.append(f"| `{stage}` | {count} |")

    lines.append("")

    out_dir.mkdir(parents=True, exist_ok=True)
    out_path.write_text("\n".join(lines), encoding="utf-8")
    return out_path


def main(argv: list[str] | None = None) -> int:
    default_repo_root = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(
        description=f"Motor de Sincronização e Auditoria do Super Cérebro — {PLATFORM_NAME}"
    )
    parser.add_argument(
        "--sync",
        action="store_true",
        help="Sincroniza MANIFEST.json, municípios e CSVs de parâmetros para o vault Obsidian.",
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="Executa auditoria de integridade no vault Obsidian e em .agents/.",
    )
    parser.add_argument(
        "--vault",
        type=Path,
        default=None,
        help="Caminho do vault Obsidian (padrão: <repo_root>/cerebro).",
    )
    parser.add_argument(
        "--repo-root",
        type=Path,
        default=default_repo_root,
        help="Raiz do repositório PITS (padrão: pai de scripts/).",
    )

    args = parser.parse_args(argv)
    repo_root = args.repo_root.resolve()
    vault_dir = (args.vault if args.vault is not None else repo_root / "cerebro").resolve()

    if not args.sync and not args.check:
        parser.print_help()
        return 1

    if args.sync:
        out_path = sync_inventory(repo_root, vault_dir)
        print(f"[SYNC] Inventário atualizado em: {out_path}")

    if args.check:
        errors = validate_vault(vault_dir, repo_root / ".agents")
        if errors:
            print(f"[CHECK] FALHA: {len(errors)} erro(s) encontrado(s) no vault:")
            for err in errors:
                print(f"  - {err}")
            return 1
        print(f"[CHECK] OK: vault {vault_dir} validado com 0 erros.")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
