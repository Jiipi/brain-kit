---
name: brain-debugging
description: Diagnose failures by reproducing symptoms, tracing causality, and adding regression evidence. Use for bugs, flaky tests, runtime errors, performance regressions, or unexplained behavior. Stay report-only unless a fix is requested.
---

# Brain Debugging

Separate symptom, cause, and fix.

## Trace the failure

1. Reproduce with the smallest trustworthy command or fixture.
2. Capture exact input, environment, error, and expected behavior.
3. Follow data and control flow backward from the failure boundary.
4. Form one falsifiable hypothesis at a time.
5. Add instrumentation or a focused test when existing evidence cannot distinguish hypotheses.
6. Identify the earliest incorrect state, not just the final thrown error.

## Fix only when authorized

For diagnosis-only requests, report the root cause, affected path, evidence, and likely repair without editing. For fix requests, change the owning layer and add a regression check that failed before and passes after.

## Guard against false confidence

- A disappearing error is not proof if the original path no longer ran.
- A retry is not a root-cause fix unless transient failure is the intended contract.
- A broad rewrite obscures causality; prefer a narrow correction.

Read [references/root-cause-template.md](references/root-cause-template.md) for the final diagnosis format.
