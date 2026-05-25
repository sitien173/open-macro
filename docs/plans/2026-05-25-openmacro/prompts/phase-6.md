# Phase 6: Sync Adapters

You are responsible for executing **Phase 6** of the OpenMacro implementation plan.

## Context
OpenMacro is a Windows-native text macro engine built with Rust and Tauri.
Your task is to implement the Sync Adapters module which provides pluggable syncing options to GitHub Gist, S3/MinIO, and custom REST API endpoints, along with conflict resolution logic.

## Objective
Implement the `SyncAdapter` trait, conflict resolution logic, and the three concrete adapters (Gist, S3, REST). Wire them into the gRPC `SyncService` created in Phase 4.

## Detailed Tasks
1. Read the overarching `docs/plans/2026-05-25-openmacro/PLAN.md` (specifically Phase 6) and the design doc (`docs/plans/2026-05-25-openmacro-design.md`) for the `SyncAdapter` trait definition and sync format (YAML).
2. Create/modify the core sync framework files:
   - `crates/openmacro-sync/src/lib.rs` (re-exports)
   - `crates/openmacro-sync/src/adapter.rs` (`SyncAdapter` trait, `ChangeSet`, `SyncResult`)
   - `crates/openmacro-sync/src/conflict.rs` (last-write-wins logic + conflict log handling)
3. Implement the adapters:
   - `crates/openmacro-sync/src/gist.rs` (GitHub Gist adapter)
   - `crates/openmacro-sync/src/s3.rs` (S3/MinIO adapter)
   - `crates/openmacro-sync/src/rest.rs` (Generic REST webhook adapter)
4. Add necessary dependencies to `crates/openmacro-sync/Cargo.toml` (`reqwest`, `aws-sdk-s3`, `serde_json`, etc.).
5. Wire these adapters into `crates/openmacro-grpc/src/services/sync.rs` so that the `SyncService` uses them when responding to gRPC requests (like `TriggerSync`, `GetSyncStatus`, `SetSyncAdapter`).
6. Add integration tests in `tests/integration/sync_tests.rs` to verify adapter behavior.

## Acceptance Criteria
- `cargo test -p openmacro-sync` passes.
- `cargo test --test sync_tests` passes (mocked or integration if feasible).
- The gRPC `SyncService` properly surfaces sync status and triggers sync runs using the active adapter.
- Conflicts correctly duplicate snippets appending `_conflict` to prevent data loss.

Please proceed with implementation. Update `docs/plans/2026-05-25-openmacro/PHASE-6.md` with your progress, decisions, and handoff notes when finished.
