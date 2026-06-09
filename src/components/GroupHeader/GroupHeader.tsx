import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import styles from './GroupHeader.module.scss';

type GroupHeaderProps = {
  title: ReactNode;
  /** Right-aligned count chip (handoff `.c`); ignored when `right` is set. */
  count?: ReactNode;
  /** Custom right-aligned node (overrides `count`), e.g. an action button. */
  right?: ReactNode;
  /** Extra top margin between stacked groups (handoff inline `margin-top:6px`). */
  spaced?: boolean;
  className?: string;
};

/** Section/group header inside a sheet: bold title + right count/action (handoff `.grp-h`). */
export function GroupHeader({ title, count, right, spaced, className }: GroupHeaderProps) {
  return (
    <div className={cx(styles.grpH, spaced && styles.spaced, className)}>
      <span className={styles.t}>{title}</span>
      {right ?? (count !== undefined && <span className={styles.c}>{count}</span>)}
    </div>
  );
}
