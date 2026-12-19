import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const skillsRoot = path.join(repoRoot, "library", "skills");
const skills = (await readdir(skillsRoot, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

let failed = false;
for (const skill of skills) {
  const skillRoot = path.join(skillsRoot, skill);
  const markdown = await readFile(path.join(skillRoot, "SKILL.md"), "utf8");
  const yaml = await readFile(path.join(skillRoot, "agents", "openai.yaml"), "utf8");
  const lines = markdown.split(/\r?\n/);
  const end = lines.indexOf("---", 1);
  const frontmatter = end > 1 ? lines.slice(1, end).join("\n") : "";
  const name = frontmatter.match(/^name:\s*(.+)$/m)?.[1]?.trim();
  const description = frontmatter.match(/^description:\s*(.+)$/m)?.[1]?.trim() ?? "";
  const errors = [];
  if (lines[0] !== "---" || end < 2) errors.push("invalid frontmatter");
  if (name !== skill) errors.push(`name must equal ${skill}`);
  if (description.length < 40 || description.length > 1024) errors.push("description length out of range");
  if (/\bTODO\b/.test(markdown)) errors.push("TODO remains");
  if (lines.length > 500) errors.push("SKILL.md exceeds 500 lines");
  if (!yaml.includes(`$${skill}`)) errors.push("default_prompt must mention skill");
  if (!/^interface:/m.test(yaml)) errors.push("openai.yaml missing interface");
  if (errors.length > 0) failed = true;
  process.stdout.write(`${errors.length === 0 ? "OK" : "FAIL"} ${skill}${errors.length ? `: ${errors.join("; ")}` : ""}\n`);
}
if (failed) process.exitCode = 1;
