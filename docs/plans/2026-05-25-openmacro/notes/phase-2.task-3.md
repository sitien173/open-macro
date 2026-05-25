# phase-2.task-3

## Decisions made (not in spec)
- Extended keypress injector with `send_backspace(count)` so pipeline can erase matched trigger characters via `SendInput`.
- `ClipboardInjector` restores previous clipboard text only when prior text retrieval succeeded.

## Spec deviations
- none

## Tradeoffs accepted
- Clipboard binary/non-text formats are not restored in this phase; only text content is handled.

## Assumptions
- Phase validation focuses on text expansion behavior; preserving non-text clipboard formats is deferred.

## Follow-ups for human
- Add richer clipboard snapshot/restore support (formats beyond text) if required.