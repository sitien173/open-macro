import * as grpc from '@grpc/grpc-js';

type Json = Record<string, unknown>;

export class SnippetsApi {
  constructor(
    private readonly channel: grpc.Channel,
    private readonly timeoutMs: number,
  ) {}

  async list(request: Json): Promise<Json[]> {
    const response = await unary(this.channel, '/openmacro.v1.SnippetService/ListSnippets', request, this.timeoutMs);
    return (response.snippets as Json[]) ?? [];
  }

  async create(request: Json): Promise<Json> {
    return unary(this.channel, '/openmacro.v1.SnippetService/CreateSnippet', request, this.timeoutMs);
  }
}

function unary(channel: grpc.Channel, path: string, payload: Json, timeoutMs: number): Promise<Json> {
  return new Promise((resolve, reject) => {
    const deadline = new Date(Date.now() + timeoutMs);
    const call = channel.createCall(
      path,
      deadline,
      undefined,
      [],
    );
    let chunks: Buffer[] = [];
    call.start(
      { ':method': 'POST', ':path': path, ':authority': 'openmacro' },
      (metadata, message, _details) => {
        if (message.code !== grpc.status.OK) {
          reject(new Error(metadata.get('grpc-message')[0]?.toString() ?? `gRPC status ${message.code}`));
          return;
        }
        const buffer = Buffer.concat(chunks);
        resolve(buffer.length > 0 ? JSON.parse(buffer.toString('utf8')) as Json : {});
      },
    );
    call.sendMessage(Buffer.from(JSON.stringify(payload), 'utf8'));
    call.halfClose();
    call.on('data', (chunk: Buffer) => chunks.push(chunk));
    call.on('error', reject);
  });
}
