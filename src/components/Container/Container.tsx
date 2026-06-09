import type { CSSProperties, ReactNode } from 'react';
import { cx } from '@/lib/cx';
import styles from './Container.module.scss';

type ContainerProps = {
  /** Max content width in px (defaults to 1080). */
  width?: number;
  className?: string;
  children: ReactNode;
};

/** Centered, responsive max-width content column with fluid side padding. */
export function Container({ width, className, children }: ContainerProps) {
  const style = width !== undefined ? ({ '--cw': `${width}px` } as CSSProperties) : undefined;
  return (
    <div className={cx(styles.container, className)} style={style}>
      {children}
    </div>
  );
}
