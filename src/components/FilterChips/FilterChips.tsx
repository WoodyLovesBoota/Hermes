'use client';

import { Chip } from '@/components/Chip/Chip';
import { cx } from '@/lib/cx';
import styles from './FilterChips.module.scss';

type FilterChipsProps = {
  items: string[];
  /** Active index (controlled). */
  value: number;
  onChange: (index: number) => void;
  /** `scroll` = horizontal scroll row (handoff `.chip-row`); `tabs` = simple flex row. */
  layout?: 'scroll' | 'tabs';
};

/** Single-select filter / tab row (controlled). */
export function FilterChips({ items, value, onChange, layout = 'scroll' }: FilterChipsProps) {
  return (
    <div className={cx(layout === 'scroll' ? styles.row : styles.tabs)}>
      {items.map((label, i) => (
        <Chip key={label} active={i === value} onClick={() => onChange(i)}>
          {label}
        </Chip>
      ))}
    </div>
  );
}
