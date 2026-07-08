// Hermes backend request/response shapes. The real Hermes API spec is not yet
// finalized; these are the seam types the UI codes against. Adjust here when the
// endpoint/contract lands — components must not redefine these inline.
//
// 컬렉션(동적 탭) 계약 타입은 `collections.ts` 에 있다 — 여기는 채팅 seam 전용.

export type ChatRole = 'user' | 'assistant';

/** A row inside an inline result card surfaced by Charlos in chat. */
export type ChatResultItem = {
  emoji: string;
  name: string;
  sub: string;
};

/** An inline result card linking a chat answer to a skill dashboard. */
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
  result?: ChatResult;
};

export type HermesRequest = {
  message: string;
  /** Prior turns for context (optional). */
  history?: Array<{ role: ChatRole; text: string }>;
};

export type HermesResponse = {
  message: ChatMessage;
};
