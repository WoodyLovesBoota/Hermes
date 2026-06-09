'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AppScreen } from '@/components/AppScreen/AppScreen';
import { Container } from '@/components/Container/Container';
import { IconButton } from '@/components/IconButton/IconButton';
import { CharlosFace } from '@/components/CharlosFace/CharlosFace';
import { Icon } from '@/components/Icon/Icon';
import { Tile } from '@/components/Tile/Tile';
import { Tag } from '@/components/Tag/Tag';
import { sendToHermes } from '@/lib/hermes/client';
import type { ChatMessage } from '@/lib/hermes/types';
import { cx } from '@/lib/cx';
import { ChatComposer } from './ChatComposer';
import styles from './ChatScreen.module.scss';

const SEED: ChatMessage[] = [
  {
    id: 'seed',
    role: 'assistant',
    text: '좋은 아침이에요 ☀️ 오늘 뭐부터 도와드릴까요? 맛집·식단·메일·장바구니, 뭐든 물어보세요 🫒',
  },
];

const newId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Math.random());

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
      <div className={cx(styles.msg, styles.user)}>
        <div className={cx(styles.bubble, styles.bubbleMe)}>{message.text}</div>
      </div>
    );
  }

  return (
    <div className={cx(styles.msg, styles.bot)}>
      <BotAvatar />
      <div className={styles.botCol}>
        <div className={cx(styles.bubble, styles.bubbleBot)}>{message.text}</div>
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
            <Link className={styles.go} href={message.result.href}>
              {message.result.ctaLabel} <Icon name="arrow-right" size={14} />
            </Link>
          </Tile>
        )}
      </div>
    </div>
  );
}

/** Chat — the main entry point. A working thread backed by the Hermes seam. */
export function ChatScreen() {
  const [messages, setMessages] = useState<ChatMessage[]>(SEED);
  const [pending, setPending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, pending]);

  async function handleSend(text: string) {
    const trimmed = text.trim();
    if (!trimmed || pending) return;

    const history = messages.map(({ role, text: t }) => ({ role, text: t }));
    setMessages((prev) => [...prev, { id: newId(), role: 'user', text: trimmed }]);
    setPending(true);
    try {
      const { message } = await sendToHermes({ message: trimmed, history });
      setMessages((prev) => [...prev, message]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: newId(), role: 'assistant', text: '앗, 잠시 문제가 생겼어요. 다시 시도해 주세요 🙏' },
      ]);
    } finally {
      setPending(false);
    }
  }

  return (
    <AppScreen screenBackground="var(--bg)">
      <div className={styles.chatHeadBar}>
        <Container width={760} className={styles.chatHead}>
          <IconButton icon="chevron-left" variant="solid" label="뒤로" href="/home" />
          <div className={styles.av}>
            <CharlosFace variant="simple" size={34} />
          </div>
          <div>
            <div className={styles.hTitle}>차를로스</div>
            <div className={styles.status}>● 온라인 · Mac mini</div>
          </div>
          <IconButton
            icon="plus"
            variant="solid"
            label="새 대화"
            onClick={() => setMessages(SEED)}
            className={styles.headEnd}
          />
        </Container>
      </div>

      <Container width={760} className={styles.thread}>
        {messages.map((message) => (
          <MessageView key={message.id} message={message} />
        ))}
        {pending && (
          <div className={cx(styles.msg, styles.bot)}>
            <BotAvatar />
            <div className={cx(styles.bubble, styles.bubbleBot, styles.typing)}>
              <span />
              <span />
              <span />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </Container>

      <ChatComposer onSend={handleSend} disabled={pending} />
    </AppScreen>
  );
}
