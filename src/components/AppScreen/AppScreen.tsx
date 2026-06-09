import type { CSSProperties, ReactNode } from 'react';
import { cx } from '@/lib/cx';
import styles from './AppScreen.module.scss';

type AppScreenProps = {
  /** Full-bleed screen background — a token, e.g. `var(--bg)` or `var(--scr-home)`. */
  screenBackground: string;
  className?: string;
  children: ReactNode;
};

/**
 * Responsive app screen: a full-bleed, full-height background that scrolls with
 * the document. Replaces the handoff phone bezel — no notch / fake status bar.
 * Inner content uses <Container> for a readable max-width on wide screens, and
 * each screen's body reserves --nav-clear at the bottom for the floating nav.
 */
export function AppScreen({ screenBackground, className, children }: AppScreenProps) {
  const style = { '--scr': screenBackground } as CSSProperties;
  return (
    <div className={cx(styles.shell, className)} style={style}>
      {children}
    </div>
  );
}
