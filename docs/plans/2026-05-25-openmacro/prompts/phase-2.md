You own Phase 2 of the OpenMacro project. Implement all four tasks below, then emit the EXTERNAL RESPONSE block.

## Original User Request
Build a Windows text macro engine (OpenMacro) in Rust. Phase 2 adds the keyboard monitor and text injection layer to the core crate.

## Phase
Implement RawInput keyboard listener, rolling-buffer trigger matcher, clipboard + keypress text injection, and wire them into a tokio pipeline with a hardcoded test trigger.

## Tasks

- task-1: Implement RawInput keyboard listener (`crates/openmacro-core/src/keyboard/rawinput.rs`) — creates a hidden Win32 message window, registers for `WM_INPUT`, captures `RI_KEY_MAKE` events, sends `char` values over a tokio mpsc channel, cleans up on drop.
- task-2: Build the rolling-buffer trigger matcher (`crates/openmacro-core/src/keyboard/matcher.rs`) — maintains last N chars (default 64), matches against registered `(trigger, expansion)` pairs, handles backspace, returns the matched expansion string.
- task-3: Implement text injection (`crates/openmacro-core/src/inject/clipboard.rs` and `crates/openmacro-core/src/inject/keypress.rs`) — clipboard injection saves clipboard → sets text → Ctrl+V → restores clipboard; keypress injection uses `SendInput`; both live behind a shared `Injector` trait.
- task-4: Wire the pipeline in `crates/openmacro-core/src/lib.rs` — `pub fn run_engine()` starts a tokio task that drives RawInput listener → matcher → backspace-delete trigger chars → inject expansion; hardcoded test trigger `;test` → `Hello, OpenMacro!`; register `openmacro-core` unit tests.

## Context

Workspace root: `F:/projects/OpenMacro`
Plan dir (absolute): `F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro`

Current `crates/openmacro-core/Cargo.toml` already has these workspace deps available:
```
tokio, arboard, windows (Win32_UI_Input, Win32_UI_WindowsAndMessaging, Win32_Foundation, Win32_System_LibraryLoader), anyhow, thiserror
```

Current `crates/openmacro-core/src/lib.rs` stubs (all mods commented out):
```rust
// pub mod keyboard;
// pub mod engine;
// pub mod dsl;
// pub mod lua;
// pub mod store;
// pub mod inject;
```

Windows crate features already enabled in workspace `Cargo.toml`:
```toml
windows = { version = "0.58", features = [
    "Win32_UI_Input",
    "Win32_UI_WindowsAndMessaging",
    "Win32_Foundation",
    "Win32_System_LibraryLoader",
] }
```
You will likely also need `Win32_UI_Input_KeyboardAndMouse` and `Win32_System_Threading` — add them to the workspace Cargo.toml windows features list.

For `arboard`: use `arboard::Clipboard` for save/restore clipboard.
For `SendInput`: use `windows::Win32::UI::Input::KeyboardAndMouse::SendInput`.
For RawInput: `RegisterRawInputDevices`, `GetRawInputData`, message loop via `CreateWindowExW` + `GetMessageW` + `DispatchMessageW`.

## Files

- `F:/projects/OpenMacro/Cargo.toml` (edit: add missing windows features)
- `F:/projects/OpenMacro/crates/openmacro-core/Cargo.toml` (edit if needed)
- `F:/projects/OpenMacro/crates/openmacro-core/src/lib.rs` (edit: uncomment keyboard + inject mods, add run_engine)
- `F:/projects/OpenMacro/crates/openmacro-core/src/keyboard/mod.rs` (create)
- `F:/projects/OpenMacro/crates/openmacro-core/src/keyboard/rawinput.rs` (create)
- `F:/projects/OpenMacro/crates/openmacro-core/src/keyboard/matcher.rs` (create)
- `F:/projects/OpenMacro/crates/openmacro-core/src/inject/mod.rs` (create)
- `F:/projects/OpenMacro/crates/openmacro-core/src/inject/clipboard.rs` (create)
- `F:/projects/OpenMacro/crates/openmacro-core/src/inject/keypress.rs` (create)

## Done When
- `cargo check --workspace` passes (no errors)
- `cargo test -p openmacro-core` passes (unit tests for matcher + injector stubs)
- Trigger matcher unit test: registering `;test` and feeding `;test` chars one-by-one returns `Some("Hello, OpenMacro!")`
- Backspace unit test: feeding `a`, `b`, `backspace`, `c` leaves buffer as `ac`

## Rules
- Edit files directly with your write tools; on-disk files are the source of truth.
- Do not duplicate file content in the response.
- Do not redesign the phase or produce a reference prototype.
- If anything is unclear, list it under CLARIFICATIONS NEEDED and stop.
- Context excerpts are reference only — never pre-write new file contents in the prompt.
- Windows-only: RawInput code should be `#[cfg(target_os = "windows")]` gated where appropriate.

## Per-Task Workflow (required)
For each task in order:
  1. Implement the task.
  2. `git add` only files you touched for this task and commit with message
     `phase-2.task-<M>: <one-line subject>`. Capture the commit hash.
  3. Write `F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro/notes/phase-2.task-<M>.md` (decision note)
     with sections: Decisions made (not in spec), Spec deviations, Tradeoffs accepted, Assumptions, Follow-ups for human. Use `- none` for empty sections.
  4. Append this task's row to `## COMMITS` in your response.

## After All Tasks
- Write `F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro/responses/phase-2.md` containing the full `# EXTERNAL RESPONSE` block.
- Emit the completion line as the final line of your reply.

## Report Format

```
# EXTERNAL RESPONSE

## META
- Phase: 2
- Owner: codex
- SessionID: <your current session id>
- Started: <ISO8601>
- Finished: <ISO8601>
- Plan dir: F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro

## SUMMARY
[one sentence]

## FILES MODIFIED
| Action  | Path | Change |
|---------|------|--------|

## COMMITS
- phase-2.task-1: <hash>  <subject>
- phase-2.task-2: <hash>  <subject>
- phase-2.task-3: <hash>  <subject>
- phase-2.task-4: <hash>  <subject>

## NOTES
- F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro/notes/phase-2.task-1.md
- F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro/notes/phase-2.task-2.md
- F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro/notes/phase-2.task-3.md
- F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro/notes/phase-2.task-4.md

## SPEC COMPLIANCE
- Meets Spec? YES | WITH_DEBT | NO
- Explanation: [one line]

## CLARIFICATIONS NEEDED
None

## NEXT
TASK_COMPLETE
```

---
Phase 2 completed. Response file: F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro/responses/phase-2.md.
