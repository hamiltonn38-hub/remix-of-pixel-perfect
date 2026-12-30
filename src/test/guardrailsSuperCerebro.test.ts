import { describe, it, expect } from "vitest";
import { spawnSync, type SpawnSyncReturns } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(__dirname, "../..");
const CEREBRO_DIR = path.join(ROOT, "cerebro");
const PAINEL_CENTRAL_DIR = path.join(CEREBRO_DIR, "00-Painel-Central");
const AGENTS_DIR = path.join(ROOT, ".agents");

const PRESERVED_GUARDRAIL_SKILL = ".agents/skills/pits-scientific-guardrails/SKILL.md";
const PRESERVED_EXECUTOR_H2 = "docs/prompts/EXECUTOR_H2.md";

const REQUIRED_CEREBRO_DIRS = [
  "00-Painel-Central",
  "01-Literatura",
  "02-Dominios-Cientificos",
  "03-Engenharia-Simulacao",
  "04-Laboratorio-Evolucao",
  "05-Memoria-da-Equipe",
  "06-Parametros-Candidatos",
  "99-Templates",
] as const;

const REQUIRED_PAINEL_FILES = [
  "00-Home-Super-Cerebro.md",
  "Mapa-Cognitivo-PITS.canvas",
  "Base-Literatura.base",
  "Funil-Evolucao-PITS.base",
  "Catalogo-Parametros.base",
] as const;

const REQUIRED_BASE_FILES = [
  "Base-Literatura.base",
  "Funil-Evolucao-PITS.base",
  "Catalogo-Parametros.base",
] as const;

const REQUIRED_ROLES = [
  // 6 papéis originais
  "tech-lead-orchestrator.md",
  "fullstack-scientific-engineer.md",
  "ui-ux-aesthetic-specialist.md",
  "github-forum-research-scout.md",
  "qa-verification-guardian.md",
  "prod-ops-security-steward.md",
  // 5 papéis científicos / Super Cérebro
  "super-cerebro-orchestrator.md",
  "curador-literatura-cientifica.md",
  "cientista-bioenergia-biogas.md",
  "cientista-hidrogenio-termoquimica.md",
  "cientista-territorial-caatinga.md",
] as const;

const REQUIRED_SKILLS = [
  "pits-scientific-guardrails",
  "pits-ui-aesthetic-craft",
  "pits-fullstack-engineering",
  "pits-github-forum-scouting",
  "pits-qa-release-gate",
  "pits-ops-security-data-steward",
  "pits-super-cerebro-obsidian",
  "pits-scientific-research-council",
] as const;

const REQUIRED_PROMPTS = [
  // 6 playbooks originais
  "triage-e-roteamento.md",
  "implementacao-fullstack-cientifica.md",
  "auditoria-estetica-ui.md",
  "pesquisa-github-foruns.md",
  "gate-qa-e-release.md",
  "operacao-producao-e-seguranca.md",
  // 4 playbooks do Super Cérebro e Ciclo Autônomo
  "ciclo-autonomo-plataforma.md",
  "ciclo-aprendizado-super-cerebro.md",
  "curadoria-literatura-e-modelagem.md",
  "homologacao-proposta-para-codigo.md",
] as const;

const HEX_16_LOWER_REGEX = /^[0-9a-f]{16}$/;

interface CanvasNode {
  id?: unknown;
  type?: unknown;
  file?: unknown;
}

interface CanvasEdge {
  id?: unknown;
  fromNode?: unknown;
  toNode?: unknown;
}

interface CanvasDocument {
  nodes?: unknown;
  edges?: unknown;
}

function toPosixRelative(filePath: string): string {
  return path.relative(ROOT, filePath).replace(/\\/g, "/");
}

function listAllFilesRecursive(dir: string): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listAllFilesRecursive(full));
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function runCerebroSyncCheck(): SpawnSyncReturns<string> {
  const uvResult = spawnSync("uv", ["run", "python", "scripts/cerebro_sync.py", "--check"], {
    cwd: ROOT,
    encoding: "utf-8",
  });

  const errCode = (uvResult.error as NodeJS.ErrnoException | undefined)?.code;
  if (errCode === "ENOENT") {
    return spawnSync("python3", ["scripts/cerebro_sync.py", "--check"], {
      cwd: ROOT,
      encoding: "utf-8",
    });
  }

  return uvResult;
}

