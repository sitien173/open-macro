# phase-3.task-3

## Decisions made (not in spec)
- Added raw Lua passthrough marker `--!lua\n` to distinguish direct Lua snippets from DSL templates.

## Spec deviations
- none

## Tradeoffs accepted
- Compiler emits straightforward Lua string-building code (`table.insert` + `table.concat`) rather than pre-optimizing adjacent text nodes.

## Assumptions
- `ctx` exposes `get`, `form`, `truthy`, and computed helpers required by compiled templates.

## Follow-ups for human
- Decide whether raw-Lua marker should be configurable or remain fixed.
