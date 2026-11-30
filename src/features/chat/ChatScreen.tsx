'use client';

import { useEffect, useRef, useState } from 'react';
import { IconButton } from '@/components/IconButton/IconButton';
import { CharlosFace } from '@/components/CharlosFace/CharlosFace';
import { Icon } from '@/components/Icon/Icon';
import { Tile } from '@/components/Tile/Tile';
import { Tag } from '@/components/Tag/Tag';
import { fetchHistory, sendChat, subscribeChat } from '@/lib/hermes/client';
import type { BridgeMessage, ChatMessage, ChatStatus } from '@/lib/hermes/types';
import { cx } from '@/lib/cx';
import { ChatComposer } from './ChatComposer';
import { ChatMarkdown } from './ChatMarkdown';
import styles from './ChatScreen.module.scss';

const GREETING: ChatMessage = {
  id: 'greeting',
  role: 'assistant',
  text: '좋은 아침이에요 ☀️ 오늘 뭐부터 도와드릴까요? 여기서 한 대화는 텔레그램에도 똑같이 이어져요 🫒',
};

const newId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Math.random());

const fromBridge = (m: BridgeMessage): ChatMessage => ({
  id: String(m.id),
  role: m.role,
  text: m.content,
  origin: m.origin,
});

/** Append a transcript row: skip duplicates, and let a confirmed web message replace its optimistic copy. */
function mergeIncoming(prev: ChatMessage[], incoming: BridgeMessage): ChatMessage[] {
  const id = String(incoming.id);
  if (prev.some((m) => m.id === id)) return prev;
  let next = prev;
  if (incoming.role === 'user') {
    const idx = prev.findIndex((m) => m.local && !m.failed && m.text.trim() === incoming.content.trim());
    if (idx >= 0) next = [...prev.slice(0, idx), ...prev.slice(idx + 1)];
  }
  return [...next, fromBridge(incoming)];
}

function BotAvatar() {
  return (
    <div className={styles.avSm}>
      <CharlosFace variant="simple" size={28} />
    </div>
  );
}

function MessageView({ message }: { message: ChatMessage }) {
  if (message.role === 'user') {
    return (
      <div className={cx(styles.msg, styles.user, 'gPop')}>
        <div className={styles.userCol}>
          <div className={cx(styles.bubble, styles.bubbleMe, message.local && styles.sending)}>{message.text}</div>
          {message.failed && <div className={cx(styles.meta, styles.metaError)}>전송 실패 · 다시 보내 주세요</div>}
          {message.origin === 'telegram' && <div className={styles.meta}>텔레그램</div>}
        </div>
      </div>
    );
  }

  return (
    <div className={cx(styles.msg, styles.bot, 'gPop')}>
      <BotAvatar />
      <div className={styles.botCol}>
        <div className={cx(styles.bubble, styles.bubbleBot)}>
          <ChatMarkdown text={message.text} />
        </div>
        {message.result && (
          <Tile color="coral" className={styles.result}>
            <div className={styles.resultHead}>
              <span className={styles.tName}>{message.result.title}</span>
              {message.result.tag && (
                <Tag variant="gold" icon="star" className={styles.pickTag}>
                  {message.result.tag}
                </Tag>
              )}
            </div>
            <div className={styles.resultRows}>
              {message.result.items.map((item) => (
                <div key={item.name} className={styles.rRow}>
                  <span className={styles.rEmoji}>{item.emoji}</span>
                  <div className={styles.rGrow}>
                    <div className={styles.rName}>{item.name}</div>
                    <div className={styles.rSub}>{item.sub}</div>
                  </div>
                </div>
              ))}
            </div>
            <a className={styles.go} href={message.result.href}>
              {message.result.ctaLabel} <Icon name="arrow-right" size={14} />
            </a>
          </Tile>
        )}
      </div>
    </div>
  );
}

type Load = 'loading' | 'ready' | 'error';

/**
 * Chat — the same conversation as the Telegram DM with Charlos.
 * History comes from the shared transcript; new rows (from web or Telegram) and
 * the agent status stream in over SSE. Sending only injects the message — the
 * reply arrives through the stream like any Telegram-side message.
 */
