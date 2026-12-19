---
name: brain-web-ui
description: Design and verify web interface changes with repository-aware implementation, accessibility checks, and browser evidence. Use for web UI features, visual regressions, responsive behavior, or Playwright-assisted QA when this pack is enabled.
---

# Brain Web UI

Honor the product's existing visual system before introducing new patterns.

## Build the interface

1. Identify framework, design tokens, reusable components, routes, and state boundaries.
2. Define the user flow, hierarchy, responsive behavior, loading, empty, error, and disabled states.
3. Implement with semantic markup, keyboard access, visible focus, readable contrast, and reduced-motion support.
4. Preserve existing component and styling conventions unless the task is explicitly a redesign.

## Verify in a browser

Run the app using its documented command. Check the target flow at relevant viewport sizes, inspect console/network failures, and exercise keyboard interaction. Use Playwright when already configured or explicitly authorized. Capture evidence for layout-sensitive behavior; do not infer visual correctness from source alone.

Read [references/browser-qa.md](references/browser-qa.md) for the QA matrix.
