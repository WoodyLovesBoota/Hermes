import type { ReactNode } from 'react';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/icons';
import { cx } from '@/lib/cx';
import styles from './Chip.module.scss';

type ChipProps = {
  active?: boolean;
  icon?: IconName;
  iconColor?: string;
  iconSize?: number;
  children: ReactNode;
  onClick?: () => void;
  className?: string;
};

/** Pill chip for filters / quick actions (handoff `.chip` / `.chip.active`). */
export function Chip({ active, icon, iconColor, iconSize = 16, children, onClick, className }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(styles.chip, active && styles.active, className)}
    >
      {icon && <Icon name={icon} size={iconSize} color={iconColor} />}
      {children}
    </button>
  );
}
