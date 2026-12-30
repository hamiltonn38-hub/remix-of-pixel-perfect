import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(__dirname, "../..");

function listFilesRecursive(dir: string, exts: string[]): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "test") continue; // exclui este próprio arquivo de guardrail
      out.push(...listFilesRecursive(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

describe("Guardrail Institucional — Zero Citações Não-Autorizadas", () => {
  const FORBIDDEN = [/\bFUNDECI\b/i, /2025\.0016/];

  it("nenhum arquivo de código-fonte (src/), metadados (index.html, README.md) ou dados processados cita projetos sem lastro", () => {
    const targets = [
      ...listFilesRecursive(path.join(ROOT, "src"), [".ts", ".tsx"]),
      path.join(ROOT, "index.html"),
      path.join(ROOT, "README.md"),
      path.join(ROOT, "data", "MANIFEST.json"),
      path.join(ROOT, "data", "processed", "municipios_processed.json"),
      path.join(ROOT, "data", "literature", "h2_parametros.csv"),
      path.join(ROOT, "create_presentation.py"),
      path.join(ROOT, "scripts", "process_all.py"),
      path.join(ROOT, "scripts", "audit", "generate_scientific_figures.py"),
      path.join(ROOT, "scripts", "audit", "generate_audit_workbook.py"),
    ];

    const violations: string[] = [];
    for (const file of targets) {
      if (!fs.existsSync(file)) continue;
      const content = fs.readFileSync(file, "utf-8");
      for (const regex of FORBIDDEN) {
        if (regex.test(content)) {
          violations.push(`${path.relative(ROOT, file)} casa ${regex.source}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
