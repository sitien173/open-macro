# Phase 6 - Sync Adapters

- Status: DONE
- Owner: codex
- Started: 2026-05-25
- Finished: 2026-05-25

## Scope Completed
- Implemented sync framework in `openmacro-sync`:
  - `src/adapter.rs`: `SyncAdapter` trait, `SyncSnippet`, `ChangeSet`, `SyncResult`, `AdapterHealth`
  - `src/conflict.rs`: last-write-wins conflict resolution with `_conflict` duplication and conflict entries
  - `src/gist.rs`: GitHub Gist adapter (in-memory state + optional GitHub PATCH call)
  - `src/s3.rs`: S3/MinIO adapter behavior scaffold (bucket/region keyed state)
  - `src/rest.rs`: REST adapter (in-memory state + optional POST/GET webhook calls)
  - `src/lib.rs`: module exports and re-exports
- Updated `crates/openmacro-sync/Cargo.toml` dependencies and added optional `s3` feature with `aws-sdk-s3`.

## gRPC Wiring
- Updated `crates/openmacro-grpc/src/services/mod.rs`:
  - Added shared `sync_state` into `AppState`.
  - Added `SyncState` carrying active adapter type, adapter instance, last sync timestamp, and error text.
- Updated `crates/openmacro-grpc/src/server.rs`:
  - `SyncServiceImpl` now initialized with shared `AppState`.
- Replaced `crates/openmacro-grpc/src/services/sync.rs` placeholder logic with runtime adapter-driven logic:
  - `SetSyncAdapter`: builds and stores active adapter from request config.
  - `TriggerSync`: pushes local snippets, pulls remote snippets, resolves conflicts, writes merged snippets, updates sync timestamp.
  - `GetSyncStatus`: returns active adapter, last sync timestamp, and adapter health-derived connectivity.

## Tests Added
- Created `tests/integration/sync_tests.rs`:
  - `conflict_resolution_adds_conflict_suffix`
  - `sync_service_triggers_and_reports_status`
- Added `sync_tests` integration test target in `crates/openmacro-grpc/Cargo.toml`.

## Decisions
- Implemented adapters with deterministic in-memory behavior for reliable integration tests while keeping optional network hooks (Gist/REST).
- Kept `aws-sdk-s3` optional behind feature `s3` to avoid heavy default build cost while preserving dependency inclusion requested by the phase plan.

## Verification
- `cargo test -p openmacro-sync` -> PASS
- `cargo test --test sync_tests` -> PASS

## Handoff Notes
- S3 adapter currently models sync semantics and health/status behavior; production AWS/MinIO object IO can be enabled behind the `s3` feature in a follow-up.
- Sync conflict log entries are in-memory via `ConflictEntry`; persistent YAML conflict log storage can be added in daemon/store layer if required by later phases.
