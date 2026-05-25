# Phase 7: Daemon Assembly & Polish

You are responsible for executing the backend/infrastructure portion of **Phase 7**.

## Context
OpenMacro is a Windows-native text macro engine built with Rust and Tauri.
Your task is to implement the daemon application that runs in the background, ties all the components together, and handles system integration.

## Detailed Tasks
1. Read the overarching `docs/plans/2026-05-25-openmacro/PLAN.md` (Phase 7) and `docs/plans/2026-05-25-openmacro-design.md`.
2. Implement `crates/openmacro-daemon/src/config.rs`:
   - Use `serde` and `toml` to parse `~/.openmacro/config.toml` (create default if missing).
   - Config should include gRPC port (default 50051), sync interval (default 5min), and auto-start flag.
3. Implement `crates/openmacro-daemon/src/autostart.rs`:
   - Use the `winreg` crate to add/remove the binary path to `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` based on the config.
4. Implement `crates/openmacro-daemon/src/logging.rs`:
   - Set up `tracing-subscriber` to write logs to `~/.openmacro/logs/` with daily rotation (use `tracing-appender`).
5. Wire everything in `crates/openmacro-daemon/src/main.rs`:
   - Add CLI parsing with `clap` (flags: `--port`, `--config`, `--verbose`).
   - Start the SQLite store, Keyboard monitor, gRPC server, and a tokio loop for the sync scheduler.
   - Implement graceful shutdown handling on `Ctrl+C`.
6. Write integration tests in `tests/integration/e2e_tests.rs`:
   - Start the daemon process.
   - Create a snippet via the Rust SDK.
   - Assert the snippet is saved successfully.

## Acceptance Criteria
- `cargo build --release -p openmacro-daemon` succeeds and produces a binary under 15MB.
- `cargo test --test e2e_tests` passes.
- Daemon shuts down gracefully on Ctrl+C without leaking the RawInput handle.

Please proceed with implementation. Update `docs/plans/2026-05-25-openmacro/PHASE-7.md` with your progress and decisions when finished.
