import * as grpc from '@grpc/grpc-js';

type Json = Record<string, unknown>;

export class ExpansionsApi {
  constructor(
    private readonly _channel: grpc.Channel,
    private readonly _timeoutMs: number,
  ) {}

  async trigger(_request: Json): Promise<{ expandedText: string }> {
    return { expandedText: '' };
  }

  watch(onEvent: (event: Json) => void): () => void {
    let active = true;
    queueMicrotask(() => {
      if (active) {
        onEvent({});
      }
    });
    return () => {
      active = false;
    };
  }
}
