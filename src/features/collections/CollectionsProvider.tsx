'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { listCollections, type ChangeEvent, type Collection } from '@/lib/hermes/collections';

/** 순번을 붙인 변경 이벤트 — 같은 내용이 연속으로 와도 effect 가 다시 돈다. */
export type SeqChangeEvent = ChangeEvent & { seq: number };

type CollectionsContextValue = {
  /** null = 아직 로딩 전. */
  collections: Collection[] | null;
  error: boolean;
  /** 마지막 SSE 변경 이벤트 (아이템 이벤트 구독용). */
  lastEvent: SeqChangeEvent | null;
  refresh: () => void;
};

const CollectionsContext = createContext<CollectionsContextValue>({
  collections: null,
  error: false,
  lastEvent: null,
  refresh: () => {},
});

export function useCollections(): CollectionsContextValue {
  return useContext(CollectionsContext);
}

/** 탭 순서/색상은 생성순 인덱스 기반 — 사이드바·스킬 허브·화면이 같은 색을 공유한다. */
export const COLLECTION_ACCENTS = ['blue', 'green', 'amber', 'teal', 'grape', 'coral'] as const;

export function collectionAccent(index: number): (typeof COLLECTION_ACCENTS)[number] {
  return COLLECTION_ACCENTS[((index % COLLECTION_ACCENTS.length) + COLLECTION_ACCENTS.length) % COLLECTION_ACCENTS.length];
}

/** 컬렉션 icon(이모지 규약)을 표시용으로. 이모지가 아니면 기본값으로 폴백. */
export function collectionEmoji(icon: string | null | undefined): string {
  if (!icon) return '📦';
  return /^[a-z0-9_-]+$/i.test(icon) ? '📦' : icon;
}

/**
 * 앱 전역 컬렉션 상태.
 *
 * - 마운트 시 `GET /api/collections` 로 탭 목록을 만든다.
 * - `/api/events`(SSE) 를 구독해 collection_* 이벤트면 목록을 리페치하고,
 *   모든 이벤트를 `lastEvent` 로 노출한다 (열려 있는 탭이 아이템 리페치에 사용).
 * - 연결이 끊기면 지수 백오프(1s→2s→…→30s)로 재연결한다.
 */
export function CollectionsProvider({ children }: { children: ReactNode }) {
  const [collections, setCollections] = useState<Collection[] | null>(null);
  const [error, setError] = useState(false);
  const [lastEvent, setLastEvent] = useState<SeqChangeEvent | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const seqRef = useRef(0);

  const refresh = useCallback(() => setReloadKey((k) => k + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    listCollections(controller.signal)
      .then((list) => {
        setCollections(list);
        setError(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [reloadKey]);

  useEffect(() => {
    let source: EventSource | null = null;
    let timer: number | undefined;
    let delay = 1_000;
    let closed = false;

    function connect() {
      if (closed) return;
      source = new EventSource('/api/events');

      source.addEventListener('open', () => {
        delay = 1_000; // 연결 성공 → 백오프 리셋
      });

      source.addEventListener('change', (e) => {
        let event: ChangeEvent;
        try {
          event = JSON.parse((e as MessageEvent<string>).data) as ChangeEvent;
        } catch {
          return;
        }
        if (event.type.startsWith('collection_')) refresh(); // 탭 추가/제거/스키마 변경
        setLastEvent({ ...event, seq: ++seqRef.current });
      });

      source.addEventListener('error', () => {
        // EventSource 자체 재시도 대신 직접 지수 백오프로 재연결.
        source?.close();
        timer = window.setTimeout(connect, delay);
        delay = Math.min(delay * 2, 30_000);
      });
    }

    connect();
    return () => {
      closed = true;
      source?.close();
      window.clearTimeout(timer);
    };
  }, [refresh]);

  return (
    <CollectionsContext.Provider value={{ collections, error, lastEvent, refresh }}>
      {children}
    </CollectionsContext.Provider>
  );
}
