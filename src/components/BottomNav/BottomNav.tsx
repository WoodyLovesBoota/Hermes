'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/icons';
import { cx } from '@/lib/cx';
import styles from './BottomNav.module.scss';

const SKILL_ROUTES = ['/places', '/diet', '/groceries', '/fridge', '/restaurants', '/mail'];

const ITEMS: Array<{ href: string; icon: IconName; label: string; center?: boolean }> = [
  { href: '/home', icon: 'home', label: '홈' },
  { href: '/chat', icon: 'chat', label: '채팅', center: true },
  { href: '/skills', icon: 'grid', label: '스킬' },
  { href: '/briefing', icon: 'report', label: '브리핑' },
];

/** Floating bottom tab bar (handoff `.bottomnav`). Hidden on desktop (≥1024). */
export function BottomNav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/skills') return pathname.startsWith('/skills') || SKILL_ROUTES.some((r) => pathname.startsWith(r));
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <nav className={styles.navbar}>
      {ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-label={item.label}
          className={cx(item.center && styles.center, isActive(item.href) && styles.active)}
        >
          <Icon name={item.icon} size={25} />
        </Link>
      ))}
    </nav>
  );
}
