import type { ReactNode } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/icons';
import { cx } from '@/lib/cx';
import styles from './Button.module.scss';

type ButtonProps = {
  variant: 'light' | 'dark';
  /** Full-width (handoff `.m-btn-full`). */
  block?: boolean;
  icon?: IconName;
  children: ReactNode;
  onClick?: () => void;
  /** When set, renders as a navigation Link. */
  href?: string;
  className?: string;
};

/** Rounded pill button (handoff `.m-btn` + `.m-btn-light` / `.m-btn-dark`). */
export function Button({ variant, block, icon, children, onClick, href, className }: ButtonProps) {
  const classNames = cx(
    styles.mBtn,
    variant === 'light' ? styles.light : styles.dark,
    block && styles.full,
    className,
  );
  const inner = (
    <>
      {icon && <Icon name={icon} />}
      {children}
    </>
  );

  if (href) {
    return (
      <Link href={href} onClick={onClick} className={classNames}>
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={classNames}>
      {inner}
    </button>
  );
}
