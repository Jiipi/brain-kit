# Exploration checklist

- Instruction precedence and repository-local rules
- Root and nested manifests
- Build, lint, typecheck, test, and release scripts
- Runtime entrypoints and dependency injection/configuration
- Persistent state, migrations, schemas, queues, and external APIs
- Tests nearest the behavior plus higher-level coverage
- Git branch, dirty files, ignored/generated directories
- Symlinks or workspace boundaries that affect safe writes

Stop exploring when the edit location, behavior contract, and verification path are supported by evidence. Do not map unrelated subsystems.
