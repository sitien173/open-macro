You own Phase 4 of the OpenMacro project. Implement all four tasks below, then emit the EXTERNAL RESPONSE block.

## Original User Request
Build a Windows text macro engine (OpenMacro) in Rust. Phase 4 adds the gRPC server and SDK clients for Rust, TS, and C#.

## Phase
Implement the gRPC server (tonic) exposing all services, and build the three SDK clients that connect to it. All CRUD and expansion operations work end-to-end via SDK.

## Tasks

- task-1: Finalize `crates/openmacro-grpc/proto/openmacro.v1.proto` and implement all five gRPC services (`snippets.rs`, `groups.rs`, `expansions.rs`, `sync.rs`, `engine.rs`) in `crates/openmacro-grpc/src/services/` using `tonic`, wired to the core engine. Set up `server.rs` to host them.
- task-2: Build the Rust SDK client in `sdks/rust/src/` with builder-pattern API and `WatchExpansions` streaming.
- task-3: Generate TypeScript and C# gRPC clients. Add ergonomic wrappers matching the design doc API examples in `sdks/typescript/src/` and `sdks/csharp/src/`.
- task-4: Write integration tests in `tests/integration/grpc_tests.rs`: create snippet via SDK → trigger expansion → verify `WatchExpansions` event received.

## Context

Workspace root: `F:/projects/OpenMacro`
Plan dir (absolute): `F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro`

Dependencies are already in the workspace root `Cargo.toml`.
For TypeScript, you may need to install `grpc-web` or `@grpc/grpc-js` and `google-protobuf` if not already present, or use `ts-proto`.
For C#, use `Grpc.Tools` and `Grpc.Net.Client` via `dotnet add package`.
Ensure the gRPC proto compilation in `openmacro-grpc/build.rs` from Phase 1 is functioning.
Use a `tokio::sync::broadcast` channel in the engine or grpc service to broadcast expansion events for the `WatchExpansions` stream.

## Files

- `F:/projects/OpenMacro/crates/openmacro-grpc/proto/openmacro.v1.proto`
- `F:/projects/OpenMacro/crates/openmacro-grpc/src/server.rs`
- `F:/projects/OpenMacro/crates/openmacro-grpc/src/services/snippets.rs`
- `F:/projects/OpenMacro/crates/openmacro-grpc/src/services/groups.rs`
- `F:/projects/OpenMacro/crates/openmacro-grpc/src/services/expansions.rs`
- `F:/projects/OpenMacro/crates/openmacro-grpc/src/services/sync.rs`
- `F:/projects/OpenMacro/crates/openmacro-grpc/src/services/engine.rs`
- `F:/projects/OpenMacro/sdks/rust/src/lib.rs`
- `F:/projects/OpenMacro/sdks/rust/src/client.rs`
- `F:/projects/OpenMacro/sdks/rust/src/snippets.rs`
- `F:/projects/OpenMacro/sdks/rust/src/expansions.rs`
- `F:/projects/OpenMacro/sdks/typescript/src/index.ts`
- `F:/projects/OpenMacro/sdks/typescript/src/client.ts`
- `F:/projects/OpenMacro/sdks/typescript/src/snippets.ts`
- `F:/projects/OpenMacro/sdks/typescript/src/expansions.ts`
- `F:/projects/OpenMacro/sdks/csharp/src/OpenMacroClient.cs`
- `F:/projects/OpenMacro/sdks/csharp/src/SnippetService.cs`
- `F:/projects/OpenMacro/sdks/csharp/src/ExpansionService.cs`
- `F:/projects/OpenMacro/tests/integration/grpc_tests.rs`

## Done When
- `cargo test -p openmacro-grpc --test integration` passes.
- `cd sdks/rust && cargo test` passes.
- `cd sdks/typescript && npm test` passes.
- `cd sdks/csharp && dotnet build` passes.

## Rules
- Edit files directly with your write tools; on-disk files are the source of truth.
- Do not duplicate file content in the response.
- Do not redesign the phase or produce a reference prototype.
- If anything is unclear, list it under CLARIFICATIONS NEEDED and stop.
- Write good integration tests.

## Per-Task Workflow (required)
For each task in order:
  1. Implement the task.
  2. `git add` only files you touched for this task and commit with message
     `phase-4.task-<M>: <one-line subject>`. Capture the commit hash.
  3. Write `F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro/notes/phase-4.task-<M>.md` (decision note).
  4. Append this task's row to `## COMMITS` in your response.

## After All Tasks
- Write `F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro/responses/phase-4.md` containing the full `# EXTERNAL RESPONSE` block.
- Emit the completion line as the final line of your reply.

## Report Format

```
# EXTERNAL RESPONSE

## META
- Phase: 4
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
- phase-4.task-1: <hash>  <subject>
- phase-4.task-2: <hash>  <subject>
- phase-4.task-3: <hash>  <subject>
- phase-4.task-4: <hash>  <subject>

## NOTES
- F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro/notes/phase-4.task-1.md
...

## SPEC COMPLIANCE
- Meets Spec? YES | WITH_DEBT | NO
- Explanation: [one line]

## CLARIFICATIONS NEEDED
None

## NEXT
TASK_COMPLETE
```

---
Phase 4 completed. Response file: F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro/responses/phase-4.md.
