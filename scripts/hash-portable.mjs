import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const root = path.join(repoRoot, "dist", "portable", ".brain");
const files = [];

async function walk(current) {
  const entries = await readdir(current, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const absolute = path.join(current, entry.name);
    if (entry.isDirectory()) await walk(absolute);
    else if (entry.isFile()) files.push(absolute);
  }
}

await walk(root);
const digest = createHash("sha256");
for (const file of files) {
  const relative = path.relative(root, file).replace(/\\/g, "/");
  const bytes = await readFile(file);
  digest.update(`${relative}\0${bytes.length}\0`);
  digest.update(bytes);
  digest.update("\n");
}
process.stdout.write(`${digest.digest("hex")}  ${files.length} files\n`);
