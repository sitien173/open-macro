# OpenMacro — Design Document

> **Date:** 2026-05-25
> **Status:** Confirmed via brainstorming session
> **License:** MIT / Apache 2.0 (dual-licensed)

## Overview

**OpenMacro** is a fully open-source, Windows-native text macro engine built with Rust + Tauri. It is a developer-first alternative to Text Blaze, differentiated by first-class gRPC-powered SDKs for Rust, TypeScript, and C#.

### Key Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Desktop framework | Rust + Tauri | Lightweight (~5-10MB), WebView2 UI, Rust core |
| SDK purpose | Automation | SDKs extend the desktop app programmatically |
| SDK protocol | gRPC (tonic) | Strongly typed, code-gen for all 3 languages, streaming |
| Scripting engine | Custom DSL + Lua | DSL for ease-of-use, Lua for power users |
| Snippet storage | SQLite + YAML export | Fast queries + portable files |
| Cloud sync | Pluggable adapters | GitHub Gist, S3/S3-compatible, REST API |
| Licensing | MIT / Apache 2.0 | Fully open-source |

---

## Architecture

```
┌──────────────────────────────────────────────────┐
│                   OpenMacro                       │
│                                                   │
│  ┌─────────────┐    ┌──────────────────────────┐ │
│  │  Tauri GUI   │◄──►│     Core Engine (Rust)    │ │
│  │  (WebView2)  │    │                          │ │
│  │  - Settings  │    │  ┌────────────────────┐  │ │
│  │  - Snippet   │    │  │ Keyboard Monitor   │  │ │
│  │    Editor    │    │  │ (RawInput API)     │  │ │
│  │  - Forms     │    │  ├────────────────────┤  │ │
│  └─────────────┘    │  │ Expansion Engine   │  │ │
│                      │  │ (DSL + Lua)        │  │ │
│  ┌─────────────┐    │  ├────────────────────┤  │ │
│  │ gRPC Server  │◄──►│  │ Snippet Store      │  │ │
│  │ (tonic)      │    │  │ (SQLite + files)   │  │ │
│  │ :50051       │    │  ├────────────────────┤  │ │
│  └──────┬──────┘    │  │ Sync Adapters      │  │ │
│         │           │  │ (Gist/S3/REST)     │  │ │
│         │           │  └────────────────────┘  │ │
│         │           └──────────────────────────┘ │
└─────────┼────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────┐
│              SDK Clients                     │
│                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │ Rust SDK  │  │ TS SDK   │  │ C# SDK   │  │
│  │ (tonic)   │  │ (grpc-js)│  │ (Grpc.Net│  │
│  │          │  │          │  │  .Client) │  │
│  └──────────┘  └──────────┘  └──────────┘  │
└─────────────────────────────────────────────┘
```

### Key Components

| Component | Technology | Responsibility |
|---|---|---|
| **Keyboard Monitor** | Windows RawInput API | Global keystroke detection, trigger matching |
| **Expansion Engine** | Custom DSL parser + `mlua` | Process snippets: variables, logic, forms, rich text |
| **Snippet Store** | SQLite + flat files | CRUD snippets, groups, metadata. Files for portability |
| **gRPC Server** | `tonic` (Rust) | Exposes all engine operations to SDKs |
| **Sync Adapters** | Trait-based plugins | GitHub Gist, S3, REST API backends |
| **GUI** | Tauri + React (Vite) | Snippet editor, settings, form popups |

### Data Flow: Snippet Expansion

1. User types `;sig` in any Windows app
2. **Keyboard Monitor** detects trigger match in rolling buffer
3. **Expansion Engine** loads snippet, resolves variables (`{date}`, `{clipboard}`)
4. If snippet has form fields → **Tauri GUI** shows fill-in popup
5. If snippet has Lua logic → **mlua** sandbox executes script
6. Engine injects expanded text via clipboard paste or key simulation
7. **gRPC event stream** notifies connected SDKs of the expansion

---

## SDK API Design (gRPC / Protobuf)

### Service Definitions

