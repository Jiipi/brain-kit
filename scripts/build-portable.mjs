import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const portableRoot = path.join(repoRoot, "dist", "portable", ".brain");
const libRoot = path.join(portableRoot, "lib");

await rm(portableRoot, { recursive: true, force: true });
await mkdir(path.join(portableRoot, "bin"), { recursive: true });
await mkdir(libRoot, { recursive: true });

await cp(path.join(repoRoot, "dist", "src"), libRoot, {
  recursive: true,
  filter: (source) => {
    const extension = path.extname(source);
    return extension === "" || extension === ".js";
  },
});
await cp(path.join(repoRoot, "library"), path.join(portableRoot, "library"), { recursive: true });
await cp(path.join(repoRoot, "schemas"), path.join(portableRoot, "schemas"), { recursive: true });
await cp(path.join(repoRoot, "brain.config.example.json"), path.join(portableRoot, "brain.config.example.json"));
await cp(path.join(repoRoot, "LICENSE"), path.join(portableRoot, "LICENSE"));
await cp(path.join(repoRoot, "README.md"), path.join(portableRoot, "README.md"));
await cp(path.join(repoRoot, "docs", "AGENT_PLAYBOOK.md"), path.join(portableRoot, "AGENT_PLAYBOOK.md"));
await cp(path.join(repoRoot, "THIRD_PARTY_NOTICES.md"), path.join(portableRoot, "THIRD_PARTY_NOTICES.md"));

const wrapper = `#!/usr/bin/env node
import path from "node:path";
import { fileURLToPath } from "node:url";
import { main } from "../lib/cli.js";

const brainDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
process.exitCode = await main(process.argv.slice(2), { brainDir });
`;
await writeFile(path.join(portableRoot, "bin", "brain.mjs"), wrapper, "utf8");
await writeFile(path.join(portableRoot, ".gitignore"), "state/\ncache/\nbackups/\n*.tmp\n", "utf8");
const packageJson = JSON.parse(await readFile(path.join(repoRoot, "package.json"), "utf8"));
await writeFile(path.join(portableRoot, "VERSION"), `${packageJson.version}\n`, "utf8");
await writeFile(path.join(portableRoot, "package.json"), `${JSON.stringify({ type: "module", version: packageJson.version }, null, 2)}\n`, "utf8");

process.stdout.write(`Portable payload built at ${portableRoot}\n`);
