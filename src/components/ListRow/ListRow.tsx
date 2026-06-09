import type { CSSProperties, ReactNode } from 'react';
import { cx } from '@/lib/cx';
import styles from './ListRow.module.scss';

type ListRowProps = {
  /** Leading avatar/emoji/initial content. */
  lead: ReactNode;
  /** Background token for the lead box, e.g. `var(--brand-soft)`. */
  leadBg?: string;
  /** Circular lead (handoff `.lead.circle`). */
  leadCircle?: boolean;
  title: ReactNode;
  sub?: ReactNode;
  /** Trailing meta content (handoff `.lmeta`). */
  meta?: ReactNode;
  className?: string;
};

/** Avatar + title/sub + meta row (handoff `.lrow`). */
export function ListRow({ lead, leadBg, leadCircle, title, sub, meta, className }: ListRowProps) {
  const leadStyle = leadBg ? ({ background: leadBg } as CSSProperties) : undefined;
  return (
    <div className={cx(styles.lrow, className)}>
      <div className={cx(styles.lead, leadCircle && styles.circle)} style={leadStyle}>
        {lead}
      </div>
      <div className={styles.lbody}>
        <div className={styles.ltitle}>{title}</div>
        {sub !== undefined && <div className={styles.lsub}>{sub}</div>}
      </div>
      {meta !== undefined && <div className={styles.lmeta}>{meta}</div>}
    </div>
  );
}
