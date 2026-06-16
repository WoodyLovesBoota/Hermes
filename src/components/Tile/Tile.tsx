import type { ReactNode } from 'react';
import Link from 'next/link';
import { cx } from '@/lib/cx';
import styles from './Tile.module.scss';

export type TileColor = 'coral' | 'blue' | 'green' | 'amber' | 'grape' | 'teal' | 'brand';

type TileProps = {
  color: TileColor;
  /** Solid accent fill (handoff `.t-solid`). */
  solid?: boolean;
  /** Soft radial glow in the corner (handoff `.m-glow`). */
  glow?: boolean;
  /** When set, renders as a Link with the active-press transition. */
  href?: string;
  className?: string;
  children: ReactNode;
};

const COLOR_CLASS: Record<TileColor, string> = {
  coral: styles.coral,
  blue: styles.blue,
  green: styles.green,
  amber: styles.amber,
  grape: styles.grape,
  teal: styles.teal,
  brand: styles.brand,
};

/** Colorful skill / content tile (handoff `.m-tile` + `.t-*` + `.m-glow`). */
export function Tile({ color, solid, glow, href, className, children }: TileProps) {
  const classNames = cx(
    styles.mTile,
    COLOR_CLASS[color],
    solid && styles.solid,
    glow && styles.glow,
    href && styles.link,
    className,
  );

  if (href) {
    return (
      <Link href={href} className={classNames}>
        {children}
      </Link>
    );
  }
  return <div className={classNames}>{children}</div>;
}
