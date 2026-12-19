import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { classifyAuditEntry, isLicensePath, validateSourceCoverage } from "./audit-core.mjs";

const repoRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const sourceRoot = path.dirname(repoRoot);
const sources = JSON.parse(await readFile(path.join(repoRoot, "research", "sources.json"), "utf8"));
const inventoryRoot = path.join(repoRoot, "research", "inventory");
const reportRoot = path.join(repoRoot, "docs", "research");
const checkMode = process.argv.includes("--check");
const drift = [];

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

async function walk(root) {
  const output = [];
  async function visit(current) {
    const entries = await readdir(current, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const absolute = path.join(current, entry.name);
      if (entry.isSymbolicLink()) {
        output.push({ absolute, kind: "symlink" });
      } else if (entry.isDirectory()) {
        await visit(absolute);
      } else if (entry.isFile()) output.push({ absolute, kind: "file" });
    }
  }
  await visit(root);
  return output;
}

async function inferVersion(root) {
  const packageFile = path.join(root, "package.json");
  try {
    const pkg = JSON.parse(await readFile(packageFile, "utf8"));
    if (typeof pkg.version === "string") return { value: pkg.version, source: "package.json" };
  } catch {}
  for (const manifest of ["pyproject.toml", "Cargo.toml"]) {
    try {
      const text = await readFile(path.join(root, manifest), "utf8");
      const version = text.match(/^version\s*=\s*["']([^"']+)["']/m)?.[1];
      if (version) return { value: version, source: manifest };
    } catch {}
  }
  return { value: "snapshot (no release version detected)", source: "content inspection" };
}

function markdownList(items) {
  return items.map((item) => `- ${item}`).join("\n");
}

async function emitFile(target, content) {
  if (!checkMode) {
    await writeFile(target, content, "utf8");
    return;
  }
  try {
    if (await readFile(target, "utf8") !== content) drift.push(path.relative(repoRoot, target).replace(/\\/g, "/"));
  } catch {
    drift.push(path.relative(repoRoot, target).replace(/\\/g, "/"));
  }
}

