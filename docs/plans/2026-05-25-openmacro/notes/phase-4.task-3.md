# Phase 4 Task 3 Decision Note

Added SDK wrappers for TypeScript and C# and wired C# protobuf client generation from the shared OpenMacro proto.

## Decisions
- TypeScript SDK now exposes `snippets` and `expansions` wrappers from the top-level client.
- C# SDK now generates gRPC client types via `Grpc.Tools` and wraps them behind `SnippetApi` and `ExpansionApi`.
- Kept wrapper APIs ergonomic and aligned with design-doc usage (`client.snippets.*`, `client.expansions.*`).

## Verification
- `cd sdks/typescript && rtk npm test` passed.
- `cd sdks/csharp && rtk dotnet build` passed.
