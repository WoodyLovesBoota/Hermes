'use client';

import { useEffect, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { AppScreen, RouteBody, Board, SpanAll } from '@/components/AppScreen/AppScreen';
import { SkillHeader } from '@/components/SkillHeader/SkillHeader';
import { Display } from '@/components/Display/Display';
import { Icon } from '@/components/Icon/Icon';
import { GroupHeader } from '@/components/GroupHeader/GroupHeader';
import { cx } from '@/lib/cx';
import { toast } from '@/lib/toast';
import { createCartItem, deleteCartItem, listCart, updateCartItem } from '@/lib/hermes/cart';
import type { CartItem } from '@/lib/hermes/types';
import styles from './GroceriesScreen.module.scss';

type Status = 'loading' | 'ready' | 'error';

/**
 * Add-item bar. Owns the draft locally so typing re-renders only this small
 * component — not the whole checklist above it.
 */
function AddBar({ onCreated }: { onCreated: (item: CartItem) => void }) {
  const [draft, setDraft] = useState('');

  async function addItem() {
    const name = draft.trim();
    if (!name) return;
    setDraft('');
    try {
      const created = await createCartItem({ name });
      onCreated(created);
      toast(`**${name}** 추가했어요 ✓`);
    } catch {
      setDraft(name); // restore so the user can retry
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      addItem();
    }
  }

  return (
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
  );
}

/** Groceries (amber) — live checklist backed by the Hermes `/cart` API. */
export function GroceriesScreen() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setError(null);
    listCart({}, controller.signal)
      .then((data) => {
        setItems(data);
        setStatus('ready');
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : '장바구니를 불러오지 못했어요.');
        setStatus('error');
      });
    return () => controller.abort();
  }, [reloadKey]);

  // Optimistic toggle — flip locally, revert if the PATCH fails.
  async function toggle(item: CartItem) {
    const next = !item.checked;
    setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, checked: next } : it)));
    if (next) toast(`**${item.name}** 담았어요 🧺`);
    try {
      await updateCartItem(item.id, { checked: next });
    } catch {
      setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, checked: !next } : it)));
    }
  }

  // Save = clear the checked items from the cart (optimistic; revert on failure).
  async function saveChecked() {
    const targets = items.filter((i) => i.checked);
    if (saving || targets.length === 0) return;
    setSaving(true);
    const prev = items;
    setItems((cur) => cur.filter((i) => !i.checked));
    try {
      await Promise.all(targets.map((i) => deleteCartItem(i.id)));
    } catch {
      setItems(prev); // restore so nothing is silently lost
    } finally {
      setSaving(false);
    }
  }

  const total = items.length;
  const checked = items.filter((i) => i.checked).length;
  const remaining = total - checked;
  const pct = total ? Math.round((checked / total) * 100) : 0;

  return (
    <AppScreen accent="amber">
      <SkillHeader title="장바구니" rightIcon="refresh" rightLabel="새로고침">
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

      <RouteBody>
        <Board cols={1}>
          {status === 'loading' && <p className={styles.state}>장바구니를 불러오는 중… 🫒</p>}

          {status === 'error' && (
            <div className={styles.state}>
              <p>{error}</p>
              <button type="button" className={styles.retry} onClick={() => setReloadKey((k) => k + 1)}>
                다시 시도
              </button>
            </div>
          )}

          {status === 'ready' && (
            <>
              {total > 0 ? (
                <div className={styles.groupWrap}>
                  <GroupHeader
                    title="🧺 장바구니"
                    count={checked > 0 ? undefined : `${remaining}개 남음`}
                    right={
                      checked > 0 ? (
                        <button type="button" className={styles.saveBtn} onClick={saveChecked} disabled={saving}>
                          <Icon name="check" size={16} />
                          {saving ? '저장 중…' : `담은 거 저장 (${checked})`}
                        </button>
                      ) : undefined
                    }
                  />
                  <div className={styles.grp}>
                    {items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggle(item)}
                        className={cx(styles.crow, item.checked && styles.done)}
                      >
                        <span className={styles.cb}>
                          <Icon name="check" size={16} />
                        </span>
                        <span className={styles.cn}>{item.name}</span>
                        <span className={styles.qty}>{item.quantity}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className={styles.state}>아직 담은 게 없어요. 아래에서 추가해보세요 🧺</p>
              )}

              {/* backend lists newest-first, so prepend */}
              <AddBar onCreated={(created) => setItems((prev) => [created, ...prev])} />
            </>
          )}
        </Board>
      </RouteBody>
    </AppScreen>
  );
}
