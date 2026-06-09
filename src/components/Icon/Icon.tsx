import type { CSSProperties } from 'react';
import type { IconName } from '@/components/icons';
import { cx } from '@/lib/cx';
import styles from './Icon.module.scss';

type IconProps = {
  name: IconName;
  /** Square size in px. Defaults to the handoff `.ico` size of 22px. */
  size?: number;
  /** Overrides the icon color (otherwise inherits currentColor). */
  color?: string;
  className?: string;
};

/**
 * Rounded line icon referencing the shared sprite (<IconSprite/>).
 * Mirrors handoff `<svg class="ico"><use href="#ic-…"/></svg>`.
 * Size/color are injected as CSS variables (the one inline-style exception
 * AGENTS.md allows — runtime values surfaced as custom properties).
 */
export function Icon({ name, size, color, className }: IconProps) {
  const style: CSSProperties = {};
  if (size !== undefined) (style as Record<string, string>)['--icon-size'] = `${size}px`;
  if (color) (style as Record<string, string>)['--icon-color'] = color;

  return (
    <svg className={cx(styles.ico, className)} style={style} aria-hidden="true">
      <use href={`#ic-${name}`} />
    </svg>
  );
}
