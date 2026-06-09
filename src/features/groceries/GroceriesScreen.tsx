'use client';

import { useState, type CSSProperties, type KeyboardEvent } from 'react';
import { AppScreen } from '@/components/AppScreen/AppScreen';
import { Container } from '@/components/Container/Container';
import { SkillHeader } from '@/components/SkillHeader/SkillHeader';
import { Display } from '@/components/Display/Display';
import { SpeechBubble } from '@/components/SpeechBubble/SpeechBubble';
import { Icon } from '@/components/Icon/Icon';
import { BottomNav } from '@/components/BottomNav/BottomNav';
import { cx } from '@/lib/cx';
import styles from './GroceriesScreen.module.scss';

type Item = { id: string; name: string; src: 'auto' | 'self'; qty: number; done: boolean; group: string };

const GROUPS = [
  { key: 'fresh', title: '🥬 신선식품' },
  { key: 'dairy', title: '🥚 유제품 · 기타' },
  { key: 'custom', title: '➕ 직접 추가' },
];

const SEED_ITEMS: Item[] = [
  { id: 'daepa', name: '대파 1단', src: 'auto', qty: 1, done: true, group: 'fresh' },
  { id: 'dubu', name: '두부 (찌개용)', src: 'auto', qty: 2, done: false, group: 'fresh' },
  { id: 'aehobak', name: '애호박', src: 'self', qty: 1, done: false, group: 'fresh' },
  { id: 'yogurt', name: '그릭요거트', src: 'auto', qty: 2, done: true, group: 'dairy' },
  { id: 'egg', name: '계란 한 판', src: 'self', qty: 1, done: false, group: 'dairy' },
];

const newId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Math.random());

/** Groceries (amber) — working checklist: toggle, add items, live progress. */
export function GroceriesScreen() {
  const [items, setItems] = useState<Item[]>(SEED_ITEMS);
  const [draft, setDraft] = useState('');

  const toggle = (id: string) =>
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));

  function addItem() {
    const name = draft.trim();
    if (!name) return;
    setItems((prev) => [...prev, { id: newId(), name, src: 'self', qty: 1, done: false, group: 'custom' }]);
    setDraft('');
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      addItem();
    }
  }

  const total = items.length;
  const checked = items.filter((i) => i.done).length;
  const pct = total ? Math.round((checked / total) * 100) : 0;

  return (
    <AppScreen screenBackground="var(--bg)">
      <SkillHeader gradient="var(--grad-groceries)" title="장바구니" rightIcon="refresh" rightLabel="새로고침" paddingBottom={22} width={720}>
        <Display>이번 주 장 볼 거 🧺</Display>
        <div className={styles.progCard}>
          <div className={styles.basket}>🧺</div>
          <div className={styles.pinfo}>
            <div className={styles.pn}>
              {checked} <small>/ {total} 담음</small>
            </div>
            <div className={styles.bar}>
              <span style={{ '--w': `${pct}%` } as CSSProperties} />
            </div>
          </div>
        </div>
      </SkillHeader>

      <Container width={720} className={styles.body}>
        {GROUPS.map((group) => {
          const groupItems = items.filter((i) => i.group === group.key);
          if (groupItems.length === 0) return null;
          const remaining = groupItems.filter((i) => !i.done).length;
          return (
            <div key={group.key} className={styles.groupWrap}>
              <div className={styles.grpH}>
                <span className={styles.t}>{group.title}</span>
                <span className={styles.c}>{remaining}개 남음</span>
              </div>
              <div className={styles.grp}>
                {groupItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggle(item.id)}
                    className={cx(styles.crow, item.done && styles.done)}
                  >
                    <span className={styles.cb}>{item.done && <Icon name="check" size={16} />}</span>
                    <span className={styles.cn}>{item.name}</span>
                    <span className={cx(styles.src, styles[item.src])}>
                      {item.src === 'auto' ? '🫒 자동' : '직접'}
                    </span>
                    <span className={styles.qty}>{item.qty}</span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}

        <SpeechBubble className={styles.sayMargin}>
          저녁 메뉴(두부김치) 기준으로 <strong>대파·두부</strong>를 자동으로 담아뒀어요!
        </SpeechBubble>

        <div className={styles.add}>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="항목 추가… (예: 사과 3개)"
            aria-label="항목 추가"
          />
          <button type="button" className={styles.addBtn} onClick={addItem}>
            <Icon name="plus" />
            추가
          </button>
        </div>
      </Container>

      <BottomNav active="grid" />
    </AppScreen>
  );
}
