import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import styles from './Display.module.scss';

type DisplayProps = {
  /** Larger 42px size (handoff `.display-xl`). */
  xl?: boolean;
  className?: string;
  children: ReactNode;
};

/** Big friendly heading (handoff `.display` / `.display-xl`). */
export function Display({ xl, className, children }: DisplayProps) {
  return <div className={cx(styles.display, xl && styles.xl, className)}>{children}</div>;
}
