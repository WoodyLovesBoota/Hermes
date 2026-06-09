import type { CSSProperties, ReactNode } from 'react';
import { cx } from '@/lib/cx';
import styles from './PhotoSlot.module.scss';

type PhotoSlotProps = {
  /** Accent token tinting the striped placeholder, e.g. `var(--coral)`. */
  accent: string;
  height?: number;
  /** Slightly desaturate (handoff visited card). */
  saturate?: boolean;
  /** Monospace placeholder label. */
  label?: string;
  /** Absolutely-positioned overlays (rating, pick, status, mood). */
  children?: ReactNode;
};

/** Striped image placeholder to drop real photography into later (handoff `.photo-slot`). */
export function PhotoSlot({ accent, height = 150, saturate, label = '사진', children }: PhotoSlotProps) {
  const style = { '--a': accent, '--ph-h': `${height}px` } as CSSProperties;
  return (
    <div className={cx(styles.photoSlot, saturate && styles.sat)} style={style}>
      {label}
      {children}
    </div>
  );
}
