---
name: brain-security
description: Threat-model and audit repository changes for realistic security risks. Use when the security pack is enabled or the user asks for a security review. Default to report-only and do not exploit, mutate, or disclose secrets without explicit authorization.
---

# Brain Security

Default to a report-only audit.

## Model the boundary

Identify assets, actors, trust boundaries, entrypoints, authorization decisions, secret locations, persistence, and outbound communication. Trace attacker-controlled data to sensitive operations.

## Review concrete risks

Prioritize authentication and authorization, injection, path traversal, unsafe deserialization, secret exposure, SSRF, supply chain, tenant isolation, cryptographic misuse, and destructive operations. Require a realistic input path and impact for each finding.

## Report safely

Provide location, preconditions, impact, evidence, and repair direction. Avoid destructive proof-of-concept actions. Do not read or print secret values when metadata is sufficient. Do not implement fixes unless asked.

Read [references/threat-model.md](references/threat-model.md) for the report template.
