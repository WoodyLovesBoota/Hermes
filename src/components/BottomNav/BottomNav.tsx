import Link from 'next/link';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/icons';
import { cx } from '@/lib/cx';
import styles from './BottomNav.module.scss';

type NavKey = 'home' | 'chat' | 'grid' | 'mail';

const ITEMS: Array<{ key: NavKey; href: string; icon: IconName; center?: boolean }> = [
  { key: 'home', href: '/home', icon: 'home' },
  { key: 'chat', href: '/chat', icon: 'chat', center: true },
  { key: 'grid', href: '/skills', icon: 'grid' },
  { key: 'mail', href: '/mail', icon: 'mail' },
];

/** Floating bottom tab navigation (handoff `.navbar`). */
export function BottomNav({ active }: { active: NavKey }) {
  return (
    <nav className={styles.navbar}>
      {ITEMS.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          className={cx(
            item.center && styles.center,
            active === item.key && styles.active,
          )}
        >
          <Icon name={item.icon} size={25} />
        </Link>
      ))}
    </nav>
  );
}
