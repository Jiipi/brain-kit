import path from "node:path";

const BINARY_EXTENSIONS = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".ico", ".icns", ".pdf", ".zip", ".gz", ".tgz", ".tar", ".7z",
  ".woff", ".woff2", ".ttf", ".eot", ".mp3", ".mp4", ".mov", ".avi", ".wav", ".flac", ".m4a", ".webm",
  ".wasm", ".exe", ".dll", ".so", ".dylib", ".a", ".o", ".obj", ".class", ".jar", ".db", ".sqlite", ".pyc", ".lockb",
]);
const SEMANTIC_EXTENSIONS = new Set([
  ".md", ".mdx", ".mdc", ".txt", ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".json", ".jsonc", ".json5",
  ".yaml", ".yml", ".toml", ".py", ".go", ".rs", ".java", ".kt", ".kts", ".cs", ".rb", ".php", ".swift",
  ".c", ".h", ".cpp", ".hpp", ".sh", ".bash", ".zsh", ".ps1", ".bat", ".cmd", ".sql", ".graphql", ".proto",
  ".html", ".css", ".scss", ".vue", ".svelte", ".astro", ".xml", ".xsd", ".ini", ".conf", ".cfg", ".properties",
  ".gradle", ".bzl", ".bazel", ".nix", ".lua", ".dart", ".scala", ".ex", ".exs", ".erl", ".hrl", ".fs", ".fsx",
  ".r", ".sol", ".zig", ".nim", ".tmpl", ".tpl", ".template", ".example", ".hook", ".mjml", ".cedar", ".cedarschema",
  ".webmanifest", ".csv", ".tsv", ".patch", ".diff", ".plist", ".wxs", ".desktop", ".manifest", ".prompt",
  ".cff", ".cnf", ".dot", ".tape", ".sha256", ".pub",
]);
const CRYPTOGRAPHIC_ARTIFACT_EXTENSIONS = new Set([".pem", ".sig"]);
const SEMANTIC_NAMES = new Set([
  "Dockerfile", "Containerfile", "Makefile", "GNUmakefile", "Justfile", "Jenkinsfile", "Procfile", "Gemfile", "Rakefile",
  "Pipfile", "Podfile", "Brewfile", "CMakeLists.txt", "WORKSPACE", "BUILD", "go.mod", "go.work", "meson.build", "VERSION",
  "LICENSE", "COPYING", "NOTICE", "CODEOWNERS", "CNAME", "_headers", ".gitignore", ".gitattributes", ".dockerignore",
  ".npmrc", ".npmignore", ".prettierrc", ".prettierignore", ".editorconfig", ".tool-versions", ".node-version", ".repomixignore",
]);
const GENERATED_SEGMENTS = new Set([
  ".git", ".hg", ".svn", ".gradle", ".pytest_cache", ".mypy_cache", ".ruff_cache", ".turbo", ".next", ".cache",
  "node_modules", "dist", "coverage", "target", "out", "vendor", ".venv", "venv", "__pycache__",
]);
const LOCALE = "(?:zh(?:[-_](?:CN|TW|Hans|Hant))?|ja(?:[-_]JP)?|ko(?:[-_]KR)?|es|tr|pt[-_]BR|ru|fr|de(?:[-_]DE)?|th)";
const LOCALIZED_DIRECTORY = new RegExp(`^(?:${LOCALE})$|(?:[-_]${LOCALE})$`, "i");
const LOCALIZED_FILENAME = new RegExp(`(?:^|[._-])${LOCALE}(?=(?:[._-][^.]+)?\\.[^.]+$)`, "i");
const LICENSE_SOURCE_EXTENSIONS = new Set([
  ".c", ".cc", ".cpp", ".cs", ".go", ".h", ".hpp", ".java", ".js", ".jsx", ".kt", ".mjs", ".py", ".rb",
  ".rs", ".sh", ".ts", ".tsx", ".yml", ".yaml",
]);

function semanticName(base) {
  return SEMANTIC_NAMES.has(base)
    || /^(?:Dockerfile|Containerfile)(?:\..+)?$/i.test(base)
    || /^(?:Taskfile)(?:\.ya?ml)?$/i.test(base)
    || /^(?:\.env(?:\..+)?|(?:example|sample)\.env)$/i.test(base)
    || /^(?:LICENSE|COPYING|NOTICE)(?:[._-]|$)/.test(base);
}

function isProbablyBinary(bytes) {
  if (typeof bytes === "number" || bytes.length === 0) return false;
  const sample = bytes.subarray(0, Math.min(bytes.length, 8192));
  let controls = 0;
  for (const byte of sample) {
    if (byte === 0) return true;
    if (byte < 9 || (byte > 13 && byte < 32)) controls += 1;
  }
  return controls / sample.length >= 0.02;
}