```protobuf
syntax = "proto3";
package openmacro.v1;

// ─── Snippet Management ───────────────────────
service SnippetService {
  rpc CreateSnippet(CreateSnippetRequest) returns (Snippet);
  rpc GetSnippet(GetSnippetRequest) returns (Snippet);
  rpc ListSnippets(ListSnippetsRequest) returns (ListSnippetsResponse);
  rpc UpdateSnippet(UpdateSnippetRequest) returns (Snippet);
  rpc DeleteSnippet(DeleteSnippetRequest) returns (Empty);
  rpc ImportSnippets(ImportRequest) returns (ImportResponse);
  rpc ExportSnippets(ExportRequest) returns (ExportResponse);
}

// ─── Group Management ─────────────────────────
service GroupService {
  rpc CreateGroup(CreateGroupRequest) returns (Group);
  rpc ListGroups(ListGroupsRequest) returns (ListGroupsResponse);
  rpc UpdateGroup(UpdateGroupRequest) returns (Group);
  rpc DeleteGroup(DeleteGroupRequest) returns (Empty);
  rpc SetGroupEnabled(SetGroupEnabledRequest) returns (Group);
}

// ─── Expansion Control ───────────────────────
service ExpansionService {
  // Programmatically trigger a snippet (bypasses keyboard)
  rpc TriggerExpansion(TriggerRequest) returns (TriggerResponse);
  // Expand a snippet and return the result without injecting
  rpc PreviewExpansion(PreviewRequest) returns (PreviewResponse);
  // Stream real-time expansion events
  rpc WatchExpansions(WatchRequest) returns (stream ExpansionEvent);
}

// ─── Sync Control ─────────────────────────────
service SyncService {
  rpc GetSyncStatus(Empty) returns (SyncStatusResponse);
  rpc TriggerSync(TriggerSyncRequest) returns (SyncResult);
  rpc SetSyncAdapter(SetAdapterRequest) returns (SyncStatusResponse);
}

// ─── Engine Control ───────────────────────────
service EngineService {
  rpc GetStatus(Empty) returns (EngineStatus);
  rpc Pause(Empty) returns (EngineStatus);
  rpc Resume(Empty) returns (EngineStatus);
  rpc Reload(Empty) returns (EngineStatus);
}
```

### Core Message Types

```protobuf
message Snippet {
  string id = 1;
  string trigger = 2;            // e.g. ";sig"
  string label = 3;              // Human-readable name
  string group_id = 4;
  SnippetBody body = 5;
  bool enabled = 6;
  int64 created_at = 7;          // Unix timestamp
  int64 updated_at = 8;
  map<string, string> metadata = 9;
}

message SnippetBody {
  ContentType content_type = 1;  // PLAIN, HTML, MARKDOWN
  string template = 2;           // DSL template with {variables}
  string lua_script = 3;         // Optional Lua override
  repeated FormField form_fields = 4;
}

enum ContentType {
  PLAIN = 0;
  HTML = 1;
  MARKDOWN = 2;
}

message FormField {
  string name = 1;
  string label = 2;
  FieldType field_type = 3;      // TEXT, DROPDOWN, TOGGLE, DATE
  string default_value = 4;
  repeated string options = 5;   // For dropdowns
}

message ExpansionEvent {
  string snippet_id = 1;
  string trigger = 2;
  string expanded_text = 3;
  string target_app = 4;         // Which app received the text
  int64 timestamp = 5;
  map<string, string> form_values = 6;
}

message Group {
  string id = 1;
  string name = 2;
  string description = 3;
  bool enabled = 4;
  int32 snippet_count = 5;
}
```

### SDK Package Names

| Language | Package | Registry |
|---|---|---|
| Rust | `openmacro-sdk` | crates.io |
| TypeScript | `@openmacro/sdk` | npm |
| C# | `OpenMacro.Sdk` | NuGet |

### SDK Usage Examples

**Rust SDK:**
```rust
use openmacro_sdk::Client;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let client = Client::connect("localhost:50051").await?;

    // Create a snippet
    let snippet = client.snippets().create()
        .trigger(";meeting")
        .label("Meeting Notes Template")
        .body_plain("Meeting: {date}\nAttendees: {form:attendees}\nNotes:")
        .form_field("attendees", FieldType::Text, "")
        .send().await?;

    // Watch for expansions in real-time
    let mut stream = client.expansions().watch().await?;
    while let Some(event) = stream.next().await? {
        println!("Expanded '{}' in {}", event.trigger, event.target_app);
    }
    Ok(())
}
```

