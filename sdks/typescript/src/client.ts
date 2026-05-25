/**
 * OpenMacro SDK Client
 *
 * Main entry-point for the TypeScript SDK. Phase 4 will add real gRPC
 * service stubs once the proto-generated code is wired in.
 */

// ─── Types ─────────────────────────────────────────────────────────────────

/** Options for constructing an {@link OpenMacro} client. */
export interface OpenMacroClientOptions {
  /** gRPC endpoint, e.g. `"localhost:50051"`. */
  endpoint: string;

  /**
   * Optional deadline for each unary RPC in milliseconds.
   * Defaults to `5000` (5 seconds).
   */
  defaultDeadlineMs?: number;
}

// ─── Client ────────────────────────────────────────────────────────────────

/**
 * Main client for the OpenMacro daemon.
 *
 * Obtain an instance with {@link OpenMacro.connect}.
 */
export class OpenMacro {
  /** The resolved endpoint this client is targeting. */
  readonly endpoint: string;

  private constructor(options: OpenMacroClientOptions) {
    this.endpoint = options.endpoint;
  }

  /**
   * Create a new client connected to the OpenMacro daemon.
   *
   * @param endpoint - Host and port string, e.g. `"localhost:50051"`.
   * @returns A connected {@link OpenMacro} client.
   */
  static async connect(endpoint: string): Promise<OpenMacro> {
    return new OpenMacro({ endpoint });
  }

  /**
   * Gracefully close the client and release resources.
   */
  close(): void {
    // Phase 4: close gRPC channel.
  }
}
