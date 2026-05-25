# Phase 4 Task 2 Decision Note

Implemented Rust SDK service clients over gRPC with a builder pattern and expansion watch streaming API.

## Decisions
- Reused generated protobuf/grpc types from `openmacro-grpc::proto` to avoid duplicate codegen.
- Exposed `Client::builder(...)` and `Client::connect(...)` for ergonomic construction.
- Added `WatchExpansions` wrapper with async `next()` for event consumption.

## Verification
- `cd sdks/rust && rtk cargo test` passed.