export function ChatScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [load, setLoad] = useState<Load>('loading');
  const [reloadKey, setReloadKey] = useState(0);
  const [status, setStatus] = useState<ChatStatus>('idle');
  const [connected, setConnected] = useState(true);
  const [sending, setSending] = useState(false);
  const threadRef = useRef<HTMLDivElement>(null);
  const didInitialScroll = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    let unsubscribe: (() => void) | undefined;
    setLoad('loading');

    fetchHistory(50, controller.signal)
      .then((history) => {
        setMessages(history.messages.map(fromBridge));
        setStatus(history.status);
        setLoad('ready');
        const after = Math.max(0, ...history.messages.map((m) => (typeof m.id === 'number' ? m.id : 0)));
        unsubscribe = subscribeChat({
          after,
          afterSide: history.side_seq,
          onMessage: (m) => setMessages((prev) => mergeIncoming(prev, m)),
          onStatus: setStatus,
          onConnection: setConnected,
        });
      })
      .catch(() => {
        if (!controller.signal.aborted) setLoad('error');
      });

    return () => {
      controller.abort();
      unsubscribe?.();
    };
  }, [reloadKey]);

  // Chat-app behavior: always pin the thread to the newest message. First paint
  // jumps instantly; later updates glide. Also re-pin when the viewport resizes
  // (mobile keyboard opening) or bubble content grows after layout.
  useEffect(() => {
    const thread = threadRef.current;
    if (!thread) return;
    const behavior: ScrollBehavior = didInitialScroll.current ? 'smooth' : 'auto';
    if (load === 'ready') didInitialScroll.current = true;
    requestAnimationFrame(() => thread.scrollTo({ top: thread.scrollHeight, behavior }));
  }, [messages, status, load]);

  useEffect(() => {
    const thread = threadRef.current;
    if (!thread) return;
    const pin = () => thread.scrollTo({ top: thread.scrollHeight });
    window.visualViewport?.addEventListener('resize', pin);
    return () => window.visualViewport?.removeEventListener('resize', pin);
  }, []);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const localId = newId();
    setMessages((prev) => [...prev, { id: localId, role: 'user', text: trimmed, origin: 'web', local: true }]);
    setSending(true);
    try {
      await sendChat(trimmed);
    } catch {
      setMessages((prev) => prev.map((m) => (m.id === localId ? { ...m, failed: true } : m)));
    } finally {
      setSending(false);
    }
  }

  function startNewConversation() {
    if (window.confirm('새 대화를 시작할까요? 텔레그램 대화도 함께 새로 시작돼요.')) void send('/new');
  }

  const awaitingReply = messages.some((m) => m.local && !m.failed);
  const thinking = status === 'thinking' || (awaitingReply && status !== 'blocked');
  const shown = load === 'ready' && messages.length === 0 ? [GREETING] : messages;

  return (
    <section className={styles.chatRoute}>
      <div className={styles.head}>
        <IconButton icon="chevron-left" variant="solid" label="뒤로" href="/home" className={styles.backbtn} />
        <div className={styles.av}>
          <CharlosFace variant="simple" size={34} />
        </div>
        <div className={styles.headInfo}>
          <div className={styles.hTitle}>차를로스</div>
          <div className={cx(styles.status, !connected && styles.statusDown)}>
            {connected ? '● 온라인 · 텔레그램 연동' : '● 연결 끊김 · 재연결 중'}
          </div>
        </div>
        <IconButton icon="plus" variant="solid" label="새 대화" onClick={startNewConversation} className={styles.headEnd} />
      </div>

      <div className={styles.thread} ref={threadRef}>
        {load === 'loading' && <div className={styles.notice}>대화를 불러오는 중…</div>}
        {load === 'error' && (
          <div className={styles.notice}>
            차를로스에 연결할 수 없어요.{' '}
            <button type="button" className={styles.retry} onClick={() => setReloadKey((k) => k + 1)}>
              다시 시도
            </button>
          </div>
        )}
        {shown.map((message) => (
          <MessageView key={message.id} message={message} />
        ))}
        {status === 'blocked' && (
          <div className={styles.notice}>확인이 필요한 요청이 있어요 · 텔레그램에서 버튼으로 답해 주세요</div>
        )}
        {thinking && (
          <div className={cx(styles.msg, styles.bot)}>
            <BotAvatar />
            <div className={cx(styles.bubble, styles.bubbleBot, styles.typing)}>
              <span />
              <span />
              <span />
            </div>
          </div>
        )}
      </div>

      <ChatComposer onSend={send} disabled={sending || load !== 'ready'} />
    </section>
  );
}
