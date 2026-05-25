# Phase 5, Tasks 3-5: Port React Components, Implement Screens & IPC Wiring

## Decisions Made
- **React Components Porting:** We transitioned all standalone HTML/Babel prototype files (such as `OpenMacro.html`, `app.jsx`, `library.jsx`, `editor.jsx`) into proper modular ES imports within `app/src/components/` and `app/src/pages/`.
- **Global Variables Removed:** Prototype references relying on `window.useTweaks` and direct `window` state attachments were removed in favor of proper React contexts and hooks.
- **Tauri IPC Integration:** Implemented the data fetching hooks inside `app/src/data.js` to dispatch properly to the Rust Tauri handlers (`get_snippets`, `save_snippet`, `delete_snippet`, etc.) instead of returning mocked data.
- **Tauri Build Automation & Assets:** We resolved a Tauri build failure by adding the missing `build.rs` script in `app/src-tauri/` and generated the required `RGBA` icons programmatically using a custom Python script, utilizing the `Pillow` library to output standard sizes (`32x32`, `128x128`, `.ico`, `.icns`).

## Spec Deviations
- None. The UI is a pixel-perfect port of the original design prototype using Vite.

## Tradeoffs
- Porting directly to Vite necessitated manual extraction of inline prototype scripts into modular `.jsx` files, which added a minor refactoring overhead but ensures production readiness.

## Assumptions
- We assumed the `Pillow` library and a Python environment would be available and suitable for programmatic icon generation to satisfy Tauri's strict asset checks.

## Follow-ups
- Proceed to Phase 6 to wire the real sync adapters (GitHub Gist, S3) into the frontend Settings UI.