function isProbablyText(bytes) {
  return typeof bytes !== "number" && bytes.length > 0 && !isProbablyBinary(bytes);
}

export function isLicensePath(relativePath) {
  const base = path.posix.basename(relativePath.replace(/\\/g, "/"));
  if (!/^(?:LICENSE|COPYING|NOTICE)(?:[._-]|$)/i.test(base)) return false;
  return !LICENSE_SOURCE_EXTENSIONS.has(path.posix.extname(base).toLowerCase());
}

export function classifyAuditEntry(relativePath, bytes, duplicateOf, kind) {
  const normalized = relativePath.replace(/\\/g, "/");
  const segments = normalized.split("/");
  const base = path.posix.basename(normalized);
  const extension = path.posix.extname(base).toLowerCase();
  const size = typeof bytes === "number" ? bytes : bytes.length;
  if (kind === "symlink") return { semantic: false, reason: "symlink-metadata" };
  if (duplicateOf) return { semantic: false, reason: "duplicate-content" };
  if (BINARY_EXTENSIONS.has(extension)) return { semantic: false, reason: "binary-or-media" };
  if (CRYPTOGRAPHIC_ARTIFACT_EXTENSIONS.has(extension)) return { semantic: false, reason: "cryptographic-artifact" };
  if (segments.some((segment) => GENERATED_SEGMENTS.has(segment))) return { semantic: false, reason: "build-or-vendored-artifact" };
  if (segments[0] !== "build" && segments.includes("build")) return { semantic: false, reason: "build-or-vendored-artifact" };
  if (/^(?:package-lock|pnpm-lock|yarn\.lock|Cargo\.lock|go\.sum|uv\.lock|poetry\.lock|bun\.lock|flake\.lock)/i.test(base)) {
    return { semantic: false, reason: "generated-lockfile" };
  }
  if (extension === ".snap" || extension === ".snapshot" || /(?:^|\/)(?:fixtures?|snapshots?|testdata|__snapshots__)(?:\/|$)/i.test(normalized)) {
    return { semantic: false, reason: "fixture-or-snapshot" };
  }
  if (segments.slice(0, -1).some((segment) => LOCALIZED_DIRECTORY.test(segment)) || LOCALIZED_FILENAME.test(base)) {
    return { semantic: false, reason: "translated-variant" };
  }
  if (size > 2_000_000) return { semantic: false, reason: "oversized-data" };
  const shebang = typeof bytes !== "number" && bytes.length >= 2 && bytes[0] === 0x23 && bytes[1] === 0x21;
  const extensionlessText = extension === "" && isProbablyText(bytes);
  if (shebang || extensionlessText || SEMANTIC_EXTENSIONS.has(extension) || semanticName(base)) {
    return { semantic: true, reason: "unique-source-test-config-or-doc" };
  }
  if (isProbablyBinary(bytes)) return { semantic: false, reason: "binary-or-media" };
  return { semantic: false, reason: "non-semantic-or-generated-data" };
}

export function validateSourceCoverage(
  directoryNames,
  configuredRepos,
  implementationRepo = "brain-kit",
  ignoredDirectories = [],
) {
  const ignored = new Set(ignoredDirectories);
  const directories = [...new Set(directoryNames)]
    .filter((name) => !ignored.has(name))
    .sort((a, b) => a.localeCompare(b));
  const seen = new Set();
  const duplicates = [];
  for (const repo of configuredRepos) {
    if (seen.has(repo)) duplicates.push(repo);
    seen.add(repo);
  }
  const external = directories.filter((name) => name !== implementationRepo);
  const missing = external.filter((name) => !seen.has(name));
  const unavailable = [...seen].filter((name) => !external.includes(name));
  const implementationPresent = directories.includes(implementationRepo);
  if (!implementationPresent || duplicates.length || missing.length || unavailable.length) {
    const details = [
      ...(!implementationPresent ? ["implementation repo missing: " + implementationRepo] : []),
      ...(duplicates.length ? ["duplicate source entries: " + [...new Set(duplicates)].join(", ")] : []),
      ...(missing.length ? ["unlisted repositories: " + missing.join(", ")] : []),
      ...(unavailable.length ? ["configured repositories not found: " + unavailable.join(", ")] : []),
    ];
    throw new Error("Source coverage mismatch — " + details.join("; "));
  }
  return {
    totalRepositories: directories.length,
    sourceRepositories: external.length,
    implementationRepositories: 1,
    implementationRepo,
  };
}
