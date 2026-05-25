# phase-3.task-4

## Decisions made (not in spec)
- Used `mlua::Lua::set_memory_limit(1MB)` and instruction hooks (`every_nth_instruction`) to enforce runtime constraints.
- Implemented sandbox boundary with `mlua::Result` internally and mapped errors at the engine boundary.

## Spec deviations
- none

## Tradeoffs accepted
- `calc` helper currently supports additive form (`a+b`) for deterministic safe evaluation.

## Assumptions
- Blocking `io`, `os`, `package`, `debug`, `require`, `dofile`, and `loadfile` is sufficient for this phase's sandbox safety target.

## Follow-ups for human
- Expand `calc` parser and expression safety rules if richer arithmetic is needed.