**TypeScript SDK:**
```typescript
import { OpenMacro } from '@openmacro/sdk';

const client = await OpenMacro.connect('localhost:50051');

// List all snippets in a group
const snippets = await client.snippets.list({ groupId: 'work' });

// Trigger expansion programmatically
const result = await client.expansions.trigger({
  snippetId: 'abc123',
  formValues: { attendees: 'Alice, Bob' },
});

// Subscribe to real-time events
client.expansions.watch((event) => {
  console.log(`Expanded "${event.trigger}" → ${event.expandedText}`);
});
```

**C# SDK:**
```csharp
using OpenMacro.Sdk;

var client = await OpenMacroClient.ConnectAsync("localhost:50051");

// Create a snippet
var snippet = await client.Snippets.CreateAsync(new CreateSnippetRequest {
    Trigger = ";addr",
    Label = "Home Address",
    Body = new SnippetBody {
        ContentType = ContentType.Plain,
        Template = "123 Main St\n{form:city}, {form:state} {form:zip}"
    }
});

// Pause the engine
await client.Engine.PauseAsync();
```

---

## Snippet DSL & Lua Scripting Engine

### DSL Syntax (User-Facing)

```
── Variables ──────────────────────────────────
{date}                    → 2026-05-25
{date:format=YYYY/MM/DD}  → 2026/05/25
{time}                    → 09:58 AM
{time:format=HH:mm:ss}    → 09:58:48
{clipboard}               → current clipboard contents
{cursor}                  → places cursor here after expansion

── Form Fields ────────────────────────────────
{form:name}                         → text input "name"
{form:name=default value}           → text input with default
{form:color|red|blue|green}         → dropdown select
{form:urgent?}                      → toggle/checkbox
{form:due_date:date}                → date picker

── Conditionals ───────────────────────────────
{if:form:urgent?}
  🚨 URGENT: {form:name}
{else}
  {form:name}
{/if}

── Loops ──────────────────────────────────────
{repeat:3}
  - Action item {index}
{/repeat}

── Computed ───────────────────────────────────
{calc:2+2}                → 4
{upper:hello world}       → HELLO WORLD
{lower:FOO}               → foo
{trim:  spaces  }         → spaces
{random:1-100}            → 42

── Nesting ────────────────────────────────────
{upper:{form:name}}       → uppercased form input
{if:{calc:{form:qty}>10}}
  Bulk discount applied!
{/if}
```

### DSL → Lua Compilation

The DSL parser (Rust, `nom` crate) compiles templates to Lua functions:

```
── DSL Input ──────────────────────────────
Hello {form:name}, today is {date:format=dddd}.
{if:form:urgent?}⚠️ URGENT{/if}

── Compiled Lua ───────────────────────────
function render(ctx)
  local out = {}
  out[#out+1] = "Hello "
  out[#out+1] = ctx.form["name"]
  out[#out+1] = ", today is "
  out[#out+1] = ctx.date({ format = "dddd" })
  out[#out+1] = ".\n"
  if ctx.form["urgent?"] then
    out[#out+1] = "⚠️ URGENT"
  end
  return table.concat(out)
end
```

### Raw Lua Mode (Power Users)

```lua
-- Snippet: ;changelog
-- Mode: lua

function render(ctx)
  local date = ctx.date({ format = "YYYY-MM-DD" })
  local version = ctx.form["version"]
  local changes = ctx.form["changes"]

  local lines = {}
  for line in changes:gmatch("[^\n]+") do
    lines[#lines+1] = "  - " .. line
  end

  return string.format(
    "## [%s] - %s\n\n### Changed\n%s\n",
    version, date, table.concat(lines, "\n")
  )
end
```

### Lua Sandbox (`ctx` API)

