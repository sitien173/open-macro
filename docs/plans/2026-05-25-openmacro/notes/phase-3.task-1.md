# phase-3.task-1

## Decisions made (not in spec)
- Stored `form_fields` in SQLite as JSON text (`form_fields_json`) to keep schema stable while allowing structured fields.

## Spec deviations
- none

## Tradeoffs accepted
- `SnippetStore` currently exposes in-memory open path for tests; file-backed open can be added later if needed.

## Assumptions
- Unique `trigger` per snippet is desired for deterministic expansion lookup.

## Follow-ups for human
- Consider adding DB migration versioning once schema evolution starts.
