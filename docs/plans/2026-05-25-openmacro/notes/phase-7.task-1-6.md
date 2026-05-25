# Phase 7: Daemon Assembly

## Decisions Made
- **Configuration Parsing:** Used `serde` and `toml` to parse `~/.openmacro/config.toml`, falling back to sensible defaults (`port 50051`, `sync_interval 300`, `auto_start false`).
- **Windows Registry:** Integrated `winreg` to register the daemon in `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` when auto-start is enabled.
- **Logging:** Wired `tracing-subscriber` and `tracing-appender` for daily log rotation in the `~/.openmacro/logs/` directory.
- **Graceful Shutdown:** Configured the gRPC server to accept a shutdown signal via a tokio channel, cleanly flushing operations when `Ctrl+C` is caught.

## Spec Deviations
- None. 

## Tradeoffs
- Relying on the Windows Registry for auto-start is a Windows-specific mechanism, which prevents the daemon from being cross-platform. This tradeoff is acceptable given OpenMacro's current Windows-native mandate.

## Assumptions
- We assume `openmacro-daemon` runs with sufficient user privileges to write to `HKCU` (which does not require UAC elevation, so this is safe).

## Follow-ups
- Awaiting validation tests since the initial test run failed due to disk space exhaustion. Orchestrator will clear space and run `e2e_tests`.
