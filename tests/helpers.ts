import { cp, mkdtemp, mkdir, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const REPO_ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url))).replace(`${path.sep}dist`, "");

export async function temporaryProject(prefix = "brain-kit-test-"): Promise<string> {
  return mkdtemp(path.join(os.tmpdir(), prefix));
}

export async function installPortable(projectRoot: string): Promise<string> {
  const source = path.join(REPO_ROOT, "dist", "portable", ".brain");
  const target = path.join(projectRoot, ".brain");
  await cp(source, target, { recursive: true });
  return target;
}

export async function createSample(projectRoot: string, kind: "node" | "python" | "go" | "monorepo"): Promise<void> {
  if (kind === "node" || kind === "monorepo") {
    await writeFile(path.join(projectRoot, "package.json"), JSON.stringify({
      name: `sample-${kind}`,
      private: true,
      scripts: { test: "node --test", build: "node -e \"process.exit(0)\"" },
    }, null, 2));
    await writeFile(path.join(projectRoot, "index.js"), "export const answer = 42;\n");
  }
  if (kind === "python" || kind === "monorepo") {
    await writeFile(path.join(projectRoot, "pyproject.toml"), "[project]\nname='sample'\nversion='0.1.0'\n");
    await writeFile(path.join(projectRoot, "main.py"), "def answer():\n    return 42\n");
  }
  if (kind === "go" || kind === "monorepo") {
    await writeFile(path.join(projectRoot, "go.mod"), "module example.test/sample\n\ngo 1.22\n");
    await writeFile(path.join(projectRoot, "main.go"), "package main\nfunc main() {}\n");
  }
  if (kind === "monorepo") {
    await mkdir(path.join(projectRoot, "packages", "app"), { recursive: true });
    await writeFile(path.join(projectRoot, "packages", "app", "AGENTS.md"), "# Nested rules\n");
  }
}
