import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import styles from './SheetHeader.module.scss';

type SheetHeaderProps = {
  title: ReactNode;
  /** Trailing meta / link on the right (handoff `.sheet-h .more`). */
  more?: ReactNode;
  className?: string;
};

/** Section header inside a sheet (handoff `.sheet-h` + `.t` + `.more`). */
export function SheetHeader({ title, more, className }: SheetHeaderProps) {
  return (
    <div className={cx(styles.sheetH, className)}>
      <span className={styles.t}>{title}</span>
      {more !== undefined && <span className={styles.more}>{more}</span>}
    </div>
  );
}
