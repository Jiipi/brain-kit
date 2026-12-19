# Task contract

Capture only what changes execution:

- Goal: observable outcome, not a method.
- Scope: files, services, repositories, or people explicitly included.
- Acceptance: evidence that would distinguish success from a plausible-looking failure.
- Constraints: compatibility, security, performance, licensing, time, or approval boundaries.
- Unknowns: ask only when different answers would lead to materially different implementations.

For mutations, use `brain task start --goal "..." --scope "a|b" --accept "check one|check two"`. For multi-step, risky, or interruptible work, persist an ordered plan with `brain task plan --steps "inspect|implement|verify"`, then maintain the current step with `brain task step --step "inspect" --status in_progress|completed`. A simple single-step edit may omit the plan. Record checks with `brain task checkpoint` and complete only after required plan steps and checks pass. Use `brain task blocked --reason "..."` and `brain task resume` for an explicit pause/resume transition that preserves progress.
