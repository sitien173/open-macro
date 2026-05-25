# Phase 3 — Snippet Store & DSL Parser

- Status: DONE
- Owner: Codex
- Started: 2026-05-25T03:46:00Z
- Finished: 2026-05-25T03:57:49Z

## Route
- Reason: Back-side — SQLite database, DSL parsing (nom), Lua engine integration (mlua), backend logic.
- Done When: `cargo test -p openmacro-core -- --test-threads=1` passes
- Files: crates/openmacro-core/src/store/*, crates/openmacro-core/src/dsl/*, crates/openmacro-core/src/lua/*, crates/openmacro-core/src/engine/*, crates/openmacro-core/src/lib.rs

## Files Modified
| Action  | Path | Change |
|---------|------|--------|
| create | crates/openmacro-core/src/store/mod.rs | Added store module exports |
| create | crates/openmacro-core/src/store/models.rs | Added Snippet, Group, FormField data models |
| create | crates/openmacro-core/src/store/db.rs | Added SQLite schema + CRUD operations + tests |
| create | crates/openmacro-core/src/store/yaml.rs | Added YAML import/export bundle + round-trip test |
| create | crates/openmacro-core/src/dsl/mod.rs | Added DSL module exports |
| create | crates/openmacro-core/src/dsl/ast.rs | Added AST node types |
| create | crates/openmacro-core/src/dsl/parser.rs | Added parser with conditionals/repeat/computed nesting + tests |
| create | crates/openmacro-core/src/dsl/compiler.rs | Added AST-to-Lua compiler + raw Lua passthrough |
| create | crates/openmacro-core/src/lua/mod.rs | Added Lua module exports |
| create | crates/openmacro-core/src/lua/ctx.rs | Added render context structure |
| create | crates/openmacro-core/src/lua/sandbox.rs | Added mlua sandbox, ctx API helpers, and execution/memory limits |
| create | crates/openmacro-core/src/engine/mod.rs | Added engine module exports |
| create | crates/openmacro-core/src/engine/pipeline.rs | Added parse→compile→sandbox execution pipeline + test |
| modify | crates/openmacro-core/src/lib.rs | Enabled engine/dsl/lua/store modules |

## Commits
- phase-3.task-1: f9e0acf  add sqlite store and yaml roundtrip
- phase-3.task-2: 62770c9  add dsl ast and parser
- phase-3.task-3: 8af01e2  compile dsl ast to lua
- phase-3.task-4: 9d209b2  add lua sandbox and pipeline wiring

## Review
- Spec Status: PASS
- Quality Findings: No findings
- Final Status: PASS

## Decisions
- See notes/phase-3.task-*.md for per-task decisions.

## Handoff
Phase 4: gRPC Server & SDK Clients — Owner: Codex.
Needs: `tonic`, `prost` in `openmacro-grpc`, generated SDKs for TypeScript and C#.
