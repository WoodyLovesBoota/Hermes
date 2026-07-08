'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from '@/components/Icon/Icon';
import { CharlosFace } from '@/components/CharlosFace/CharlosFace';
import type { IconName } from '@/components/icons';
import { collectionAccent, useCollections } from '@/features/collections/CollectionsProvider';
import { cx } from '@/lib/cx';
import styles from './Sidebar.module.scss';

type Primary = { href: string; label: string; icon: IconName };

const PRIMARY: Primary[] = [
  { href: '/home', label: '홈', icon: 'home' },
  { href: '/chat', label: '채팅', icon: 'chat' },
  { href: '/skills', label: '스킬', icon: 'grid' },
];

/** Persistent desktop sidebar (handoff `.sidebar`). Hidden below 1024px. */
export function Sidebar() {
  const pathname = usePathname();
  const { collections } = useCollections();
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
            {item.href === '/skills' && collections && collections.length > 0 && (
              <span className={styles.count}>{collections.length}</span>
            )}
          </Link>
        ))}
      </nav>

      {/* 내 스킬 = 동적 컬렉션 탭. 생성순, SSE 로 실시간 추가/제거된다. */}
      {collections && collections.length > 0 && (
        <div className={styles.group}>
          <div className={styles.label}>내 스킬</div>
          {collections.map((c, i) => {
            const href = `/c/${c.name}`;
            const accent = collectionAccent(i);
            return (
              <Link
                key={c.name}
                href={href}
                data-accent={accent}
                className={cx(styles.item, isActive(href) && styles.active)}
              >
                <span className={styles.dot} style={{ background: `var(--${accent})` }} />
                {c.display_name}
              </Link>
            );
          })}
        </div>
      )}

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