| Function | Description |
|---|---|
| `ctx.date(opts?)` | Current date with optional format |
| `ctx.time(opts?)` | Current time with optional format |
| `ctx.clipboard()` | Current clipboard text |
| `ctx.form[key]` | Access form field values |
| `ctx.env[key]` | Read-only environment variables (opt-in allowlist) |
| `ctx.snippet(trigger)` | Expand another snippet (composition) |
| `ctx.upper(s)` / `ctx.lower(s)` | String case helpers |
| `ctx.trim(s)` | Whitespace trimming |
| `ctx.calc(expr)` | Safe math expression evaluator |
| `ctx.random(min, max)` | Random integer |
| `ctx.json_encode(t)` / `ctx.json_decode(s)` | JSON helpers |
| `ctx.uuid()` | Generate a UUID v4 |

### Sandbox Security

- ✅ String manipulation, math, table operations, `ctx.*` API
- ❌ `io.*` (no file access), `os.execute` (no shell), `require` (no modules), `loadfile`/`dofile`, `debug.*`
- ⏱️ Execution limit: 100ms
- 📦 Memory limit: 1MB

---

## Sync Adapters

### Adapter Trait

```rust
#[async_trait]
pub trait SyncAdapter: Send + Sync {
    fn id(&self) -> &str;
    async fn push(&self, changeset: ChangeSet) -> Result<SyncResult>;
    async fn pull(&self) -> Result<ChangeSet>;
    async fn last_synced(&self) -> Result<Option<DateTime<Utc>>>;
    async fn health_check(&self) -> Result<AdapterHealth>;
}
```

### V1.0 Adapters

| Adapter | Transport | Auth | Notes |
|---|---|---|---|
| **GitHub Gist** | GitHub REST API | Personal Access Token | Each group = one Gist, snippets as YAML files |
| **S3 / S3-compatible** | AWS SDK / MinIO | Access Key + Secret | Single bucket, group prefix paths |
| **REST API** | HTTP | Bearer Token / API Key | Generic webhook-style adapter for custom backends |

### Conflict Resolution

Last-write-wins with a conflict log. Conflicting snippets are duplicated with a `_conflict` suffix so no data is ever lost.

### Snippet Storage Format (YAML for sync/export)

```yaml
id: "a1b2c3d4"
trigger: ";reply"
label: "Email Reply Template"
group: "work"
enabled: true
content_type: html
template: |
  <p>Hi {form:name},</p>
  <p>Thank you for your email regarding <b>{form:topic}</b>.</p>
  {if:form:followup?}
  <p>I'll follow up by {form:due_date:date}.</p>
  {/if}
  <p>Best regards,<br>{clipboard}</p>
form_fields:
  - name: name
    label: "Recipient Name"
    type: text
  - name: topic
    label: "Email Topic"
    type: text
  - name: followup?
    label: "Promise Follow-up?"
    type: toggle
    default: false
  - name: due_date
    label: "Follow-up Date"
    type: date
metadata:
  author: "user"
  created: 2026-05-25T09:58:00Z
  usage_count: 47
```

---

## Monorepo Structure

