You own Phase 3 of the OpenMacro project. Implement all four tasks below, then emit the EXTERNAL RESPONSE block.

## Original User Request
Build a Windows text macro engine (OpenMacro) in Rust. Phase 3 adds Snippet Store & DSL Parser.

## Phase
Implement SQLite snippet storage (CRUD), YAML import/export, and the DSL parser that compiles templates to Lua. Variables (`{date}`, `{clipboard}`, etc.) resolve correctly.

## Tasks

- task-1: Define SQLite schema (snippets, groups tables), implement CRUD operations in `db.rs`, and YAML round-trip serialization in `yaml.rs`. Define `Snippet`, `Group`, `FormField` structs in `models.rs`.
- task-2: Build the `nom` DSL parser in `parser.rs` and AST in `ast.rs`: variables, form fields, conditionals (`{if}/{else}/{/if}`), loops (`{repeat}`), computed (`{calc}`, `{upper}`, etc.), nesting.
- task-3: Implement the Lua compiler in `compiler.rs` that converts DSL AST nodes to Lua `render(ctx)` functions, plus raw Lua mode passthrough.
- task-4: Build the `mlua` sandbox in `sandbox.rs` with the `ctx` API in `ctx.rs` (date, time, clipboard, form, upper, lower, trim, calc, random, uuid, json), enforce execution (100ms) and memory (1MB) limits. Assemble the full expansion pipeline in `pipeline.rs`. Wire the new modules into `lib.rs` and add `rusqlite`, `nom`, `mlua`, `serde_yaml`, `chrono`, `uuid` dependencies to `openmacro-core/Cargo.toml` workspace dependencies.

## Context

Workspace root: `F:/projects/OpenMacro`
Plan dir (absolute): `F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro`

Dependencies are already in the workspace root `Cargo.toml`. Add them to `crates/openmacro-core/Cargo.toml` like this:
```toml
rusqlite = { workspace = true }
nom = { workspace = true }
mlua = { workspace = true }
serde_yaml = { workspace = true }
chrono = { workspace = true }
uuid = { workspace = true }
serde = { workspace = true }
serde_json = { workspace = true }
```

In `crates/openmacro-core/src/lib.rs`, uncomment these modules:
```rust
// pub mod engine;
// pub mod dsl;
// pub mod lua;
// pub mod store;
```

For SQLite, use `rusqlite` bundled mode if needed (should be already set in root).
For Lua sandbox, limit memory via Lua alloc hook or setting memory limits if available in mlua, or limit instructions via `set_hook`.

## Files

- `F:/projects/OpenMacro/crates/openmacro-core/Cargo.toml` (modify)
- `F:/projects/OpenMacro/crates/openmacro-core/src/lib.rs` (modify)
- `F:/projects/OpenMacro/crates/openmacro-core/src/store/mod.rs` (create)
- `F:/projects/OpenMacro/crates/openmacro-core/src/store/db.rs` (create)
- `F:/projects/OpenMacro/crates/openmacro-core/src/store/yaml.rs` (create)
- `F:/projects/OpenMacro/crates/openmacro-core/src/store/models.rs` (create)
- `F:/projects/OpenMacro/crates/openmacro-core/src/dsl/mod.rs` (create)
- `F:/projects/OpenMacro/crates/openmacro-core/src/dsl/parser.rs` (create)
- `F:/projects/OpenMacro/crates/openmacro-core/src/dsl/compiler.rs` (create)
- `F:/projects/OpenMacro/crates/openmacro-core/src/dsl/ast.rs` (create)
- `F:/projects/OpenMacro/crates/openmacro-core/src/lua/mod.rs` (create)
- `F:/projects/OpenMacro/crates/openmacro-core/src/lua/sandbox.rs` (create)
- `F:/projects/OpenMacro/crates/openmacro-core/src/lua/ctx.rs` (create)
- `F:/projects/OpenMacro/crates/openmacro-core/src/engine/mod.rs` (create)
- `F:/projects/OpenMacro/crates/openmacro-core/src/engine/pipeline.rs` (create)

## Done When
- `cargo check --workspace` passes
- `cargo test -p openmacro-core -- --test-threads=1` passes (tests for DSL parsing, Lua compilation, sandbox limits, SQLite CRUD, YAML import/export)
- SQLite operations are tested
- DSL template `Hello {form:name}, today is {date}. {if:form:urgent?}URGENT{/if}` parses and compiles successfully.
- Sandbox blocks `io.*`, `os.*` (except safely wrapped).

## Rules
- Edit files directly with your write tools; on-disk files are the source of truth.
- Do not duplicate file content in the response.
- Do not redesign the phase or produce a reference prototype.
- If anything is unclear, list it under CLARIFICATIONS NEEDED and stop.
- Context excerpts are reference only — never pre-write new file contents in the prompt.
- Write good unit tests for the complex parsing and execution logic!

## Per-Task Workflow (required)
For each task in order:
  1. Implement the task.
  2. `git add` only files you touched for this task and commit with message
     `phase-3.task-<M>: <one-line subject>`. Capture the commit hash.
  3. Write `F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro/notes/phase-3.task-<M>.md` (decision note)
     with sections: Decisions made (not in spec), Spec deviations, Tradeoffs accepted, Assumptions, Follow-ups for human. Use `- none` for empty sections.
  4. Append this task's row to `## COMMITS` in your response.

## After All Tasks
- Write `F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro/responses/phase-3.md` containing the full `# EXTERNAL RESPONSE` block.
- Emit the completion line as the final line of your reply.

## Report Format

```
# EXTERNAL RESPONSE

## META
- Phase: 3
- Owner: codex
- SessionID: <your current session id>
- Started: <ISO8601>
- Finished: <ISO8601>
- Plan dir: F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro

## SUMMARY
[one sentence]

## FILES MODIFIED
| Action  | Path | Change |
|---------|------|--------|

## COMMITS
- phase-3.task-1: <hash>  <subject>
- phase-3.task-2: <hash>  <subject>
- phase-3.task-3: <hash>  <subject>
- phase-3.task-4: <hash>  <subject>

## NOTES
- F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro/notes/phase-3.task-1.md
- F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro/notes/phase-3.task-2.md
- F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro/notes/phase-3.task-3.md
- F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro/notes/phase-3.task-4.md

## SPEC COMPLIANCE
- Meets Spec? YES | WITH_DEBT | NO
- Explanation: [one line]

## CLARIFICATIONS NEEDED
None

## NEXT
TASK_COMPLETE
```

---
Phase 3 completed. Response file: F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro/responses/phase-3.md.
