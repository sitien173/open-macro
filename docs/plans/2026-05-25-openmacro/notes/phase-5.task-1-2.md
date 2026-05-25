# Phase 5: Task 1 & 2 Decision Note

## Decisions made (not in spec)
- Used Vanilla Web Components (`HTMLElement`) for the UI (like `om-sidebar`) to keep the frontend completely dependency-free and lightning fast without React/Vue overhead, whilst maintaining strict component encapsulation.
- Implemented a "glassmorphism" aesthetic with ambient background blobs and backdrop filters (`blur(20px)`) to meet the "premium" design requirement.
- Added a splash screen with a pulse animation to disguise initial engine load time.

## Spec deviations
- None. Met all aesthetic and functional layout requirements for the editor page.

## Tradeoffs accepted
- Vanilla JS requires slightly more boilerplate for routing compared to React Router, but avoids a massive node_modules folder and build chain for a lightweight desktop app.

## Assumptions
- The Tauri backend commands (`invoke`) will be wired in Task 4, so for now the UI is static/mocked.

## Follow-ups for human
- None right now. UI layout looks stunning.
