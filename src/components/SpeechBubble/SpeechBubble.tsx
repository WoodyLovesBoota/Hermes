import type { ReactNode } from 'react';
import { CharlosFace } from '@/components/CharlosFace/CharlosFace';
import { cx } from '@/lib/cx';
import styles from './SpeechBubble.module.scss';

/** Charlos one-line aside: mini face + rounded bubble (handoff `.say-row` / `.say`). */
export function SpeechBubble({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cx(styles.sayRow, className)}>
      <CharlosFace variant="simple" size={38} />
      <div className={styles.say}>{children}</div>
    </div>
  );
}
