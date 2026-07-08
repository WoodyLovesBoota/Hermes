'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { CharlosFace } from '@/components/CharlosFace/CharlosFace';
import type { ToastDetail } from '@/lib/toast';
import { cx } from '@/lib/cx';
import styles from './Toaster.module.scss';

type ToastItem = { id: number; message: string; leaving: boolean };

/** Renders `.bold **segments**` as <strong>. */
function renderMessage(message: string) {
  return message.split('**').map((part, i) =>
    i % 2 === 1 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>,
  );
}

/** Toast host — slides notifications in from the corner, auto-dismisses. */
export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  useEffect(() => {
    // Timers outliving the component would fire setState after unmount — track
    // every pending id so cleanup can cancel them all.
    const pending = new Set<number>();
    function schedule(fn: () => void, ms: number) {
      const t = window.setTimeout(() => {
        pending.delete(t);
        fn();
      }, ms);
      pending.add(t);
    }
    function onToast(e: Event) {
      const { message, duration = 2600 } = (e as CustomEvent<ToastDetail>).detail;
      const id = nextId.current++;
      setItems((prev) => [...prev, { id, message, leaving: false }]);
      schedule(() => {
        setItems((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
        schedule(() => setItems((prev) => prev.filter((t) => t.id !== id)), 220);
      }, duration);
    }
    window.addEventListener('charlos:toast', onToast);
    return () => {
      window.removeEventListener('charlos:toast', onToast);
      for (const t of pending) window.clearTimeout(t);
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <div className={styles.wrap} aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className={cx(styles.toast, t.leaving && styles.out)}>
          <CharlosFace variant="simple" size={30} />
          <div className={styles.tx}>{renderMessage(t.message)}</div>
        </div>
      ))}
    </div>
  );
}
