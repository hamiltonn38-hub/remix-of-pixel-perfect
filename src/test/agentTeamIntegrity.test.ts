import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(__dirname, "../..");
const AGENTS_DIR = path.join(ROOT, ".agents");
const PRESERVED_GUARDRAIL_SKILL = ".agents/skills/pits-scientific-guardrails/SKILL.md";

const REQUIRED_ROLES = [
  "tech-lead-orchestrator.md",
  "fullstack-scientific-engineer.md",
  "ui-ux-aesthetic-specialist.md",
  "github-forum-research-scout.md",
  "qa-verification-guardian.md",
  "prod-ops-security-steward.md",
] as const;

const REQUIRED_SKILLS = [
  "pits-scientific-guardrails",
  "pits-ui-aesthetic-craft",
  "pits-fullstack-engineering",
  "pits-github-forum-scouting",
  "pits-qa-release-gate",
  "pits-ops-security-data-steward",
] as const;

const REQUIRED_PROMPTS = [
  "triage-e-roteamento.md",
  "implementacao-fullstack-cientifica.md",
  "auditoria-estetica-ui.md",
  "pesquisa-github-foruns.md",
  "gate-qa-e-release.md",
  "operacao-producao-e-seguranca.md",
] as const;

const REQUIRED_ROLE_SECTIONS = [
  "## Objetivo",
  "## Responsabilidades",
  "## Limites de Atuação",
  "## Artefatos de Entrada e Saída",
  "## Protocolo de Acionamento e Handoff",
  "## Critérios Objetivos de Verificação",
] as const;

const REQUIRED_REFERENCE_URLS = [
  "https://agents.md/",
  "https://github.com/agentsmd/agents.md",
  "https://agentskills.io/home",
  "https://agentskills.io/specification.md",
  "https://github.com/anthropics/skills",
  "https://github.com/obra/superpowers",
  "https://github.com/addyosmani/agent-skills",
  "https://github.com/vercel-labs/agent-skills",
  "https://github.com/jakubkrehel/skills",
  "https://github.com/Lombiq/Tailwind-Agent-Skills",
  "https://news.ycombinator.com/item?id=45721705",
  "https://news.ycombinator.com/item?id=47270020",
  "https://news.ycombinator.com/item?id=47185338",
  "https://github.com/open-multi-agent/open-multi-agent/blob/main/docs/external-agents.md",
  "https://github.com/github/awesome-copilot",
] as const;

const KNOWN_ROOT_PREFIXES = [
  "src/",
  "server/",
  "api/",
  "scripts/",
  "data/",
  "docs/",
  "public/",
  ".agents/",
] as const;

const KNOWN_ROOT_FILES = new Set<string>([
  "AGENTS.md",
  "package.json",
  "vitest.config.ts",
  "tsconfig.json",
  "tsconfig.app.json",
  "tsconfig.node.json",
  "eslint.config.js",
  "tailwind.config.ts",
  "vite.config.ts",
  "vercel.json",
  "components.json",
  "index.html",
  "README.md",
  "AUDITORIA.md",
  ".env.example",
]);

function normalizeNewlines(content: string): string {
  return content.replace(/\r?\n/g, "\n");
}

function toPosixRelative(filePath: string): string {
  return path.relative(ROOT, filePath).replace(/\\/g, "/");
}

function listMarkdownRecursive(dir: string): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listMarkdownRecursive(full));
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      out.push(full);
    }
  }
  return out;
}

function collectAgentMarkdownFiles(): string[] {
  const files: string[] = [];
  const rootAgents = path.join(ROOT, "AGENTS.md");
  if (fs.existsSync(rootAgents)) {
    files.push(rootAgents);
  }
  files.push(...listMarkdownRecursive(AGENTS_DIR));
  return files;
}

interface ParsedSkillFrontmatter {
  fields: Record<string, string>;
  body: string;
}

