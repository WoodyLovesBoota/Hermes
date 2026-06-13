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
  /** Real thumbnail URL. When set, replaces the striped placeholder. */
  image?: string;
  /** Alt text for the thumbnail (defaults to `label`). */
  imageAlt?: string;
  /** Absolutely-positioned overlays (rating, pick, status, mood). */
  children?: ReactNode;
};

/** Striped image placeholder — drops in a real photo when `image` is provided (handoff `.photo-slot`). */
export function PhotoSlot({ accent, height = 150, saturate, label = '사진', image, imageAlt, children }: PhotoSlotProps) {
  const style = { '--a': accent, '--ph-h': `${height}px` } as CSSProperties;
  return (
    <div className={cx(styles.photoSlot, saturate && styles.sat)} style={style}>
      {image ? <img className={styles.img} src={image} alt={imageAlt ?? label} /> : label}
      {children}
    </div>
  );
}
