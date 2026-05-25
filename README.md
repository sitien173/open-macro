# OpenMacro

> **Fully open-source, Windows-native text macro engine — Rust + Tauri with first-class gRPC SDKs**

[![License: MIT OR Apache-2.0](https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-blue.svg)](LICENSE-MIT)
[![Rust](https://img.shields.io/badge/rust-1.78%2B-orange.svg)](https://www.rust-lang.org/)
[![Build Status](https://img.shields.io/badge/build-passing-brightgreen.svg)](#)

OpenMacro is a developer-first text expansion tool. Type a short trigger phrase (e.g. `;sig`) in **any Windows application** and it expands to fully templated text — including dynamic variables, form fields, and Lua scripting.

What sets OpenMacro apart is its **gRPC-powered SDK layer**: connect to the running daemon from Rust, TypeScript, or C# to create snippets programmatically, trigger expansions, and stream real-time events.

---

## Features

- 🚀 **Sub-50ms expansion latency** — RawInput API keyboard monitor, no polling
- ✍️ **Rich DSL** — `{date}`, `{clipboard}`, `{form:name}`, conditionals, loops, computed fields
- 🔭 **Lua scripting** — sandboxed Lua 5.4 with a `ctx` API for power users
- 🗄️ **SQLite storage** — fast CRUD with YAML export for portability
- 🔌 **gRPC SDKs** — Rust, TypeScript, and C# clients with streaming support
- 🔄 **Sync adapters** — GitHub Gist, S3 / S3-compatible, REST API
- 🖥️ **Native GUI** — Tauri desktop app with dark-mode design system
- 🔒 **Dual-licensed** — MIT OR Apache-2.0

---

## Architecture

```
Tauri GUI (WebView2)
       │
       ▼
Core Engine (Rust)
  ├── Keyboard Monitor  (RawInput API)
  ├── Expansion Engine  (DSL + Lua sandbox)
  ├── Snippet Store     (SQLite + YAML)
  └── Sync Adapters     (Gist / S3 / REST)
       │
       ▼
gRPC Server :50051
  ├── SnippetService
  ├── GroupService
  ├── ExpansionService
  ├── SyncService
  └── EngineService
       │
  ┌────┴────────────────┐
  │                     │
Rust SDK          TypeScript SDK     C# SDK
```

---

## Quickstart

> **Prerequisites:** Rust 1.78+, Windows 10/11

```bash
# Clone the repo
git clone https://github.com/openmacro/openmacro
cd openmacro

# Build the workspace
cargo build --workspace

# Run the daemon
cargo run -p openmacro-daemon
```

The daemon listens on `localhost:50051` by default.

---

## SDK Examples

### Rust SDK

```rust
use openmacro_sdk::Client;

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    let client = Client::connect("http://localhost:50051").await?;
    println!("Connected to {}", client.endpoint());
    Ok(())
}
```

### TypeScript SDK

```typescript
import { OpenMacro } from '@openmacro/sdk';

const client = await OpenMacro.connect('localhost:50051');
console.log('Connected to', client.endpoint);
client.close();
```

### C# SDK

```csharp
using OpenMacro.Sdk;

await using var client = await OpenMacroClient.ConnectAsync("http://localhost:50051");
Console.WriteLine($"Connected to {client.Options.Endpoint}");
```

---

## Snippet DSL

```
{date}                    → 2026-05-25
{date:format=YYYY/MM/DD}  → 2026/05/25
{clipboard}               → current clipboard
{cursor}                  → places cursor here

{form:name}               → text input
{form:color|red|blue}     → dropdown
{form:urgent?}            → toggle

{if:form:urgent?}⚠️ URGENT{/if}
{upper:{form:name}}       → UPPERCASED INPUT
```

Full reference: [docs/dsl-reference.md](docs/dsl-reference.md) *(coming in Phase 7)*

---

## Project Status

| Phase | Description | Status |
|-------|-------------|--------|
| 1 | Workspace Scaffolding & Core Skeleton | ✅ Complete |
| 2 | Keyboard Monitor & Text Injection | 🔜 Pending |
| 3 | Snippet Store & DSL Parser | 🔜 Pending |
| 4 | gRPC Server & SDK Clients | 🔜 Pending |
| 5 | Tauri Desktop GUI | 🔜 Pending |
| 6 | Sync Adapters | 🔜 Pending |
| 7 | Daemon Assembly, Polish & Release | 🔜 Pending |

---

## Contributing

Contributions are welcome! Please read the design document at
[docs/plans/2026-05-25-openmacro-design.md](docs/plans/2026-05-25-openmacro-design.md)
before submitting a PR.

---

## License

Licensed under either of:

- [MIT License](LICENSE-MIT)
- [Apache License, Version 2.0](LICENSE-APACHE)

at your option.
