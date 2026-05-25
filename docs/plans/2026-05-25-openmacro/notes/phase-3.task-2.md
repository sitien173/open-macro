# phase-3.task-2

## Decisions made (not in spec)
- Implemented recursive block parsing with explicit stop tokens (`{else}`, `{/if}`, `{/repeat}`) to support nested structures predictably.

## Spec deviations
- none

## Tradeoffs accepted
- Tag parsing uses a mixed approach: `nom` for braced tag extraction and recursive control-flow parsing in Rust for readability.

## Assumptions
- Function-style computed tags are represented as `{func:arg}` for `calc`, `upper`, `lower`, `trim`, `json`, `random`, `uuid`.

## Follow-ups for human
- Define final grammar edge-cases for escaping literal `{` and `}` in template text.
