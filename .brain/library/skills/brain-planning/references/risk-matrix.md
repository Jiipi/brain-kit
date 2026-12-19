# Risk-proportional planning

| Risk | Examples | Minimum evidence |
|---|---|---|
| Low | docs, isolated text, formatting | inspect diff and rendered/resulting text |
| Medium | internal logic, config, UI behavior | targeted tests plus build/typecheck where applicable |
| High | auth, data migration, destructive operations, public API | targeted regression, broader suite, failure-path checks, rollback review |

Increase depth for high blast radius, weak observability, irreversible data changes, concurrency, or security-sensitive boundaries.
