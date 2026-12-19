---
name: brain-release
description: Prepare a reviewable software release by checking versioning, documentation, compatibility, tests, and artifacts. Use when the release pack is enabled. Never push, publish, deploy, or create external releases without explicit authorization.
---

# Brain Release

Prepare; do not publish.

## Establish release scope

Identify changes since the intended baseline, user-visible behavior, compatibility or migration implications, and required version policy. Separate source changes from generated artifacts.

## Prepare evidence

- update changelog and user-facing documentation;
- verify version references and lockfiles;
- run relevant unit, integration, build, packaging, and smoke checks;
- inspect the final artifact contents and exclude secrets/state/backups;
- record known limitations and rollback notes.

Present the exact commands that would push, publish, tag, or deploy, but do not run them without explicit authorization.

Read [references/release-checklist.md](references/release-checklist.md) before declaring a release candidate ready.