describe("Guardrails do Super Cérebro Obsidian e Equipe Cognitiva PITS — guardrailsSuperCerebro.test.ts", () => {
  it("1. as 8 pastas obrigatórias de cerebro/ e os 5 arquivos de 00-Painel-Central/ existem e não estão vazios", () => {
    const missingDirs: string[] = [];
    for (const dirName of REQUIRED_CEREBRO_DIRS) {
      const fullPath = path.join(CEREBRO_DIR, dirName);
      if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isDirectory()) {
        missingDirs.push(`cerebro/${dirName}`);
      }
    }
    expect(missingDirs).toEqual([]);

    const missingOrEmptyFiles: string[] = [];
    for (const fileName of REQUIRED_PAINEL_FILES) {
      const fullPath = path.join(PAINEL_CENTRAL_DIR, fileName);
      if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
        missingOrEmptyFiles.push(`cerebro/00-Painel-Central/${fileName} (ausente)`);
        continue;
      }
      const content = fs.readFileSync(fullPath, "utf-8");
      if (content.trim().length === 0) {
        missingOrEmptyFiles.push(`cerebro/00-Painel-Central/${fileName} (vazio)`);
      }
    }
    expect(missingOrEmptyFiles).toEqual([]);
  });

  it("2. Mapa-Cognitivo-PITS.canvas é JSON Canvas 1.0 válido com IDs hex16 únicos, arestas íntegras e arquivos existentes", () => {
    const canvasPath = path.join(PAINEL_CENTRAL_DIR, "Mapa-Cognitivo-PITS.canvas");
    const raw = fs.readFileSync(canvasPath, "utf-8");
    const parsed = JSON.parse(raw) as CanvasDocument;

    expect(Array.isArray(parsed.nodes)).toBe(true);
    expect(Array.isArray(parsed.edges)).toBe(true);

    const nodes = parsed.nodes as CanvasNode[];
    const edges = parsed.edges as CanvasEdge[];
    expect(nodes.length).toBeGreaterThan(0);

    const allIds = new Set<string>();
    const nodeIds = new Set<string>();
    const idViolations: string[] = [];
    const fileViolations: string[] = [];

    const resolvedCerebroRoot = path.resolve(CEREBRO_DIR);

    for (const node of nodes) {
      const id = typeof node.id === "string" ? node.id : "";
      if (!HEX_16_LOWER_REGEX.test(id)) {
        idViolations.push(`nó com id inválido: ${String(node.id)}`);
      } else if (allIds.has(id)) {
        idViolations.push(`id duplicado em nodes: ${id}`);
      } else {
        allIds.add(id);
        nodeIds.add(id);
      }

      if (node.type === "file") {
        if (typeof node.file !== "string" || node.file.trim().length === 0) {
          fileViolations.push(`nó file ${id} sem propriedade 'file' válida`);
          continue;
        }
        const targetPath = path.resolve(resolvedCerebroRoot, node.file);
        const relToCerebro = path.relative(resolvedCerebroRoot, targetPath);
        if (relToCerebro.startsWith("..") || path.isAbsolute(relToCerebro)) {
          fileViolations.push(`nó file ${id} escapa de cerebro/: ${node.file}`);
          continue;
        }
        if (!fs.existsSync(targetPath) || !fs.statSync(targetPath).isFile()) {
          fileViolations.push(`nó file ${id} aponta para arquivo inexistente: ${node.file}`);
        }
      }
    }

    const edgeViolations: string[] = [];
    for (const edge of edges) {
      const id = typeof edge.id === "string" ? edge.id : "";
      if (!HEX_16_LOWER_REGEX.test(id)) {
        idViolations.push(`aresta com id inválido: ${String(edge.id)}`);
      } else if (allIds.has(id)) {
        idViolations.push(`id duplicado em edges: ${id}`);
      } else {
        allIds.add(id);
      }

      const fromNode = typeof edge.fromNode === "string" ? edge.fromNode : "";
      const toNode = typeof edge.toNode === "string" ? edge.toNode : "";
      if (!nodeIds.has(fromNode)) {
        edgeViolations.push(`aresta ${id}: fromNode inexistente (${fromNode})`);
      }
      if (!nodeIds.has(toNode)) {
        edgeViolations.push(`aresta ${id}: toNode inexistente (${toNode})`);
      }
    }

    expect(idViolations).toEqual([]);
    expect(edgeViolations).toEqual([]);
    expect(fileViolations).toEqual([]);
  });

  it("3. os 3 arquivos .base em cerebro/00-Painel-Central/ não contêm tabulações e definem views:", () => {
    const violations: string[] = [];

    for (const baseFile of REQUIRED_BASE_FILES) {
      const fullPath = path.join(PAINEL_CENTRAL_DIR, baseFile);
      const content = fs.readFileSync(fullPath, "utf-8");

      if (content.includes("\t")) {
        violations.push(`${baseFile}: contém caractere de tabulação (\\t)`);
      }
      if (!/^\s*views:\s*$/m.test(content)) {
        violations.push(`${baseFile}: bloco 'views:' ausente`);
      }
    }

    expect(violations).toEqual([]);
  });

  it("4. .agents/ contém os 11 papéis, 8 skills com SKILL.md e 10 playbooks, preservando arquivos protegidos", () => {
    const rolesDir = path.join(AGENTS_DIR, "roles");
    const roleFiles = fs
      .readdirSync(rolesDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
      .map((entry) => entry.name);

    expect(roleFiles).toHaveLength(11);
    for (const role of REQUIRED_ROLES) {
      const fullPath = path.join(rolesDir, role);
      expect(fs.existsSync(fullPath), `papel ausente: .agents/roles/${role}`).toBe(true);
      expect(fs.readFileSync(fullPath, "utf-8").trim().length).toBeGreaterThan(0);
    }

    const skillsDir = path.join(AGENTS_DIR, "skills");
    const skillDirs = fs
      .readdirSync(skillsDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);

    expect(skillDirs).toHaveLength(8);
    for (const skill of REQUIRED_SKILLS) {
      const skillFile = path.join(skillsDir, skill, "SKILL.md");
      expect(fs.existsSync(skillFile), `skill ausente: .agents/skills/${skill}/SKILL.md`).toBe(true);
      expect(fs.readFileSync(skillFile, "utf-8").trim().length).toBeGreaterThan(0);
    }

    const promptsDir = path.join(AGENTS_DIR, "prompts");
    const promptFiles = fs
      .readdirSync(promptsDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
      .map((entry) => entry.name);

    expect(promptFiles).toHaveLength(10);
    for (const prompt of REQUIRED_PROMPTS) {
      const fullPath = path.join(promptsDir, prompt);
      expect(fs.existsSync(fullPath), `playbook ausente: .agents/prompts/${prompt}`).toBe(true);
      expect(fs.readFileSync(fullPath, "utf-8").trim().length).toBeGreaterThan(0);
    }

    const guardrailPath = path.join(ROOT, PRESERVED_GUARDRAIL_SKILL);
    expect(fs.existsSync(guardrailPath)).toBe(true);
    const guardrailContent = fs.readFileSync(guardrailPath, "utf-8");
    expect(guardrailContent).toContain("name: pits-scientific-guardrails");

    const executorH2Path = path.join(ROOT, PRESERVED_EXECUTOR_H2);
    expect(fs.existsSync(executorH2Path)).toBe(true);
    const executorH2Content = fs.readFileSync(executorH2Path, "utf-8");
    expect(executorH2Content).toContain("PROMPT DE EXECUÇÃO — MÓDULO H2 (PITS)");
  });

  it("5. cerebro/ não contém código .ts/.tsx/.js e cerebro/ + .agents/ (exceto guardrail legado) respeitam o bloqueio institucional", () => {
    const cerebroFiles = listAllFilesRecursive(CEREBRO_DIR);
    const forbiddenCodeFiles = cerebroFiles
      .filter((filePath) => /\.(tsx?|js)$/i.test(filePath))
      .map(toPosixRelative);
    expect(forbiddenCodeFiles).toEqual([]);

    const blockedPatterns = [
      new RegExp(`\\b${"FUN" + "DECI"}\\b`, "i"),
      new RegExp(`2025\\.00${"16"}`),
    ];

    const filesToScan = [...cerebroFiles, ...listAllFilesRecursive(AGENTS_DIR)].filter(
      (filePath) => toPosixRelative(filePath) !== PRESERVED_GUARDRAIL_SKILL,
    );

    const violations: string[] = [];
    for (const filePath of filesToScan) {
      const rel = toPosixRelative(filePath);
      const content = fs.readFileSync(filePath, "utf-8");
      for (const regex of blockedPatterns) {
        if (regex.test(content)) {
          violations.push(`${rel} casa ${regex.source}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it("6. acervo científico mínimo: >= 8 LIT-*.md (todas com doi_url https://), >= 4 PARAM-*.md e >= 4 EVO-*.md", () => {
    const litDir = path.join(CEREBRO_DIR, "01-Literatura");
    const litFiles = fs
      .readdirSync(litDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && /^LIT-.*\.md$/.test(entry.name))
      .map((entry) => entry.name);

    expect(litFiles.length).toBeGreaterThanOrEqual(8);

    const missingDoiUrl: string[] = [];
    for (const fileName of litFiles) {
      const content = fs.readFileSync(path.join(litDir, fileName), "utf-8");
      if (!/^doi_url:\s*["']?https:\/\/\S+/m.test(content)) {
        missingDoiUrl.push(fileName);
      }
    }
    expect(missingDoiUrl).toEqual([]);

    const paramDir = path.join(CEREBRO_DIR, "06-Parametros-Candidatos");
    const paramFiles = fs
      .readdirSync(paramDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && /^PARAM-.*\.md$/.test(entry.name))
      .map((entry) => entry.name);

    expect(paramFiles.length).toBeGreaterThanOrEqual(4);

    const evoDir = path.join(CEREBRO_DIR, "04-Laboratorio-Evolucao");
    const evoFiles = fs
      .readdirSync(evoDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && /^EVO-.*\.md$/.test(entry.name))
      .map((entry) => entry.name);

    expect(evoFiles.length).toBeGreaterThanOrEqual(4);
  });

  it("7. scripts/cerebro_sync.py --check executa com código de saída 0 e emite [CHECK] OK", () => {
    const result = runCerebroSyncCheck();

    expect(result.error).toBeUndefined();
    expect(
      result.status,
      `stderr:\n${result.stderr ?? ""}\nstdout:\n${result.stdout ?? ""}`,
    ).toBe(0);
    expect(result.stdout).toContain("[CHECK] OK");
  });
});
