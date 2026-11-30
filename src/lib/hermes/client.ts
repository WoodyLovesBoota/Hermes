import { buildQuery, parseJson, postJson } from './http';
import type { BridgeMessage, ChatHistoryResponse, ChatStatus } from './types';

/**
 * Thin client for Hermes chat (AGENTS.md §8). Every call hits our own
 * `/api/hermes/*` Route Handlers, which proxy to the gateway web bridge with the
 * server-only token. The conversation is the same one as the Telegram DM.
 */

/** Inject a message into the shared session. Resolves once accepted (202); the reply arrives via `subscribeChat`. */
export async function sendChat(text: string): Promise<void> {
  await parseJson<{ ok: boolean }>(await postJson('/api/hermes/chat', { text }));
}

export async function fetchHistory(limit = 50, signal?: AbortSignal): Promise<ChatHistoryResponse> {
  return parseJson(await fetch(`/api/hermes/history${buildQuery({ limit })}`, { signal, cache: 'no-store' }));
}

export type ChatSubscription = {
  /** Last transcript id already rendered — the stream resumes after it. */
  after: number;
  /** Last side-log seq already rendered. */
  afterSide: number;
  onMessage: (message: BridgeMessage) => void;
  onStatus: (status: ChatStatus) => void;
  onConnection: (connected: boolean) => void;
};

/**
 * Subscribe to new transcript rows + agent status over SSE. Reconnects with
 * exponential backoff (1s→2s→…→30s), resuming after the last seen transcript id
 * and side seq so nothing is missed or duplicated. Returns an unsubscribe function.
 */
export function subscribeChat(sub: ChatSubscription): () => void {
  let after = sub.after;
  let afterSide = sub.afterSide;
  let source: EventSource | null = null;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let delay = 1000;
  let closed = false;

  const connect = () => {
    source = new EventSource(`/api/hermes/stream${buildQuery({ after, after_side: afterSide })}`);
    source.onopen = () => {
      delay = 1000;
      sub.onConnection(true);
    };
    source.addEventListener('message', (e) => {
      const message = JSON.parse((e as MessageEvent<string>).data) as BridgeMessage;
      if (message.side) afterSide = Math.max(afterSide, message.seq ?? 0);
      else if (typeof message.id === 'number') after = Math.max(after, message.id);
      sub.onMessage(message);
    });
    source.addEventListener('status', (e) => {
      sub.onStatus((JSON.parse((e as MessageEvent<string>).data) as { status: ChatStatus }).status);
    });
    source.onerror = () => {
      source?.close();
      sub.onConnection(false);
      if (closed) return;
      retry = setTimeout(connect, delay);
      delay = Math.min(delay * 2, 30_000);
    };
  };

  connect();
  return () => {
    closed = true;
    clearTimeout(retry);
    source?.close();
  };
}
