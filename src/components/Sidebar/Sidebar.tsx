'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/Icon/Icon';
import { CharlosFace } from '@/components/CharlosFace/CharlosFace';
import type { IconName } from '@/components/icons';
import { cx } from '@/lib/cx';
import styles from './Sidebar.module.scss';

type Primary = { href: string; label: string; icon: IconName; count?: string };
type Skill = { href: string; label: string; accent: string; count: string };

const PRIMARY: Primary[] = [
  { href: '/home', label: '홈', icon: 'home' },
  { href: '/chat', label: '채팅', icon: 'chat', count: '1' },
  { href: '/skills', label: '스킬', icon: 'grid', count: '4' },
  { href: '/briefing', label: '오늘 브리핑', icon: 'report' },
];

const SKILLS: Skill[] = [
  { href: '/places', label: '가볼 곳', accent: 'blue', count: '7' },
  { href: '/diet', label: '식단 관리', accent: 'green', count: '68%' },
  { href: '/groceries', label: '장바구니', accent: 'amber', count: '9' },
  { href: '/fridge', label: '냉장고', accent: 'teal', count: '23' },
];

/** Persistent desktop sidebar (handoff `.sidebar`). Hidden below 1024px. */
export function Sidebar() {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <aside className={styles.sidebar}>
      <Link href="/home" className={styles.brand}>
        <span className={styles.mark}>C</span>
        <span>
          <span className={styles.wm}>Charlos</span>
          <span className={styles.sub}>차를로스 · Hermes Agent</span>
        </span>
      </Link>

      <nav className={styles.group}>
        {PRIMARY.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cx(styles.item, isActive(item.href) && styles.active)}
          >
            <Icon name={item.icon} size={22} className={styles.ico} />
            {item.label}
            {item.count && <span className={styles.count}>{item.count}</span>}
          </Link>
        ))}
      </nav>

      <div className={styles.group}>
        <div className={styles.label}>내 스킬</div>
        {SKILLS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            data-accent={item.accent}
            className={cx(styles.item, isActive(item.href) && styles.active)}
          >
            <span className={styles.dot} style={{ background: `var(--${item.accent})` }} />
            {item.label}
            <span className={styles.count}>{item.count}</span>
          </Link>
        ))}
      </div>

      <div className={styles.foot}>
        <div className={styles.card}>
          <CharlosFace variant="simple" size={34} />
          <div>
            <div className={styles.scT}>● 온라인</div>
            <div className={styles.scS}>Mac mini · 차를로스</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
