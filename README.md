# OpenMacro

[![License](https://img.shields.io/badge/License-MIT%20OR%20Apache--2.0-blue.svg)](#license)

**OpenMacro** is an open-source, Windows-native text macro engine written in Rust. It expands triggers like `;sig` into dynamic text in any application, with a developer-first gRPC API and SDKs for Rust, TypeScript, and C#.

## Features

- **Global text expansion** via the Windows `RawInput` API — works in any app that accepts keyboard input.
- **DSL templates** with variables (`{date}`, `{clipboard}`), conditionals, loops, and computed expressions. Falls back to a sandboxed Lua runtime (`mlua`) for advanced logic.
- **Interactive form popups** for snippets that require user input at expansion time.
- **gRPC API** on `localhost:50051` with five services: `Snippet`, `Group`, `Expansion`, `Engine`, `Sync`.
- **SDKs** in Rust, TypeScript, and C# — full CRUD plus `WatchExpansions` streaming.
- **Pluggable sync** to GitHub Gist, S3 (and S3-compatible stores), or a generic REST endpoint.
- **Tauri desktop GUI** (React + Vite) for managing snippets, groups, and sync settings.

## Architecture

OpenMacro ships as two binaries backed by a shared Rust workspace:

| Component | Description |
|---|---|
| `openmacro-daemon` | Background process. Hosts the keyboard monitor, expansion engine, snippet store, gRPC server, and sync scheduler. |
| OpenMacro GUI | Tauri + React app for editing snippets, configuring sync, and viewing expansion history. |

Workspace crates:

- `openmacro-core` — keyboard monitor, DSL parser, Lua sandbox, snippet store (SQLite + YAML), text injection.
- `openmacro-grpc` — `tonic` server and protobuf definitions (`openmacro.v1`).
- `openmacro-sync` — `SyncAdapter` trait and Gist / S3 / REST implementations.
- `openmacro-daemon` — daemon entry point with CLI, config, logging, and Windows auto-start.

## Build from Source

Requirements: Rust (stable), Node.js 18+, .NET 8 SDK (for the C# SDK), Windows 10/11.

```bash
git clone https://github.com/openmacro/openmacro.git
cd openmacro

# Build the daemon
cargo build --release -p openmacro-daemon

# Build the desktop app (from the app/ directory)
cd app
npm install
npm run tauri build
```

## Run the Daemon

```bash
# Default port 50051; config at %USERPROFILE%\.openmacro\config.toml
cargo run --release -p openmacro-daemon

# Override port or config path
openmacro-daemon --port 50051 --config path\to\config.toml --verbose
```

Set `OPENMACRO_DISABLE_KEYBOARD=1` to start without the global keyboard hook (useful for SDK integration tests).

## Quickstart

1. Start `openmacro-daemon`. The gRPC server listens on `localhost:50051`.
2. Launch the desktop app (`npm run tauri dev` from `app/`, or the built binary).
3. Create a snippet — trigger `;hello`, body `Hello, {date}!`.
4. Type `;hello` in any text field; the daemon expands it to `Hello, 2026-05-26!`.

## SDK Example

```typescript
import { OpenMacro } from '@openmacro/sdk';

const client = await OpenMacro.connect('localhost:50051');

await client.snippets.create({
  trigger: ';meeting',
  body: { template: 'Meeting on {date} with {form:attendees}' },
});

client.expansions.watch((event) => {
  console.log(`Expanded ${event.trigger} in ${event.targetApp}`);
});
```

See the SDK guide for Rust and C# equivalents.

## Documentation

- [DSL Reference](docs/dsl-reference.md) — variables, conditionals, loops, form fields, Lua escape hatch.
- [SDK Guide](docs/sdk-guide.md) — installation and end-to-end examples for all three SDKs.
- [Design Doc](docs/plans/2026-05-25-openmacro-design.md) — full architecture and protocol reference.

## License

Dual-licensed under [MIT](LICENSE-MIT) and [Apache 2.0](LICENSE-APACHE). Choose whichever fits your project.
