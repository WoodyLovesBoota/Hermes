import type { CSSProperties } from 'react';
import { cx } from '@/lib/cx';
import styles from './CharlosFace.module.scss';

type CharlosFaceProps = {
  /** `hero` = full olive character (stem, leaf, blush). `simple` = mini face. */
  variant?: 'hero' | 'simple';
  /** Square size in px. */
  size: number;
  /** Apply the soft drop shadow (defaults on for hero, off for simple). */
  withShadow?: boolean;
  className?: string;
  'aria-label'?: string;
};

/**
 * Charlos — the olive mascot. Drawn from simple shapes (ellipse + arcs), a
 * placeholder for real flat illustration later. Ported verbatim from the
 * handoff SVGs; colors reference the --olive* tokens.
 */
export function CharlosFace({
  variant = 'simple',
  size,
  withShadow,
  className,
  'aria-label': ariaLabel,
}: CharlosFaceProps) {
  const shadow = withShadow ?? variant === 'hero';
  const style = { '--face-size': `${size}px` } as CSSProperties;
  const labelProps = ariaLabel
    ? { role: 'img' as const, 'aria-label': ariaLabel }
    : { 'aria-hidden': true as const };

  if (variant === 'hero') {
    return (
      <svg
        viewBox="0 0 168 168"
        className={cx(styles.face, shadow && styles.shadow, className)}
        style={style}
        {...labelProps}
      >
        <path d="M84 30 q0 -12 11 -17" stroke="var(--olive-stem)" strokeWidth="6" fill="none" strokeLinecap="round" />
        <path d="M95 11 q12 -3 16 4 q-9 7 -16 -4 Z" fill="var(--olive)" />
        <ellipse cx="84" cy="92" rx="58" ry="60" fill="var(--olive)" />
        <ellipse cx="84" cy="92" rx="58" ry="60" fill="none" stroke="var(--olive-stroke)" strokeWidth="3" />
        <ellipse cx="62" cy="66" rx="17" ry="12" fill="#fff" opacity=".22" />
        <path d="M55 88 q10 13 20 0" stroke="var(--olive-ink)" strokeWidth="6.5" fill="none" strokeLinecap="round" />
        <path d="M93 88 q10 13 20 0" stroke="var(--olive-ink)" strokeWidth="6.5" fill="none" strokeLinecap="round" />
        <circle cx="53" cy="108" r="8" fill="var(--olive-blush)" opacity=".45" />
        <circle cx="115" cy="108" r="8" fill="var(--olive-blush)" opacity=".45" />
        <path d="M66 110 q18 18 36 0" stroke="var(--olive-ink)" strokeWidth="6.5" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 168 168"
      className={cx(styles.face, shadow && styles.shadow, className)}
      style={style}
      {...labelProps}
    >
      <ellipse cx="84" cy="88" rx="64" ry="66" fill="var(--olive)" />
      <path d="M52 84 q11 14 22 0M94 84 q11 14 22 0" stroke="var(--olive-ink)" strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M64 110 q20 18 40 0" stroke="var(--olive-ink)" strokeWidth="8" fill="none" strokeLinecap="round" />
    </svg>
  );
}
