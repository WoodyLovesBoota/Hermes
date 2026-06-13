import { parseJson } from './http';
import type { BriefingRecord } from './types';

/** Thin client for the Hermes `/briefing` endpoint, proxied via `/api/briefing`. */

export function getBriefing(signal?: AbortSignal): Promise<BriefingRecord> {
  return fetch('/api/briefing', { signal }).then((r) => parseJson<BriefingRecord>(r));
}
