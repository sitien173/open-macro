# Phase 5: Tauri Desktop GUI (React)

You are responsible for executing **Phase 5** of the OpenMacro implementation plan.

## Context
OpenMacro is a Windows-native text macro engine built with Rust and Tauri.
Your task is to build the Tauri frontend using a React prototype provided by the design team.

## Objective
Initialize a production-ready Vite + React setup in the `app/` directory and implement the frontend by porting the `openmacro_zip` prototype.

## Detailed Tasks
1. Read the overarching `PLAN.md` (specifically Phase 5) and the design doc (`2026-05-25-openmacro-design.md`).
2. Examine the design prototype in `docs/plans/openmacro_zip/openmacro/project/` (especially `OpenMacro.html`, `app.jsx`, and `styles.css`).
3. Delete the old Vanilla JS scaffold in `app/src/` (if any remains).
4. Initialize a new Vite + React project in the `app/` directory. Configure `tauri.conf.json` to use `http://localhost:5173` for dev and `dist` for build.
5. Port the CSS design system from the prototype into `index.css`.
6. Port the JSX components from the prototype into proper React modules in `app/src/components` and `app/src/pages`. Remove any prototype hacks like `window.*` globals or Babel standalone.
7. Implement the core screens: Library, Editor, Settings, and FormPopup.
8. Wire the frontend to invoke Tauri Rust backend commands.

## Acceptance Criteria
- `cd app && npm install && npm run dev` or `cargo tauri dev` boots the app.
- The UI matches the React prototype pixel-perfectly.
- The React code is clean, production-ready, and uses modern ES modules instead of globals.

Please proceed with implementation.
