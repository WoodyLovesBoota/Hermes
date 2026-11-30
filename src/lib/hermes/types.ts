// Hermes chat seam types. Chat goes through the gateway web bridge
// (`~/.hermes/hermes-agent/web_bridge.py`), which shares the Telegram DM session —
// the wire shapes below mirror that bridge. Components must not redefine these inline.
//
// 컬렉션(동적 탭) 계약 타입은 `collections.ts` 에 있다 — 여기는 채팅 seam 전용.

export type ChatRole = 'user' | 'assistant';

/** Where a user message was typed. Assistant messages are always "telegram" on the wire. */
export type ChatOrigin = 'web' | 'telegram';

/** idle = 대기, thinking = 답변 생성 중, blocked = 텔레그램 버튼(승인/되묻기) 응답 대기. */
export type ChatStatus = 'idle' | 'thinking' | 'blocked';

/**
 * A conversation row as the bridge returns it. Transcript rows (state.db) have a
 * numeric id; side rows — slash commands, their replies, notices that never reach
 * the transcript — have an `s<seq>` id and `side: true`.
 */
export type BridgeMessage = {
  id: number | string;
  role: ChatRole;
  content: string;
  /** Unix seconds. */
  ts: number;
  origin: ChatOrigin;
  side?: boolean;
  seq?: number;
};

export type ChatHistoryResponse = {
  messages: BridgeMessage[];
  status: ChatStatus;
  /** Latest side-log sequence — resume point for the stream. */
  side_seq: number;
};

/** A row inside an inline result card surfaced by Charlos in chat. */
export type ChatResultItem = {
  emoji: string;
  name: string;
  sub: string;
};

/**
 * An inline result card linking a chat answer to a skill dashboard.
 * The real Hermes replies are plain text today; kept for the handoff design.
 */
export type ChatResult = {
  title: string;
  /** Optional gold tag, e.g. "PICK 포함". */
  tag?: string;
  items: ChatResultItem[];
  /** Skill screen this result links to ("전체 보기"). */
  href: string;
  ctaLabel: string;
};

export type ChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
  origin?: ChatOrigin;
  /** Optimistic web message not yet confirmed by the transcript. */
  local?: boolean;
  /** Optimistic message whose send failed. */
  failed?: boolean;
  result?: ChatResult;
};
