# phase-2.task-4

## Decisions made (not in spec)
- Added `EngineHandle` wrapper so `run_engine()` can return both a live RawInput listener and the spawned tokio task without requiring `RawInputListener` to be `Send`.
- Pipeline uses `KeypressInjector::send_backspace` before clipboard injection to erase matched trigger text.

## Spec deviations
- none

## Tradeoffs accepted
- `run_engine()` currently exposes a concrete handle type instead of returning only a task handle, to guarantee listener lifetime.

## Assumptions
- Keeping the listener alive for the lifetime of `EngineHandle` satisfies the phase runtime behavior requirement.

## Follow-ups for human
- Define preferred public API shape for engine lifecycle control (start/stop/join) across future phases.