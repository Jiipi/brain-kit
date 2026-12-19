# MCP integration presets

## GitHub

Purpose: repository metadata, issues, pull requests, and explicitly authorized mutations. Use a least-privilege token from an environment variable. Start read-only.

## Firecrawl

Purpose: explicitly requested web retrieval or extraction. Keep API credentials in the environment and review data-handling requirements before sending private URLs or content.

## Playwright

Purpose: browser automation and local web QA. Prefer local execution and inspect every action that can submit, purchase, delete, publish, or message.

These are not embedded credentials or automatic installers. Core Brain Kit has no network requirement.
