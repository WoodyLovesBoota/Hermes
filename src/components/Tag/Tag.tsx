import type { ReactNode } from 'react';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/icons';
import { cx } from '@/lib/cx';
import styles from './Tag.module.scss';

export type TagVariant =
  | 'default'
  | 'coral'
  | 'blue'
  | 'green'
  | 'amber'
  | 'grape'
  | 'gold'
  | 'white'
  | 'neutral'
  | 'action';

type TagProps = {
  variant?: TagVariant;
  /** Leading dot (handoff `.tag .dot`). */
  dot?: boolean;
  /** Leading icon. */
  icon?: IconName;
  iconSize?: number;
  children: ReactNode;
  className?: string;
};

const VARIANT_CLASS: Record<TagVariant, string | undefined> = {
  default: undefined,
  coral: styles.coral,
  blue: styles.blue,
  green: styles.green,
  amber: styles.amber,
  grape: styles.grape,
  gold: styles.gold,
  white: styles.white,
  neutral: styles.neutral,
  action: styles.action,
};

/** Pill tag / badge (handoff `.tag` + `.tag-*`). */
export function Tag({ variant = 'default', dot, icon, iconSize = 11, children, className }: TagProps) {
  return (
    <span className={cx(styles.tag, VARIANT_CLASS[variant], className)}>
      {dot && <span className={styles.dot} />}
      {icon && <Icon name={icon} size={iconSize} />}
      {children}
    </span>
  );
}
