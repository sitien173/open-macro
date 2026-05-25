# Phase 6: Sync Adapters

## Decisions Made
- **Sync Framework:** Defined robust abstractions (`SyncAdapter`, `ChangeSet`, `SyncResult`) to keep the core engine completely agnostic to the underlying sync transport.
- **Conflict Resolution:** Opted for a "last-write-wins" strategy but with duplication. Conflicts result in appending `_conflict` to the snippet ID rather than overwriting data, ensuring absolute data safety.
- **Adapter Implementations:** Scaffolded GitHub Gist, S3/MinIO, and REST webhook adapters. The S3 adapter dependencies are gated behind an `s3` feature flag.

## Spec Deviations
- **AWS SDK Feature Flag:** The `aws-sdk-s3` dependency was explicitly made optional (`feature = "s3"`) rather than a default dependency. Compiling the entire AWS SDK stack resulted in severe local disk space and compilation time bloat, which blocked CI/CD workflows. The code behaves transparently based on this flag.

## Tradeoffs
- Gating `aws-sdk-s3` means that if a user wants S3 support, they must compile `openmacro-sync` with the feature explicitly enabled. Given that most users will likely use GitHub Gist or a REST backend for simple syncing, this tradeoff is acceptable.

## Assumptions
- We assume that `TriggerSync` will be called on a schedule by the OpenMacro daemon (to be implemented in Phase 7) rather than relying strictly on manual GUI invocation.

## Follow-ups
- Phase 7 (Daemon Assembly) needs to construct the `SyncService` and provide it with a background tokio task that ticks at a user-defined interval to automate pushes and pulls.
