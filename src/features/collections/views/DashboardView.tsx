'use client';

import type { CSSProperties } from 'react';
import { cx } from '@/lib/cx';
import type { Collection, CollectionField, CollectionItem } from '@/lib/hermes/collections';
import { dashboardRoles } from './roles';
import styles from './DashboardView.module.scss';

type Props = {
  collection: Collection;
  items: CollectionItem[];
};

function num(value: unknown): number | null {
  const n = typeof value === 'number' ? value : Number(String(value ?? ''));
  return Number.isFinite(n) ? n : null;
}

const fmt = new Intl.NumberFormat('ko-KR');
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

const TILE_CLASSES = ['t0', 't1', 't2'] as const;

/**
 * 대시보드 뷰 (handoff 1g) — 최신 아이템의 number 필드가 주인공.
 * 히어로 수치(+goal 필드가 있으면 진행률 바), 나머지 number 는 미니 타일,
 * 최근 7개 아이템의 히어로 값 추이를 막대 차트로 그린다.
 * (number 필드가 없는 컬렉션은 CollectionScreen 이 카드 뷰로 폴백한다.)
 */
export function DashboardView({ collection, items }: Props) {
  const roles = dashboardRoles(collection);

  // 목록 순서를 믿지 않고 date 필드(없으면 created_at) 기준 최신순으로 재정렬 —
  // 한 배치로 삽입된 아이템들은 created_at 이 같아 순서가 불안정하다.
  const timeOf = (item: CollectionItem) => {
    const raw = roles.date ? item.data[roles.date.key] ?? item.created_at : item.created_at;
    const t = new Date(String(raw)).getTime();
    return Number.isNaN(t) ? 0 : t;
  };
  const ordered = [...items].sort((a, b) => timeOf(b) - timeOf(a));
  const latest = ordered[0];
  if (!roles.hero || !latest) return null;

  const heroValue = num(latest.data[roles.hero.key]) ?? 0;
  const goalValue = roles.goal ? num(latest.data[roles.goal.key]) : null;
  const heroPct =
    goalValue && goalValue > 0 ? Math.min(100, Math.round((heroValue / goalValue) * 100)) : null;

  // 추이: 최근 7개를 시간순(과거→최신)으로. 마지막(최신) 막대를 강조한다.
  const trend = ordered.slice(0, 7).reverse();
  const trendValues = trend.map((item) => num(item.data[roles.hero!.key]) ?? 0);
  const trendMax = Math.max(...trendValues, goalValue ?? 0, 1);

  const dayOf = (item: CollectionItem) => {
    const raw = roles.date ? item.data[roles.date.key] ?? item.created_at : item.created_at;
    const date = new Date(String(raw));
    return Number.isNaN(date.getTime()) ? '·' : WEEKDAYS[date.getDay()];
  };

  const tileMax = (field: CollectionField) =>
    Math.max(...items.map((item) => num(item.data[field.key]) ?? 0), 1);

  return (
    <div className={styles.dashboard}>
      <div className={styles.heroCard}>
        <div className={styles.heroLabel}>
          {roles.hero.label}
          {heroPct !== null && <span className={styles.heroPct}>{heroPct}%</span>}
        </div>
        <div className={styles.heroValue}>
          {fmt.format(heroValue)}
          {goalValue !== null && goalValue !== 0 && (
            <span className={styles.heroGoal}>/ {fmt.format(goalValue)}</span>
          )}
        </div>
        {heroPct !== null && (
          <div className={styles.track}>
            <span className={styles.fill} style={{ '--w': `${heroPct}%` } as CSSProperties} />
          </div>
        )}
      </div>

      {roles.tiles.length > 0 && (
        <div className={styles.tiles} data-count={roles.tiles.length}>
          {roles.tiles.map((field, i) => {
            const value = num(latest.data[field.key]) ?? 0;
            const pct = Math.min(100, Math.round((value / tileMax(field)) * 100));
            return (
              <div key={field.key} className={styles.tile}>
                <span className={styles.tileLabel}>{field.label}</span>
                <span className={styles.tileValue}>{fmt.format(value)}</span>
                <div className={styles.miniTrack}>
                  <span
                    className={cx(styles.miniFill, styles[TILE_CLASSES[i % TILE_CLASSES.length]])}
                    style={{ '--w': `${pct}%` } as CSSProperties}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {trend.length > 1 && (
        <div className={styles.chartCard}>
          <div className={styles.chartHead}>
            <span>최근 추이 · {roles.hero.label}</span>
            {goalValue !== null && goalValue !== 0 && (
              <span className={styles.chartGoal}>목표 {fmt.format(goalValue)}</span>
            )}
          </div>
          <div className={styles.bars}>
            {trend.map((item, i) => (
              <div key={item.id} className={styles.barCol}>
                <div
                  className={cx(styles.bar, i === trend.length - 1 && styles.barLast)}
                  style={
                    {
                      '--h': `${Math.max(4, Math.round((trendValues[i] / trendMax) * 100))}%`,
                    } as CSSProperties
                  }
                />
                <span className={cx(styles.barLabel, i === trend.length - 1 && styles.barLabelLast)}>
                  {dayOf(item)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