const NON_SOURCE_DIRS = ["personal-context"];
const implementationRepo = path.basename(repoRoot);
const directoryNames = (await readdir(sourceRoot, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);
const ignoredSet = new Set(NON_SOURCE_DIRS);
const externalDirsOnDisk = directoryNames.filter((name) => name !== implementationRepo && !ignoredSet.has(name));

async function verifyArchivedArtifacts() {
  const seen = new Set();
  const duplicates = [];
  for (const source of sources) {
    if (seen.has(source.repo)) duplicates.push(source.repo);
    seen.add(source.repo);
  }
  if (duplicates.length > 0) {
    throw new Error(`Duplicate source entries in sources.json: ${[...new Set(duplicates)].join(", ")}`);
  }
  const manifest = JSON.parse(await readFile(path.join(repoRoot, "research", "audit-manifest.json"), "utf8"));
  const indexMarkdown = await readFile(path.join(repoRoot, "docs", "source-audit.md"), "utf8");
  if (!Array.isArray(manifest.sources) || manifest.sources.length !== sources.length) {
    throw new Error(`audit-manifest.json source count mismatch: expected ${sources.length}, found ${manifest.sources?.length ?? 0}`);
  }
  const manifestByRepo = new Map(manifest.sources.map((item) => [item.repo, item]));
  for (const source of [...sources].sort((a, b) => a.repo.localeCompare(b.repo))) {
    const inventory = JSON.parse(await readFile(path.join(inventoryRoot, `${source.repo}.json`), "utf8"));
    const report = await readFile(path.join(reportRoot, `${source.repo}.md`), "utf8");
    const combined = createHash("sha256");
    for (const file of inventory.files ?? []) {
      combined.update(`${file.path}\0${file.sha256}\0${file.size}\n`);
    }
    const computedHash = combined.digest("hex");
    if (computedHash !== inventory.snapshotSha256) {
      throw new Error(`Inventory hash mismatch for ${source.repo}: expected ${inventory.snapshotSha256}, computed ${computedHash}`);
    }
    const manifestEntry = manifestByRepo.get(source.repo);
    if (!manifestEntry || manifestEntry.snapshotSha256 !== computedHash) {
      throw new Error(`audit-manifest.json hash mismatch for ${source.repo}`);
    }
    if (!report.includes(computedHash)) {
      throw new Error(`docs/research/${source.repo}.md is missing snapshot SHA-256 ${computedHash}`);
    }
    if (!indexMarkdown.includes(computedHash.slice(0, 16))) {
      throw new Error(`docs/source-audit.md is missing snapshot prefix for ${source.repo}`);
    }
  }
  process.stdout.write(`COVERAGE ${sources.length} archived sources + 1 implementation = ${sources.length + 1} repositories\n`);
  process.stdout.write("Source audit check passed (verified archived inventories and reports).\n");
}

if (checkMode && externalDirsOnDisk.length === 0) {
  await verifyArchivedArtifacts();
  process.exit(0);
}

const coverage = validateSourceCoverage(directoryNames, sources.map((source) => source.repo), implementationRepo, NON_SOURCE_DIRS);
process.stdout.write(
  "COVERAGE " + coverage.sourceRepositories + " sources + " + coverage.implementationRepositories
    + " implementation = " + coverage.totalRepositories + " repositories\n",
);

if (!checkMode) {
  await mkdir(inventoryRoot, { recursive: true });
  await mkdir(reportRoot, { recursive: true });
}

const firstByHash = new Map();
const summary = [];
for (const source of [...sources].sort((a, b) => a.repo.localeCompare(b.repo))) {
  const root = path.join(sourceRoot, source.repo);
  const entries = await walk(root);
  const inventory = [];
  const combined = createHash("sha256");
  const reasonCounts = {};
  let semanticCount = 0;
  let totalBytes = 0;
  for (const entry of entries) {
    const relativePath = path.relative(root, entry.absolute).replace(/\\/g, "/");
    let bytes;
    if (entry.kind === "symlink") {
      const { readlink } = await import("node:fs/promises");
      bytes = Buffer.from(await readlink(entry.absolute), "utf8");
    } else bytes = await readFile(entry.absolute);
    const hash = sha256(bytes);
    const duplicateOf = firstByHash.get(hash);
    if (!duplicateOf) firstByHash.set(hash, `${source.repo}/${relativePath}`);
    const classified = classifyAuditEntry(relativePath, bytes, duplicateOf, entry.kind);
    if (classified.semantic) semanticCount += 1;
    reasonCounts[classified.reason] = (reasonCounts[classified.reason] ?? 0) + 1;
    totalBytes += bytes.length;
    combined.update(`${relativePath}\0${hash}\0${bytes.length}\n`);
    inventory.push({
      path: relativePath,
      size: bytes.length,
      sha256: hash,
      kind: entry.kind,
      semanticReview: classified.semantic,
      classification: classified.reason,
      ...(duplicateOf ? { duplicateOf } : {}),
    });
  }
  const version = await inferVersion(root);
  const repoHash = combined.digest("hex");
  const keyFiles = source.entrypoints.map((entrypoint) => {
    const exact = inventory.find((item) => item.path === entrypoint);
    const nested = inventory.find((item) => item.path.startsWith(`${entrypoint.replace(/\*.*$/, "")}/`));
    const item = exact ?? nested;
    return item ? `\`${entrypoint}\` — ${item.sha256}` : `\`${entrypoint}\` — directory/pattern or not present in this snapshot`;
  });
  const licenseFiles = inventory.filter((item) => isLicensePath(item.path));
  const report = `# ${source.repo}\n\n` +
    `- Role: ${source.role}\n` +
    `- Purpose: ${source.purpose}\n` +
    `- Architecture: ${source.architecture}\n` +
    `- Inferred version: ${version.value} (${version.source})\n` +
    `- License: ${source.license}\n` +
    `- Snapshot SHA-256: \`${repoHash}\`\n` +
    `- Inventory: ${inventory.length.toLocaleString("en-US")} files/symlinks, ${totalBytes.toLocaleString("en-US")} bytes\n` +
    `- Unique semantic review set: ${semanticCount.toLocaleString("en-US")} source/script/hook/template/data/patch/test/config/document files\n` +
    `- Decision: **${source.decision}** — ${source.rationale}\n\n` +
    `## Entrypoints\n\n${markdownList(keyFiles)}\n\n` +
    `## Patterns worth using\n\n${markdownList(source.patterns)}\n\n` +
    `## Limits\n\n${markdownList(source.limits)}\n\n` +
    `## License evidence\n\n${licenseFiles.length ? markdownList(licenseFiles.map((item) => `\`${item.path}\` — ${item.sha256}`)) : "No repository-level license file detected in the snapshot."}\n\n` +
    `## Review classification\n\n` +
    Object.entries(reasonCounts).sort(([a], [b]) => a.localeCompare(b)).map(([reason, count]) => `- ${reason}: ${count}`).join("\n") +
    `\n\nThe complete per-file SHA-256 inventory is in \`research/inventory/${source.repo}.json\`. Binary/media, generated artifacts, translated variants, fixtures, and duplicate content were inventoried and hashed but excluded from repeated semantic review.\n`;
  await emitFile(path.join(inventoryRoot, `${source.repo}.json`), `${JSON.stringify({ repo: source.repo, snapshotSha256: repoHash, files: inventory }, null, 2)}\n`);
  await emitFile(path.join(reportRoot, `${source.repo}.md`), report);
  summary.push({
    ...source,
    version,
    snapshotSha256: repoHash,
    files: inventory.length,
    bytes: totalBytes,
    semanticFiles: semanticCount,
    classifications: reasonCounts,
  });
  process.stdout.write(`AUDITED ${source.repo}: ${inventory.length} files, ${semanticCount} semantic, ${repoHash.slice(0, 12)}\n`);
}

