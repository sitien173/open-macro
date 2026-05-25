# phase-2.task-1

## Decisions made (not in spec)
- Implemented a dedicated listener thread with hidden Win32 window and message loop so `RawInputListener::start` returns immediately while processing `WM_INPUT` asynchronously.
- Mapped a limited virtual-key subset (letters, digits, semicolon, backspace, common punctuation) to `char` for trigger matching focus.

## Spec deviations
- none

## Tradeoffs accepted
- Used minimal virtual-key to char translation rather than full keyboard layout-aware translation to keep scope bounded for phase trigger testing.

## Assumptions
- Trigger detection in this phase only needs ASCII-like keys used by the hardcoded `;test` trigger.

## Follow-ups for human
- Consider replacing virtual-key conversion with layout-aware translation via `ToUnicodeEx` for full keyboard support.