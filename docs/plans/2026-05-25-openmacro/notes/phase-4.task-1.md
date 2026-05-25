# Phase 4 Task 1 Decision Note

Implemented tonic gRPC server scaffolding with all five services and shared in-memory state for snippets/groups, plus broadcast-based expansion event streaming for WatchExpansions.

## Decisions
- Used `AppState` with `RwLock<HashMap<...>>` to provide deterministic CRUD behavior while core persistence is still minimal.
- Implemented `WatchExpansions` using `tokio::sync::broadcast` and `tokio_stream::wrappers::BroadcastStream` per spec requirement.
- Kept sync service behavior minimal but valid (status/trigger/adapter responses) so SDK and integration flow can run end-to-end.

## Verification
- `rtk cargo test -p openmacro-grpc` passed.
