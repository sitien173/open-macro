# OpenMacro — Implementation Plan

> **Design Doc:** [2026-05-25-openmacro-design.md](file:///F:/projects/OpenMacro/docs/plans/2026-05-25-openmacro-design.md)
> **Created:** 2026-05-25
> **Status:** ACTIVE

---

## Phase 1: Workspace Scaffolding & Core Skeleton

**Owner:** `claude`

**Goal:** Set up the Rust workspace, Tauri app shell, SDK project stubs, and protobuf definitions. Everything compiles with empty implementations.

**Files:**
- Create: `Cargo.toml` (workspace root)
- Create: `LICENSE-MIT`, `LICENSE-APACHE`
- Create: `crates/openmacro-core/Cargo.toml`, `crates/openmacro-core/src/lib.rs`
- Create: `crates/openmacro-grpc/Cargo.toml`, `crates/openmacro-grpc/src/lib.rs`
- Create: `crates/openmacro-grpc/proto/openmacro.v1.proto`
- Create: `crates/openmacro-sync/Cargo.toml`, `crates/openmacro-sync/src/lib.rs`
- Create: `crates/openmacro-daemon/Cargo.toml`, `crates/openmacro-daemon/src/main.rs`
- Create: `app/src-tauri/Cargo.toml`, `app/src-tauri/src/main.rs`, `app/src-tauri/tauri.conf.json`
- Create: `app/src/index.html`, `app/src/index.css`, `app/src/app.js`
- Create: `sdks/rust/Cargo.toml`, `sdks/rust/src/lib.rs`
- Create: `sdks/typescript/package.json`, `sdks/typescript/tsconfig.json`, `sdks/typescript/src/index.ts`
- Create: `sdks/csharp/OpenMacro.Sdk.csproj`, `sdks/csharp/src/OpenMacroClient.cs`
- Create: `README.md`

**Tasks:**
1. Initialize Cargo workspace with all crate members and shared dependency versions.
2. Write the complete `.proto` file with all service and message definitions from the design doc.
3. Scaffold Tauri app with minimal HTML shell and `tauri.conf.json`.
4. Create SDK project stubs (Rust crate, TypeScript npm package, C# project) with empty entrypoints.

**Acceptance Criteria:**
- `cargo build --workspace` succeeds (excluding Tauri — requires separate build)
- `.proto` file parses without errors via `protoc --lint_out=.`
- `sdks/typescript`: `npx tsc --noEmit` passes
- `sdks/csharp`: `dotnet build` passes

**Reviewer Checklist:**
- Workspace dependency versions are centralized in root `Cargo.toml`
- Proto file matches the design doc schema exactly
- All crate names follow `openmacro-*` convention
- Dual license headers present in all root files

**Integration Checks:**
- `cargo check --workspace`
- `cd sdks/typescript && npx tsc --noEmit`
- `cd sdks/csharp && dotnet build`

---

## Phase 2: Core Engine — Keyboard Monitor & Text Injection

**Owner:** `codex`

**Goal:** Implement the Windows RawInput keyboard monitor, trigger matcher (rolling buffer), and text injection (clipboard paste + key simulation). A trigger typed in any app expands to hardcoded text.

**Files:**
- Create: `crates/openmacro-core/src/keyboard/mod.rs`
- Create: `crates/openmacro-core/src/keyboard/rawinput.rs` — RawInput API via `windows` crate
- Create: `crates/openmacro-core/src/keyboard/matcher.rs` — rolling buffer trigger detection
- Create: `crates/openmacro-core/src/inject/mod.rs`
- Create: `crates/openmacro-core/src/inject/clipboard.rs` — clipboard-based injection
- Create: `crates/openmacro-core/src/inject/keypress.rs` — SendInput-based injection
- Modify: `crates/openmacro-core/src/lib.rs` — re-export modules
- Modify: `crates/openmacro-core/Cargo.toml` — add `windows`, `arboard`, `tokio` deps

**Tasks:**
1. Implement RawInput keyboard listener that captures keystrokes globally via a hidden message window.
2. Build the rolling buffer trigger matcher — maintains last N characters, matches against registered triggers.
3. Implement clipboard injection (save clipboard → set text → Ctrl+V → restore clipboard) and keypress injection via `SendInput`.
4. Wire keyboard monitor → matcher → injector pipeline in a tokio task, with a hardcoded test trigger.

**Acceptance Criteria:**
- Typing `;test` in Notepad expands to `Hello, OpenMacro!`
- Clipboard contents are restored after expansion
- Backspace correctly removes the trigger characters before injecting
- No keystrokes are dropped during normal typing

**Reviewer Checklist:**
- RawInput handle is properly cleaned up on drop
- Rolling buffer has a configurable max length (default 64 chars)
- Clipboard save/restore is atomic (no race conditions)
- `SendInput` permissions are handled (UAC elevation not required)

**Integration Checks:**
- `cargo test -p openmacro-core`
- Manual test: type `;test` in Notepad → expansion appears

---

## Phase 3: Snippet Store & DSL Parser

**Owner:** `codex`

**Goal:** Implement SQLite snippet storage (CRUD), YAML import/export, and the DSL parser that compiles templates to Lua. Variables (`{date}`, `{clipboard}`, etc.) resolve correctly.

**Files:**
- Create: `crates/openmacro-core/src/store/mod.rs`
- Create: `crates/openmacro-core/src/store/db.rs` — SQLite schema + CRUD
- Create: `crates/openmacro-core/src/store/yaml.rs` — YAML import/export
- Create: `crates/openmacro-core/src/store/models.rs` — Snippet, Group, FormField structs
- Create: `crates/openmacro-core/src/dsl/mod.rs`
- Create: `crates/openmacro-core/src/dsl/parser.rs` — `nom`-based DSL parser
- Create: `crates/openmacro-core/src/dsl/compiler.rs` — DSL AST → Lua code generator
- Create: `crates/openmacro-core/src/dsl/ast.rs` — DSL AST node types
- Create: `crates/openmacro-core/src/lua/mod.rs`
- Create: `crates/openmacro-core/src/lua/sandbox.rs` — mlua sandbox with `ctx` API
- Create: `crates/openmacro-core/src/lua/ctx.rs` — `ctx.*` function implementations
- Create: `crates/openmacro-core/src/engine/mod.rs`
- Create: `crates/openmacro-core/src/engine/pipeline.rs` — full expansion pipeline
- Modify: `crates/openmacro-core/Cargo.toml` — add `rusqlite`, `nom`, `mlua`, `serde_yaml`, `chrono`, `uuid`

**Tasks:**
1. Define SQLite schema (snippets, groups tables), implement CRUD operations, and YAML round-trip serialization.
2. Build the `nom` DSL parser: variables, form fields, conditionals (`{if}/{else}/{/if}`), loops (`{repeat}`), computed (`{calc}`, `{upper}`, etc.), nesting.
3. Implement the Lua compiler that converts DSL AST nodes to Lua `render(ctx)` functions, plus raw Lua mode passthrough.
4. Build the `mlua` sandbox with the `ctx` API (date, time, clipboard, form, upper, lower, trim, calc, random, uuid, json), enforce execution (100ms) and memory (1MB) limits.

**Acceptance Criteria:**
- Snippets can be created, read, updated, deleted in SQLite
- YAML export → import round-trips without data loss
- DSL template `Hello {form:name}, today is {date}. {if:form:urgent?}URGENT{/if}` compiles to valid Lua
- Compiled Lua executes in sandbox and produces correct output
- `{clipboard}`, `{date:format=YYYY-MM-DD}`, `{upper:text}` all resolve correctly
- Sandbox blocks `io.*`, `os.*`, `require`, enforces time/memory limits

**Reviewer Checklist:**
- SQLite migrations are versioned
- DSL parser produces meaningful error messages with line numbers on invalid input
- Lua sandbox cannot escape (no `io`, `os`, `debug`, `loadfile`, `require`)
- Form field values are properly escaped before Lua injection
- All `ctx.*` functions handle nil/missing values gracefully

**Integration Checks:**
- `cargo test -p openmacro-core -- --test-threads=1` (SQLite tests need serial)
- Manual: create snippet via store API, type trigger, see expanded output with dynamic variables

---

## Phase 4: gRPC Server & SDK Clients

**Owner:** `codex`

**Goal:** Implement the gRPC server (tonic) exposing all services, and build the three SDK clients that connect to it. All CRUD and expansion operations work end-to-end via SDK.

**Files:**
- Modify: `crates/openmacro-grpc/proto/openmacro.v1.proto` — finalize all request/response messages
- Create: `crates/openmacro-grpc/src/server.rs` — tonic service implementations
- Create: `crates/openmacro-grpc/src/services/snippets.rs`
- Create: `crates/openmacro-grpc/src/services/groups.rs`
- Create: `crates/openmacro-grpc/src/services/expansions.rs`
- Create: `crates/openmacro-grpc/src/services/sync.rs`
- Create: `crates/openmacro-grpc/src/services/engine.rs`
- Create: `crates/openmacro-grpc/build.rs` — tonic-build proto compilation
- Modify: `sdks/rust/src/lib.rs` — full Rust SDK client implementation
- Create: `sdks/rust/src/client.rs`, `sdks/rust/src/snippets.rs`, `sdks/rust/src/expansions.rs`
- Modify: `sdks/typescript/src/index.ts` — full TypeScript SDK
- Create: `sdks/typescript/src/client.ts`, `sdks/typescript/src/snippets.ts`, `sdks/typescript/src/expansions.ts`
- Modify: `sdks/csharp/src/OpenMacroClient.cs` — full C# SDK
- Create: `sdks/csharp/src/SnippetService.cs`, `sdks/csharp/src/ExpansionService.cs`
- Create: `tests/integration/grpc_tests.rs`

**Tasks:**
1. Implement all five gRPC services (Snippet, Group, Expansion, Sync, Engine) using `tonic`, wired to the core engine from Phase 3.
2. Build the Rust SDK client with builder-pattern API, including `WatchExpansions` streaming.
3. Generate TypeScript and C# gRPC clients from the proto file, add ergonomic wrappers matching the design doc API examples.
4. Write integration tests: create snippet via SDK → trigger expansion → verify `WatchExpansions` event received.

**Acceptance Criteria:**
- Rust SDK: `client.snippets().create().trigger(";test").send().await` creates a snippet
- TypeScript SDK: `client.snippets.list()` returns snippets from the running daemon
- C# SDK: `client.Snippets.CreateAsync(req)` round-trips correctly
- `WatchExpansions` stream delivers events within 100ms of expansion
- `Engine.Pause()` / `Engine.Resume()` controls the keyboard monitor

**Reviewer Checklist:**
- Proto file has proper field numbering (no gaps/reuse)
- SDK error types are idiomatic per language (Rust `Result`, TS `Promise rejection`, C# `Exception`)
- Streaming reconnection is handled in all SDKs
- gRPC reflection is enabled for debugging (`grpcurl`)

**Integration Checks:**
- `cargo test -p openmacro-grpc --test integration`
- `cd sdks/rust && cargo test`
- `cd sdks/typescript && npm test`
- `cd sdks/csharp && dotnet test`

---

## Phase 5: Tauri Desktop GUI

**Owner:** `gemini`

**Goal:** Build the Tauri desktop application with a polished, modern UI: snippet editor, group management, settings page, form popup, and system tray. Communicates with the daemon via Tauri commands.

**Files:**
- Modify: `app/src-tauri/src/main.rs` — Tauri commands wrapping core engine
- Modify: `app/src-tauri/tauri.conf.json` — window config, system tray, permissions
- Modify: `app/src/index.html` — app shell with navigation
- Modify: `app/src/index.css` — full design system (dark mode, glassmorphism, tokens)
- Modify: `app/src/app.js` — router, state management, Tauri IPC
- Create: `app/src/pages/editor.js` — snippet editor with DSL syntax highlighting
- Create: `app/src/pages/groups.js` — group list with enable/disable toggles
- Create: `app/src/pages/settings.js` — sync config, engine settings, hotkeys
- Create: `app/src/pages/forms.js` — form popup renderer (text, dropdown, toggle, date)
- Create: `app/src/components/sidebar.js` — navigation sidebar
- Create: `app/src/components/snippet-card.js` — snippet list item
- Create: `app/src/components/search.js` — global snippet search
- Create: `app/src/components/toast.js` — notification toasts

**Tasks:**
1. Design and implement the CSS design system: dark theme, color tokens, typography (Inter font), glassmorphism panels, micro-animations, responsive layout.
2. Build the snippet editor page: create/edit snippets with DSL template editor (syntax-highlighted textarea), form field builder, content type selector, trigger input with validation.
3. Build the group management page and settings page (sync adapter config, engine controls, hotkey customization), and the system tray icon with pause/resume/quit.
4. Build the form popup: a floating window that appears on trigger, renders form fields dynamically, submits values back to the engine, and injects the result.

**Acceptance Criteria:**
- App launches from system tray, main window opens on tray icon click
- Snippets can be created, edited, deleted, searched through the GUI
- Groups can be created, toggled on/off, deleted
- Form popup appears when expanding a snippet with form fields
- Settings page allows configuring sync adapter credentials
- UI is dark-themed, visually polished, with smooth transitions
- Tray icon shows pause/resume state

**Reviewer Checklist:**
- All interactive elements have unique IDs for testing
- No placeholder images — real icons/assets used
- Keyboard navigation works for all forms
- Form popup positions correctly near cursor
- System tray menu items are functional

**Integration Checks:**
- `cd app && cargo tauri dev` — app launches, all pages render
- Manual: create snippet via GUI → type trigger → text expands
- Manual: trigger snippet with form → popup appears → fill → expansion correct

---

## Phase 6: Sync Adapters

**Owner:** `codex`

**Goal:** Implement the three sync adapters (GitHub Gist, S3, REST API) with the `SyncAdapter` trait, conflict resolution, and wire them into the gRPC `SyncService`.

**Files:**
- Modify: `crates/openmacro-sync/src/lib.rs` — re-export adapter trait + implementations
- Create: `crates/openmacro-sync/src/adapter.rs` — `SyncAdapter` trait, `ChangeSet`, `SyncResult`
- Create: `crates/openmacro-sync/src/conflict.rs` — last-write-wins + conflict log
- Create: `crates/openmacro-sync/src/gist.rs` — GitHub Gist adapter (groups as Gists, snippets as YAML files)
- Create: `crates/openmacro-sync/src/s3.rs` — S3 adapter (bucket + group prefix paths)
- Create: `crates/openmacro-sync/src/rest.rs` — REST API adapter (generic webhook)
- Modify: `crates/openmacro-sync/Cargo.toml` — add `reqwest`, `aws-sdk-s3`, `serde_json`
- Modify: `crates/openmacro-grpc/src/services/sync.rs` — wire adapters to gRPC SyncService
- Create: `tests/integration/sync_tests.rs`

**Tasks:**
1. Define the `SyncAdapter` trait, `ChangeSet` (added/modified/deleted snippets), `SyncResult`, and the conflict resolution module.
2. Implement the GitHub Gist adapter: each group maps to a Gist, each snippet is a YAML file within the Gist. Push/pull with change detection via Gist revision.
3. Implement the S3 adapter (single bucket, `groups/{group_id}/{snippet_id}.yaml` key paths) and the REST API adapter (POST push, GET pull to user-defined endpoint).
4. Wire adapters into the daemon: schedule periodic sync, expose via gRPC `SyncService`, surface sync status in Tauri GUI settings.

**Acceptance Criteria:**
- GitHub Gist adapter: push 5 snippets → pull on fresh install → all 5 appear
- S3 adapter: round-trip works against MinIO (local S3-compatible)
- REST adapter: push/pull against a mock HTTP server
- Conflict: edit same snippet on two machines → both versions preserved (one with `_conflict` suffix)
- `SyncService.GetSyncStatus` returns last sync time and adapter health

**Reviewer Checklist:**
- Gist adapter handles GitHub API rate limits gracefully
- S3 adapter works with both AWS S3 and S3-compatible (MinIO, Cloudflare R2)
- REST adapter doesn't leak auth tokens in logs
- Conflict log is human-readable (stored as YAML)
- Network errors don't corrupt local SQLite state

**Integration Checks:**
- `cargo test -p openmacro-sync`
- `cargo test --test sync_tests` (integration, needs GitHub PAT / MinIO)

---

## Phase 7: Daemon Assembly, Polish & Release

**Owner:** `claude`

**Goal:** Wire all components into the `openmacro-daemon` binary, add CLI flags, startup/shutdown lifecycle, auto-start on Windows login, error logging, and prepare for release (README, docs, CI).

**Files:**
- Modify: `crates/openmacro-daemon/src/main.rs` — full daemon: start engine, gRPC server, sync scheduler
- Create: `crates/openmacro-daemon/src/config.rs` — config file loading (`~/.openmacro/config.toml`)
- Create: `crates/openmacro-daemon/src/logging.rs` — structured logging with `tracing`
- Create: `crates/openmacro-daemon/src/autostart.rs` — Windows registry auto-start
- Modify: `README.md` — full project README with badges, install instructions, SDK quickstart
- Create: `docs/sdk-guide.md` — SDK getting started guide
- Create: `docs/dsl-reference.md` — full DSL syntax reference
- Create: `.github/workflows/ci.yml` — CI: build, test, lint (if using GitHub)
- Create: `tests/integration/e2e_tests.rs` — full end-to-end tests

**Tasks:**
1. Wire daemon main: parse CLI args (`--port`, `--config`, `--verbose`), load config, init SQLite, start keyboard monitor, start gRPC server, start sync scheduler.
2. Implement graceful shutdown (Ctrl+C handler, cleanup RawInput, flush SQLite, stop gRPC), auto-start via Windows Registry (`HKCU\Software\Microsoft\Windows\CurrentVersion\Run`), and structured logging via `tracing` + `tracing-subscriber`.
3. Write end-to-end tests: daemon starts → SDK creates snippet → type trigger → expansion detected via `WatchExpansions` → sync round-trips via Gist adapter.
4. Write README, SDK guide, DSL reference docs, and CI workflow.

**Acceptance Criteria:**
- `openmacro-daemon --port 50051` starts the daemon, gRPC server responds to health checks
- `openmacro-daemon` auto-starts on Windows login (opt-in via settings)
- Ctrl+C shuts down cleanly (no zombie processes, no leaked handles)
- Logs are written to `~/.openmacro/logs/` with rotation
- README includes: install, quickstart, SDK examples, DSL reference link
- All e2e tests pass

**Reviewer Checklist:**
- Config file has sensible defaults (port 50051, sync interval 5min, log level info)
- Auto-start registry key is cleaned up on uninstall
- No panics on missing config file (create defaults)
- Logs don't contain sensitive data (no PAT tokens, no clipboard contents)

**Integration Checks:**
- `cargo build --release -p openmacro-daemon`
- `cargo test --test e2e_tests`
- Binary size < 15MB
- Memory usage < 30MB idle (check via Task Manager)

---

## Dependency Graph

```
Phase 1 (Scaffold)
    │
    ▼
Phase 2 (Keyboard + Injection)
    │
    ▼
Phase 3 (Store + DSL + Lua) ──────┐
    │                              │
    ▼                              ▼
Phase 4 (gRPC + SDKs)       Phase 5 (Tauri GUI)
    │                              │
    ▼                              │
Phase 6 (Sync Adapters)           │
    │                              │
    └──────────┬───────────────────┘
               ▼
         Phase 7 (Assembly + Release)
```

> **Note:** Phase 4 and Phase 5 can run in parallel after Phase 3 completes.
