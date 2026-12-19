import assert from "node:assert/strict";
import test from "node:test";
import { classifyAuditEntry, isLicensePath, validateSourceCoverage } from "./audit-core.mjs";

const text = (value = "content") => Buffer.from(value, "utf8");

test("semantic audit includes overlooked source, manifest, template, hook, and executable files", () => {
  for (const file of [
    "site/Page.astro",
    "templates/SKILL.md.tmpl",
    ".kiro/hooks/quality.kiro.hook",
    ".cursor/rules/project.mdc",
    ".env.example",
    ".env.production",
    "go.mod",
    "Dockerfile.dev",
    "data/design.csv",
    "patches/runtime.patch",
    "prompts/review.prompt",
    "build/build.mjs",
    "composio-skills/dadata-ru-automation/SKILL.md",
  ]) {
    assert.equal(classifyAuditEntry(file, text(), undefined, "file").semantic, true, file);
  }
  assert.equal(classifyAuditEntry("bin/review", text("#!/usr/bin/env bash\necho ok\n"), undefined, "file").semantic, true);
  assert.equal(classifyAuditEntry("script/test", text("set -eu\ngo test ./...\n"), undefined, "file").semantic, true);
  assert.equal(classifyAuditEntry("src/token.ts", Buffer.from("const marker = `\0`;\n"), undefined, "file").semantic, true);
});

test("semantic audit still excludes generated, snapshot, duplicate, and binary content", () => {
  assert.equal(classifyAuditEntry(".git/config", text(), undefined, "file").reason, "build-or-vendored-artifact");
  assert.equal(classifyAuditEntry(".gradle/cache/data.json", text(), undefined, "file").reason, "build-or-vendored-artifact");
  assert.equal(classifyAuditEntry("packages/sdk/python/build/lib/core.py", text(), undefined, "file").reason, "build-or-vendored-artifact");
  assert.equal(classifyAuditEntry("docs/ja/readme.md", text(), undefined, "file").reason, "translated-variant");
  assert.equal(classifyAuditEntry("README.zh.md", text(), undefined, "file").reason, "translated-variant");
  assert.equal(classifyAuditEntry("api/result.snap", text(), undefined, "file").reason, "fixture-or-snapshot");
  assert.equal(classifyAuditEntry("sound.wav", text(), undefined, "file").reason, "binary-or-media");
  assert.equal(classifyAuditEntry("logo.svg", text("<svg/>"), undefined, "file").reason, "binary-or-media");
  assert.equal(classifyAuditEntry(".coverage", Buffer.from([0x53, 0x51, 0x4c, 0, 1, 2]), undefined, "file").reason, "binary-or-media");
  assert.equal(classifyAuditEntry("tests/cert.pem", text("certificate"), undefined, "file").reason, "cryptographic-artifact");
  assert.equal(classifyAuditEntry("flake.lock", text(), undefined, "file").reason, "generated-lockfile");
  assert.equal(classifyAuditEntry("src/index.ts", text(), "other/src/index.ts", "file").reason, "duplicate-content");
});

test("source coverage accounts for source repositories plus Brain Kit and rejects omissions", () => {
  const directories = ["brain-kit", "repo-a", "repo-b"];
  assert.deepEqual(validateSourceCoverage(directories, ["repo-a", "repo-b"]), {
    totalRepositories: 3,
    sourceRepositories: 2,
    implementationRepositories: 1,
    implementationRepo: "brain-kit",
  });
  assert.deepEqual(validateSourceCoverage([...directories, "personal-context"], ["repo-a", "repo-b"], "brain-kit", ["personal-context"]), {
    totalRepositories: 3,
    sourceRepositories: 2,
    implementationRepositories: 1,
    implementationRepo: "brain-kit",
  });
  assert.throws(() => validateSourceCoverage(directories, ["repo-a"]), /unlisted repositories: repo-b/);
  assert.throws(() => validateSourceCoverage(directories, ["repo-a", "repo-a", "repo-b"]), /duplicate source entries: repo-a/);
});

test("license evidence recognizes suffixed license files", () => {
  assert.equal(isLicensePath("LICENSE-MIT"), true);
  assert.equal(isLicensePath("licenses/NOTICE.third-party"), true);
  assert.equal(isLicensePath("docs/license.md"), true);
  assert.equal(isLicensePath("src/license.ts"), false);
  assert.equal(isLicensePath(".github/workflows/license-check.yml"), false);
});
