import Link from 'next/link';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/icons';
import { cx } from '@/lib/cx';
import styles from './IconButton.module.scss';

type IconButtonProps = {
  icon: IconName;
  /** `default` translucent-white, `ghost` faint over color, `solid` opaque white. */
  variant?: 'default' | 'ghost' | 'solid';
  label: string;
  /** When set, renders as a navigation Link instead of a button. */
  href?: string;
  onClick?: () => void;
  className?: string;
};

/** Circular header action button (handoff `.icon-btn` / `.icon-btn.ghost`). */
export function IconButton({ icon, variant = 'default', label, href, onClick, className }: IconButtonProps) {
  const classNames = cx(
    styles.iconBtn,
    variant === 'ghost' && styles.ghost,
    variant === 'solid' && styles.solid,
    className,
  );

  if (href) {
    return (
      <Link href={href} aria-label={label} className={classNames}>
        <Icon name={icon} />
      </Link>
    );
  }

  return (
    <button type="button" aria-label={label} onClick={onClick} className={classNames}>
      <Icon name={icon} />
    </button>
  );
}