function stripYamlQuotes(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2)
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function foldYamlBlock(lines: string[], chomp: string): string {
  const minIndent = lines
    .filter((line) => line.trim().length > 0)
    .reduce((min, line) => {
      const match = line.match(/^(\s*)/);
      const indentLen = match ? match[1].length : 0;
      return Math.min(min, indentLen);
    }, Infinity);

  const dedented = lines.map((line) =>
    line.trim().length === 0 ? "" : line.slice(Number.isFinite(minIndent) ? minIndent : 0),
  );

  const paragraphs: string[] = [];
  let current: string[] = [];
  for (const line of dedented) {
    if (line === "") {
      if (current.length > 0) {
        paragraphs.push(current.join(" "));
        current = [];
      }
      paragraphs.push("");
    } else {
      current.push(line.trim());
    }
  }
  if (current.length > 0) {
    paragraphs.push(current.join(" "));
  }

  let result = paragraphs.join("\n").replace(/\n{3,}/g, "\n\n");
  if (chomp === "-") {
    result = result.replace(/\n+$/, "");
  } else if (chomp === "") {
    result = result.replace(/\n+$/, "") + "\n";
  }
  return result.trim();
}

function literalYamlBlock(lines: string[], chomp: string): string {
  const minIndent = lines
    .filter((line) => line.trim().length > 0)
    .reduce((min, line) => {
      const match = line.match(/^(\s*)/);
      const indentLen = match ? match[1].length : 0;
      return Math.min(min, indentLen);
    }, Infinity);

  const dedented = lines.map((line) =>
    line.trim().length === 0 ? "" : line.slice(Number.isFinite(minIndent) ? minIndent : 0),
  );

  let result = dedented.join("\n");
  if (chomp === "-") {
    result = result.replace(/\n+$/, "");
  } else if (chomp === "") {
    result = result.replace(/\n+$/, "") + "\n";
  }
  return result.trim();
}

function parseSkillFrontmatter(content: string): ParsedSkillFrontmatter {
  const normalized = normalizeNewlines(content);
  const lines = normalized.split("\n");
  if (lines[0]?.trim() !== "---") {
    throw new Error("SKILL.md must begin with YAML frontmatter delimiter '---'");
  }

  let closingIndex = -1;
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i].trim() === "---") {
      closingIndex = i;
      break;
    }
  }

  if (closingIndex === -1) {
    throw new Error("SKILL.md missing closing YAML frontmatter delimiter '---'");
  }

  const fmLines = lines.slice(1, closingIndex);
  const body = lines.slice(closingIndex + 1).join("\n");
  const fields: Record<string, string> = {};

  let i = 0;
  while (i < fmLines.length) {
    const line = fmLines[i];
    if (line.trim() === "" || line.trim().startsWith("#")) {
      i += 1;
      continue;
    }

    const keyMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!keyMatch) {
      i += 1;
      continue;
    }

    const [, key, rest] = keyMatch;
    const scalarHeader = rest.trim().match(/^([>|])([+-]?)$/);

    if (scalarHeader) {
      const [, style, chomp] = scalarHeader;
      const blockLines: string[] = [];
      let j = i + 1;
      while (j < fmLines.length) {
        const nextLine = fmLines[j];
        if (nextLine.trim() === "" || /^[ \t]+/.test(nextLine)) {
          blockLines.push(nextLine);
          j += 1;
        } else {
          break;
        }
      }
      fields[key] =
        style === ">" ? foldYamlBlock(blockLines, chomp) : literalYamlBlock(blockLines, chomp);
      i = j;
    } else {
      fields[key] = stripYamlQuotes(rest);
      i += 1;
    }
  }

  return { fields, body };
}

