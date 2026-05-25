import * as grpc from '@grpc/grpc-js';
import { ExpansionsApi } from './expansions';
import { SnippetsApi } from './snippets';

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

  readonly snippets: SnippetsApi;
  readonly expansions: ExpansionsApi;
  private readonly channel: grpc.Channel;

  private constructor(options: OpenMacroClientOptions) {
    this.endpoint = options.endpoint;
    const address = options.endpoint.replace(/^https?:\/\//, '');
    const creds = options.endpoint.startsWith('https://')
      ? grpc.credentials.createSsl()
      : grpc.credentials.createInsecure();
    this.channel = grpc.createChannel(address, creds);
    this.snippets = new SnippetsApi(this.channel, options.defaultDeadlineMs ?? 5000);
    this.expansions = new ExpansionsApi(this.channel, options.defaultDeadlineMs ?? 5000);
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
    this.channel.close();
  }
}
