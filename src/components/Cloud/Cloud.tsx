import { cx } from '@/lib/cx';
import styles from './Cloud.module.scss';

/** Soft white cloud puff (handoff `.cloud`). Position via `className` from the parent. */
export function Cloud({ className }: { className?: string }) {
  return <div className={cx(styles.cloud, className)} />;
}