function escapeRegExp(literal: string): string {
  return literal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function extractInlineBacktickTokens(markdown: string): string[] {
  const withoutFences = normalizeNewlines(markdown).replace(/```[\s\S]*?```/g, "");
  const tokens: string[] = [];
  const regex = /`([^`\n]+)`/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(withoutFences)) !== null) {
    tokens.push(match[1].trim());
  }
  return tokens;
}

function isRepoPathCandidate(token: string): string | null {
  if (!token || /\s/.test(token)) return null;
  if (/[*<>{}]/.test(token) || token.includes("...") || token.includes("://")) {
    return null;
  }

  const withoutAnchor = token.split("#")[0].replace(/^\.\//, "");
  if (!withoutAnchor) return null;

  if (KNOWN_ROOT_FILES.has(withoutAnchor)) {
    return withoutAnchor;
  }

  if (KNOWN_ROOT_PREFIXES.some((prefix) => withoutAnchor.startsWith(prefix))) {
    return withoutAnchor;
  }

  return null;
}

describe("Integridade da Equipe de Agentes PITS — agentTeamIntegrity.test.ts", () => {
  it("1. todos os arquivos obrigatórios da equipe existem e possuem conteúdo não vazio", () => {
    const requiredFiles = [
      "AGENTS.md",
      ".agents/TEAM.md",
      ".agents/REFERENCES.md",
      ...REQUIRED_ROLES.map((role) => `.agents/roles/${role}`),
      ...REQUIRED_SKILLS.map((skill) => `.agents/skills/${skill}/SKILL.md`),
      ...REQUIRED_PROMPTS.map((prompt) => `.agents/prompts/${prompt}`),
    ];

    const missingOrEmpty: string[] = [];
    for (const relPath of requiredFiles) {
      const fullPath = path.join(ROOT, relPath);
      if (!fs.existsSync(fullPath)) {
        missingOrEmpty.push(`${relPath} (ausente)`);
        continue;
      }
      const content = fs.readFileSync(fullPath, "utf-8");
      if (content.trim().length <= 50) {
        missingOrEmpty.push(`${relPath} (conteúdo vazio ou trivial)`);
      }
    }

    expect(missingOrEmpty).toEqual([]);
  });

  it("2. todas as skills em .agents/skills/ seguem a especificação agentskills.io", () => {
    const skillsRoot = path.join(AGENTS_DIR, "skills");
    expect(fs.existsSync(skillsRoot)).toBe(true);

    const skillDirs = fs
      .readdirSync(skillsRoot, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);

    expect(skillDirs.length).toBeGreaterThanOrEqual(REQUIRED_SKILLS.length);

    for (const dirName of skillDirs) {
      const skillFile = path.join(skillsRoot, dirName, "SKILL.md");
      expect(fs.existsSync(skillFile), `${dirName}/SKILL.md deve existir`).toBe(true);

      const raw = fs.readFileSync(skillFile, "utf-8");
      const { fields, body } = parseSkillFrontmatter(raw);

      expect(fields.name, `${dirName}: frontmatter.name deve igualar o diretório`).toBe(dirName);
      expect(fields.name).toMatch(/^[a-z0-9-]+$/);
      expect(fields.name.length).toBeLessThanOrEqual(64);

      expect(fields.description, `${dirName}: description deve existir`).toBeTruthy();
      expect(fields.description.trim().length).toBeGreaterThan(0);
      expect(fields.description.length).toBeLessThanOrEqual(1024);

      expect(body.trim().length, `${dirName}: corpo após frontmatter deve ser não vazio`).toBeGreaterThan(0);
    }
  });

  it("3. todos os papéis em .agents/roles/*.md contêm as 6 seções H2 obrigatórias com conteúdo", () => {
    const rolesDir = path.join(AGENTS_DIR, "roles");
    expect(fs.existsSync(rolesDir)).toBe(true);

    const roleFiles = fs
      .readdirSync(rolesDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
      .map((entry) => path.join(rolesDir, entry.name));

    expect(roleFiles.length).toBeGreaterThanOrEqual(REQUIRED_ROLES.length);

    const violations: string[] = [];
    for (const filePath of roleFiles) {
      const rel = toPosixRelative(filePath);
      const content = normalizeNewlines(fs.readFileSync(filePath, "utf-8"));

      for (const heading of REQUIRED_ROLE_SECTIONS) {
        const headingRegex = new RegExp(`^${escapeRegExp(heading)}\\s*$`, "m");
        const match = headingRegex.exec(content);
        if (!match) {
          violations.push(`${rel}: seção ausente "${heading}"`);
          continue;
        }

        const afterHeading = content.slice(match.index + match[0].length);
        const nextHeadingMatch = /\n#{1,6}\s+/.exec(afterHeading);
        const sectionBody = nextHeadingMatch
          ? afterHeading.slice(0, nextHeadingMatch.index)
          : afterHeading;

        if (sectionBody.trim().length === 0) {
          violations.push(`${rel}: seção vazia "${heading}"`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it("4. nenhum arquivo em AGENTS.md ou .agents/**/*.md contém marcadores pendentes", () => {
    const files = collectAgentMarkdownFiles();
    expect(files.length).toBeGreaterThanOrEqual(20);

    const forbiddenPlaceholders = [
      new RegExp(`\\b${"TO" + "DO"}\\b`),
      new RegExp(`\\b${"TB" + "D"}\\b`),
      new RegExp(`\\[${"OP" + "EN"}\\]`),
    ];

    const violations: string[] = [];
    for (const filePath of files) {
      const rel = toPosixRelative(filePath);
      const content = fs.readFileSync(filePath, "utf-8");
      for (const regex of forbiddenPlaceholders) {
        if (regex.test(content)) {
          violations.push(`${rel} casa ${regex.source}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it("5. nenhum arquivo da equipe (exceto guardrail legado) contém identificadores institucionais bloqueados", () => {
    const files = collectAgentMarkdownFiles().filter(
      (filePath) => toPosixRelative(filePath) !== PRESERVED_GUARDRAIL_SKILL,
    );
    expect(files.length).toBeGreaterThanOrEqual(19);

    const blockedTokens = [
      new RegExp(`\\b${"FUN" + "DECI"}\\b`, "i"),
      new RegExp(`2025\\.00${"16"}`),
    ];

    const violations: string[] = [];
    for (const filePath of files) {
      const rel = toPosixRelative(filePath);
      const content = fs.readFileSync(filePath, "utf-8");
      for (const regex of blockedTokens) {
        if (regex.test(content)) {
          violations.push(`${rel} casa ${regex.source}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it("6. todas as referências internas a arquivos e scripts npm existem no repositório", () => {
    const files = collectAgentMarkdownFiles();
    expect(files.length).toBeGreaterThanOrEqual(20);

    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf-8")) as {
      scripts?: Record<string, string>;
    };
    const validScripts = new Set(Object.keys(pkg.scripts ?? {}));

    const missingPaths: string[] = [];
    const missingScripts: string[] = [];

    for (const filePath of files) {
      const rel = toPosixRelative(filePath);
      const content = fs.readFileSync(filePath, "utf-8");

      for (const token of extractInlineBacktickTokens(content)) {
        const candidate = isRepoPathCandidate(token);
        if (!candidate) continue;

        const targetPath = path.join(ROOT, candidate);
        if (!fs.existsSync(targetPath)) {
          missingPaths.push(`${rel}: caminho inexistente \`${candidate}\``);
        }
      }

      const npmRunRegex = /\bnpm(?:\.cmd)?\s+run\s+([A-Za-z0-9:_-]+)/g;
      let scriptMatch: RegExpExecArray | null;
      while ((scriptMatch = npmRunRegex.exec(content)) !== null) {
        const scriptName = scriptMatch[1];
        if (!validScripts.has(scriptName)) {
          missingScripts.push(`${rel}: script npm inexistente "${scriptName}"`);
        }
      }
    }

    expect(missingPaths).toEqual([]);
    expect(missingScripts).toEqual([]);
  });

  it("7. .agents/REFERENCES.md registra todas as referências verificadas com justificativa e integração", () => {
    const refsPath = path.join(AGENTS_DIR, "REFERENCES.md");
    expect(fs.existsSync(refsPath)).toBe(true);

    const content = normalizeNewlines(fs.readFileSync(refsPath, "utf-8"));
    expect(content.trim().length).toBeGreaterThan(200);

    const missingUrls = REQUIRED_REFERENCE_URLS.filter((url) => !content.includes(url));
    expect(missingUrls).toEqual([]);

    const agentPathRefs = content.match(/\.agents\/[A-Za-z0-9_./-]+/g) ?? [];
    expect(agentPathRefs.length).toBeGreaterThanOrEqual(6);

    const nonUrlLines = content
      .split("\n")
      .filter((line) => line.trim().length > 0 && !/^https?:\/\/\S+$/.test(line.trim()));
    expect(nonUrlLines.length).toBeGreaterThanOrEqual(REQUIRED_REFERENCE_URLS.length);
  });
});
