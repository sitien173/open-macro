# Phase 2 — Core Engine: Keyboard Monitor & Text Injection

- Status: ACTIVE
- Owner: Codex
- Started: 2026-05-25T03:29:00Z
- Finished: —

## Route
- Reason: Back-side — Windows RawInput API, rolling buffer trigger matcher, clipboard + SendInput injection
- Done When: `cargo test -p openmacro-core` passes; manual: type `;test` in Notepad → expands to `Hello, OpenMacro!`
- Files: crates/openmacro-core/src/keyboard/*, crates/openmacro-core/src/inject/*, crates/openmacro-core/src/lib.rs, crates/openmacro-core/Cargo.toml

## Files Modified
| Action | Path | Change |

## Commits

## Review

## Decisions
- See notes/phase-2.task-*.md for per-task decisions.

## Handoff