```
OpenMacro/
├── Cargo.toml                    # Workspace root
├── LICENSE-MIT
├── LICENSE-APACHE
├── README.md
│
├── crates/
│   ├── openmacro-core/           # Engine: keyboard, expansion, DSL, Lua
│   │   ├── src/
│   │   │   ├── lib.rs
│   │   │   ├── keyboard/         # RawInput monitor, trigger matcher
│   │   │   ├── engine/           # Expansion pipeline
│   │   │   ├── dsl/              # DSL parser (nom) → Lua compiler
│   │   │   ├── lua/              # mlua sandbox, ctx API
│   │   │   ├── store/            # SQLite CRUD, YAML import/export
│   │   │   └── inject/           # Text injection (clipboard + keypress)
│   │   └── Cargo.toml
│   │
│   ├── openmacro-grpc/           # gRPC server + proto definitions
│   │   ├── src/
│   │   ├── proto/
│   │   │   └── openmacro.v1.proto
│   │   └── Cargo.toml
│   │
│   ├── openmacro-sync/           # Sync adapter trait + implementations
│   │   ├── src/
│   │   │   ├── lib.rs
│   │   │   ├── adapter.rs        # SyncAdapter trait
│   │   │   ├── gist.rs           # GitHub Gist adapter
│   │   │   ├── s3.rs             # S3 adapter
│   │   │   └── rest.rs           # REST API adapter
│   │   └── Cargo.toml
│   │
│   └── openmacro-daemon/         # Background service (ties everything)
│       ├── src/
│       │   └── main.rs
│       └── Cargo.toml
│
├── app/                          # Tauri desktop application
│   ├── src-tauri/                # Rust backend for Tauri
│   │   ├── src/
│   │   │   └── main.rs
│   │   ├── Cargo.toml
│   │   └── tauri.conf.json
│   └── src/                      # Web frontend (HTML/CSS/JS)
│       ├── index.html
│       ├── index.css
│       ├── main.jsx
│       ├── App.jsx
│       ├── components/
│       ├── pages/
│       │   ├── Library.jsx
│       │   ├── Editor.jsx
│       │   ├── Log.jsx
│       │   ├── Sdk.jsx
│       │   ├── Sync.jsx
│       │   └── Settings.jsx
│       ├── package.json
│       └── vite.config.js
│
├── sdks/
│   ├── rust/                     # openmacro-sdk (Rust)
│   │   ├── src/
│   │   │   ├── lib.rs
│   │   │   ├── client.rs
│   │   │   ├── snippets.rs
│   │   │   ├── expansions.rs
│   │   │   └── sync.rs
│   │   └── Cargo.toml
│   │
│   ├── typescript/               # @openmacro/sdk (TypeScript)
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── client.ts
│   │   │   ├── snippets.ts
│   │   │   ├── expansions.ts
│   │   │   └── types.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── csharp/                   # OpenMacro.Sdk (C#)
│       ├── src/
│       │   ├── OpenMacroClient.cs
│       │   ├── SnippetService.cs
│       │   ├── ExpansionService.cs
│       │   └── SyncService.cs
│       ├── OpenMacro.Sdk.csproj
│       └── OpenMacro.Sdk.sln
│
├── docs/
│   ├── plans/                    # Design documents
│   ├── sdk-guide.md              # SDK getting started
│   └── dsl-reference.md          # DSL syntax reference
│
└── tests/
    ├── integration/              # End-to-end gRPC tests
    └── fixtures/                 # Sample snippets for testing
```

---

## Non-Goals (Out of Scope for v1.0)

| Non-Goal | Rationale |
|---|---|
| macOS / Linux support | Windows-first via RawInput API. Cross-platform is v2.0. |
| Browser extension | Desktop-only. Text Blaze owns the browser space. |
| Team management / multi-user | Single-user tool for v1.0. |
| AI-powered suggestions | Keep v1.0 focused. AI features are v2.0. |
| Mobile app | Windows desktop only. |
| Embeddable engine SDK | SDKs control the daemon; they don't embed the engine. |

---

## Success Criteria (v1.0)

1. ✅ Type a trigger in **any** Windows app → text expands correctly
2. ✅ Form popup appears when snippet has form fields
3. ✅ DSL variables (`{date}`, `{clipboard}`, etc.) resolve correctly
4. ✅ Lua scripts execute in sandbox with `ctx` API
5. ✅ Rich text (HTML) expands via clipboard injection
6. ✅ All gRPC SDK methods work from Rust, TypeScript, and C# client code
7. ✅ `WatchExpansions` stream delivers real-time events to SDKs
8. ✅ At least one sync adapter (GitHub Gist) round-trips snippets
9. ✅ Binary size < 15MB, memory < 30MB idle, expansion latency < 50ms

---

## Key Rust Crate Dependencies

| Crate | Purpose |
|---|---|
| `tonic` + `prost` | gRPC server + protobuf |
| `mlua` | Embedded Lua 5.4 runtime |
| `nom` | DSL parser combinator |
| `rusqlite` | SQLite storage |
| `tauri` | Desktop app framework |
| `windows` | Windows API bindings (RawInput) |
| `arboard` | Cross-platform clipboard access |
| `tokio` | Async runtime |
| `serde` + `serde_yaml` | YAML serialization for sync |
| `uuid` | UUID generation |
| `chrono` | Date/time formatting |
