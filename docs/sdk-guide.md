# OpenMacro SDK Guide

The OpenMacro Daemon exposes a powerful gRPC server on `localhost:50051`. This allows developers to fully integrate, automate, and extend the macro engine using native SDKs available for Rust, TypeScript, and C#.

## Features
- **Programmatic Expansions:** Trigger snippets programmatically without simulating keystrokes.
- **Event Streaming:** Listen to real-time `WatchExpansions` events whenever the user triggers a snippet.
- **Snippet Management:** Perform full CRUD operations on Snippets and Groups.
- **Sync & Engine Control:** Trigger sync runs, pause/resume the keyboard monitor, and configure the engine dynamically.

## Installation

### Rust (`openmacro-sdk`)
Add the following to your `Cargo.toml`:
```toml
[dependencies]
openmacro-sdk = "1.0.0"
tokio = { version = "1", features = ["full"] }
```

### TypeScript (`@openmacro/sdk`)
```bash
npm install @openmacro/sdk
```

### C# (`OpenMacro.Sdk`)
```bash
dotnet add package OpenMacro.Sdk
```

---

## Code Examples

### 1. Connecting to the Daemon

**Rust:**
```rust
use openmacro_sdk::Client;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let client = Client::connect("localhost:50051").await?;
    println!("Connected successfully!");
    Ok(())
}
```

**TypeScript:**
```typescript
import { OpenMacro } from '@openmacro/sdk';

const client = await OpenMacro.connect('localhost:50051');
console.log("Connected successfully!");
```

**C#:**
```csharp
using OpenMacro.Sdk;

var client = await OpenMacroClient.ConnectAsync("localhost:50051");
Console.WriteLine("Connected successfully!");
```

### 2. Creating a Snippet with a Form Field

**TypeScript:**
```typescript
const snippet = await client.snippets.create({
  trigger: ";meeting",
  label: "Meeting Notes Template",
  body: {
    contentType: "PLAIN",
    template: "Meeting: {date}\nAttendees: {form:attendees}\nNotes:",
    formFields: [{
      name: "attendees",
      fieldType: "TEXT"
    }]
  }
});
```

### 3. Listening to Real-time Events (Streaming)

**Rust:**
```rust
let mut stream = client.expansions().watch().await?;
while let Some(event) = stream.next().await? {
    println!("User expanded '{}' in app: {}", event.trigger, event.target_app);
}
```

**C#:**
```csharp
using var call = client.Expansions.WatchAsync(new WatchRequest());
await foreach (var eventMsg in call.ResponseStream.ReadAllAsync()) {
    Console.WriteLine($"Expanded '{eventMsg.Trigger}' -> {eventMsg.ExpandedText}");
}
```

### 4. Pausing the Engine

**TypeScript:**
```typescript
// Suspend the global keyboard monitor
await client.engine.pause();

// Resume processing
await client.engine.resume();
```
