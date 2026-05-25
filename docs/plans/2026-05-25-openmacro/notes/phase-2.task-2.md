# phase-2.task-2

## Decisions made (not in spec)
- Added `TriggerMatcher::pop_chars` helper for pipeline backspace/delete handling when a trigger fires.
- Exposed `buffer_string()` for deterministic unit-test assertions.

## Spec deviations
- none

## Tradeoffs accepted
- Trigger rules are evaluated in registration order; no explicit priority system was added in this phase.

## Assumptions
- Backspace is represented as `\u{8}` from the keyboard layer.

## Follow-ups for human
- Define deterministic precedence if overlapping triggers are expected.