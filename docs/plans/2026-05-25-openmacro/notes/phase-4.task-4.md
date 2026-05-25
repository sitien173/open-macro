# Phase 4 Task 4 Decision Note

Added a gRPC integration test that spins up the tonic server, uses the Rust SDK to create a snippet, triggers expansion, and validates the WatchExpansions stream event.

## Decisions
- Registered a dedicated integration test target in `openmacro-grpc` pointing to `tests/integration/grpc_tests.rs`.
- Used an ephemeral localhost port and SDK connect retry loop for deterministic startup.
- Asserted both trigger response and streamed event payload values.

## Verification
- `rtk cargo test -p openmacro-grpc --test integration` passed.