const table = summary.map((item) =>
  `| ${item.repo} | ${item.role} | ${item.version.value} | ${item.license} | ${item.decision} | ${item.files} | ${item.semanticFiles} | \`${item.snapshotSha256.slice(0, 16)}…\` |`,
).join("\n");
const index = `# Source Snapshot Audit\n\n` +
  `This clean-room audit covers all ${summary.length} external source snapshots across ${coverage.totalRepositories} local repositories; \`${coverage.implementationRepo}\` is the implementation repository and is excluded from its own source comparison. Every file and symlink target was read as bytes and SHA-256 inventoried. Semantic review scope includes each unique source, text script with or without an extension, hook, template, manifest, structured reference dataset, patch, test, configuration, and primary document. Translations, duplicate content, binary/media (including SVG assets), cryptographic artifacts, generated locks, fixtures/snapshots, and build/vendor artifacts remain in the inventories but are not counted as repeated semantic review.\n\n` +
  `| Repository | Role | Inferred version | License | Decision | Files | Semantic | Snapshot hash |\n` +
  `|---|---|---:|---|---|---:|---:|---|\n${table}\n\n` +
  `Detailed reports are in [docs/research](research/). Machine-readable inventories are in [research/inventory](../research/inventory/). The audit is content-local: no upstream update, network fetch, or Git history was assumed.\n`;
await emitFile(path.join(repoRoot, "docs", "source-audit.md"), index);
await emitFile(path.join(repoRoot, "research", "audit-manifest.json"), `${JSON.stringify({ version: 1, coverage, sources: summary }, null, 2)}\n`);

if (checkMode && drift.length) {
  throw new Error(`Source audit artifacts are stale:\n${[...new Set(drift)].sort().join("\n")}`);
}
if (checkMode) process.stdout.write("Source audit check passed; generated artifacts are current.\n");
