import assert from "node:assert/strict";
import { access, writeFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import {
  getPersonalContext,
  initializePersonalContext,
  initializePersonalContextTemplate,
  loadPersonalContext,
  personalContextCatalog,
  personalContextStatus,
  seedPersonalContext,
  searchPersonalContext,
} from "../../src/personal-context.js";
import { temporaryProject } from "../helpers.js";

test("personal context initialization is explicit and idempotent", async () => {
  const brain = path.join(await temporaryProject("brain-kit-personal-init-"), ".brain");
  const first = await initializePersonalContext(brain);
  const second = await initializePersonalContext(brain);
  assert.deepEqual(first.created, ["profile.md", "voice.md", "preferences.md"]);
  assert.deepEqual(second.created, []);
  assert.deepEqual(second.existing, ["profile.md", "voice.md", "preferences.md"]);
  await access(path.join(brain, "state", "personal-context", "examples"));
  const status = await personalContextStatus(brain);
  assert.equal(status.initialized, true);
  assert.equal(status.documentCount, 0);
});

test("personal context catalog is metadata-only while search and get are bounded and redacted", async () => {
  const brain = path.join(await temporaryProject("brain-kit-personal-data-"), ".brain");
  await initializePersonalContext(brain);
  const root = path.join(brain, "state", "personal-context");
  await writeFile(path.join(root, "profile.md"), "# IPTV Builder <unsafe>\n\nBuilds reliable streaming products. FULL-PROFILE-BODY\n\n## Audience\nVietnamese operators.\n", "utf8");
  await writeFile(path.join(root, "voice.md"), "# Clear Voice\n\nUse concise friendly Vietnamese. api_key=super-secret-value\n\n## Formatting\nPrefer short paragraphs.\n", "utf8");
  await writeFile(path.join(root, "examples", "launch-note.md"), "# Launch note\n\nA concise release announcement for an IPTV update.\n", "utf8");

  const catalog = await personalContextCatalog(brain, 900);
  assert.match(catalog, /id="profile"/);
  assert.match(catalog, /IPTV Builder/);
  assert.match(catalog, /Audience/);
  assert.match(catalog, /\\u003cunsafe\\u003e/);
  assert.doesNotMatch(catalog, /FULL-PROFILE-BODY|super-secret-value/);
  assert.ok(catalog.length <= 900);

  const search = await searchPersonalContext(brain, "concise Vietnamese", 2, 200);
  assert.equal(search.results[0]?.id, "voice");
  assert.match(search.results[0]?.excerpt ?? "", /concise friendly Vietnamese/);
  assert.doesNotMatch(JSON.stringify(search), /super-secret-value/);
  assert.equal(search.results[0]?.redacted, true);

  const fetched = await getPersonalContext(brain, "voice");
  assert.match(fetched.document.body, /\[SECRET REMOVED\]/);
  assert.doesNotMatch(fetched.document.body, /super-secret-value/);
  await assert.rejects(() => getPersonalContext(brain, "../profile"), /not found/);
});

test("personal context ignores unrelated and oversized files", async () => {
  const brain = path.join(await temporaryProject("brain-kit-personal-limits-"), ".brain");
  await initializePersonalContext(brain);
  const root = path.join(brain, "state", "personal-context");
  await writeFile(path.join(root, "unscoped.md"), "# Must not load\n\nIgnore me.\n", "utf8");
  await writeFile(path.join(root, "examples", "too-large.md"), `# Too large\n\n${"x".repeat(70 * 1024)}`, "utf8");
  assert.deepEqual(await loadPersonalContext(brain), []);
});

test("reusable profile seeding fills blank templates without overwriting project customizations", async () => {
  const root = await temporaryProject("brain-kit-personal-seed-");
  const brain = path.join(root, "project", ".brain");
  const reusable = path.join(root, "reusable-profile");
  await initializePersonalContextTemplate(reusable);
  await writeFile(path.join(reusable, "profile.md"), "# Shared profile\n\nBuilds IPTV products.\n", "utf8");
  await writeFile(path.join(reusable, "examples", "release.md"), "# Release\n\nA concise launch note.\n", "utf8");
  await initializePersonalContext(brain);

  const first = await seedPersonalContext(brain, reusable);
  assert.deepEqual(first.imported, ["examples/release.md", "profile.md"]);
  assert.match((await getPersonalContext(brain, "profile")).document.body, /IPTV products/);

  const localProfile = path.join(brain, "state", "personal-context", "profile.md");
  await writeFile(localProfile, "# Project profile\n\nProject-specific audience.\n", "utf8");
  await writeFile(path.join(reusable, "profile.md"), "# Shared profile\n\nUpdated global role.\n", "utf8");
  const second = await seedPersonalContext(brain, reusable);
  assert.ok(second.preserved.includes("profile.md"));
  assert.match((await getPersonalContext(brain, "profile")).document.body, /Project-specific audience/);
  await assert.rejects(() => seedPersonalContext(brain, path.join(root, "missing")), /real directory/);
});
