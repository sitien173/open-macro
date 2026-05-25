/**
 * @openmacro/sdk
 *
 * TypeScript SDK for the OpenMacro gRPC API.
 *
 * @example
 * ```typescript
 * import { OpenMacro } from '@openmacro/sdk';
 *
 * const client = await OpenMacro.connect('localhost:50051');
 * const snippets = await client.snippets.list({});
 * ```
 */

// ─── Public Surface ────────────────────────────────────────────────────────

export { OpenMacro } from './client';
export type { OpenMacroClientOptions } from './client';
export { SnippetsApi } from './snippets';
export { ExpansionsApi } from './expansions';
