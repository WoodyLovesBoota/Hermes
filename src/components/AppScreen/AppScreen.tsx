import type { CSSProperties, ReactNode } from 'react';
import { cx } from '@/lib/cx';
import styles from './AppScreen.module.scss';

export type Accent = 'brand' | 'blue' | 'green' | 'amber' | 'teal' | 'grape' | 'coral';

type AppScreenProps = {
  /** Drives the hero accent color + grid context. */
  accent?: Accent;
  className?: string;
  children: ReactNode;
};

/**
 * Responsive route container. Mobile: full-width stack with a floating bottom
 * nav. Tablet (≥640): centered 640px column, boards flow into 2 columns.
 * Desktop (≥1024): centered 1200px multi-column board beside the sidebar.
 * The neobrutalist mechanics (borders, hard shadows, flat blocks) hold at
 * every breakpoint. Replaces the handoff phone bezel.
 */
export function AppScreen({ accent = 'brand', className, children }: AppScreenProps) {
  return (
    <section className={cx(styles.route, className)} data-accent={accent}>
      {children}
    </section>
  );
}

/** Colored hero block (handoff `.hero.accent`). `plain` drops the accent fill. */
export function Hero({ plain, className, children }: { plain?: boolean; className?: string; children: ReactNode }) {
  return <div className={cx(styles.hero, !plain && styles.accent, className)}>{children}</div>;
}

/** Top action row inside a hero (handoff `.topbar`). */
export function TopBar({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx(styles.topbar, className)}>{children}</div>;
}

/** Hero heading — black on accent (handoff `.h-title`). */
export function HTitle({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx(styles.hTitle, className)}>{children}</div>;
}

/** Small uppercase eyebrow (handoff `.kicker`). */
export function Kicker({ children }: { children: ReactNode }) {
  return <div className={styles.kicker}>{children}</div>;
}

/** Lead paragraph under a display heading (handoff `.lede`). */
export function Lede({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx(styles.lede, className)}>{children}</div>;
}

/** Staggered hero content column (handoff `.hero-content`). */
export function HeroContent({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx('gStagger', styles.heroContent, className)}>{children}</div>;
}

/** Scrolling body region below the hero (handoff `.body`). */
export function RouteBody({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx(styles.body, className)}>{children}</div>;
}

/** Responsive board: single column on phone, multi-column from 640px up. */
export function Board({
  cols,
  stagger = true,
  className,
  children,
}: {
  cols?: 1 | 2;
  stagger?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cx(stagger && 'gStagger', styles.board, className)} data-cols={cols} >
      {children}
    </div>
  );
}

/** Helper: a board child that spans the full grid width. */
export function SpanAll({ className, children, style }: { className?: string; children: ReactNode; style?: CSSProperties }) {
  return <div className={cx(styles.spanAll, className)} style={style}>{children}</div>;
}
