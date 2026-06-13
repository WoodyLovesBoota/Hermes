'use client';

import { useEffect, useState } from 'react';
import { AppScreen } from '@/components/AppScreen/AppScreen';
import { Container } from '@/components/Container/Container';
import { SkillHeader } from '@/components/SkillHeader/SkillHeader';
import { SkillScene } from '@/components/SkillScene/SkillScene';
import { Display } from '@/components/Display/Display';
import { FilterChips } from '@/components/FilterChips/FilterChips';
import { PlaceCard } from '@/components/PlaceCard/PlaceCard';
import { Tag } from '@/components/Tag/Tag';
import { CharlosFace } from '@/components/CharlosFace/CharlosFace';
import { BottomNav } from '@/components/BottomNav/BottomNav';
import { listPlaces } from '@/lib/hermes/places';
import type { Place } from '@/lib/hermes/types';
import styles from './PlacesScreen.module.scss';

type Status = 'loading' | 'ready' | 'error';

/** Display-only accent palette — backend places carry no color, so rotate per card. */
const ACCENTS = ['var(--green)', 'var(--amber)', 'var(--blue)', 'var(--coral)'];

function savedLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '저장됨';
  return `${d.getMonth() + 1}월 ${d.getDate()}일 저장`;
}

/** Places to go (blue) — live list backed by the Hermes `/places` API. */
export function PlacesScreen() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setError(null);
    listPlaces({}, controller.signal)
      .then((data) => {
        setPlaces(data);
        setActive(0);
        setStatus('ready');
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : '장소를 불러오지 못했어요.');
        setStatus('error');
      });
    return () => controller.abort();
  }, [reloadKey]);

  // Filter chips are derived from the data's categories (backend has no status field).
  const categories = Array.from(new Set(places.map((p) => p.category)));
  const filters = ['전체', ...categories];
  const activeLabel = filters[active] ?? '전체';
  const visible = active === 0 ? places : places.filter((p) => p.category === activeLabel);

  return (
    <AppScreen screenBackground="var(--bg)">
      <SkillHeader gradient="var(--grad-places)" title={`가볼 곳 · ${places.length}곳`} rightIcon="search" rightLabel="검색">
        <SkillScene emojiLarge="🌅" emojiSmall="🌿" />
        <Display className={styles.display}>주말, 어디 가볼까요?</Display>
      </SkillHeader>

      <Container width={1080} className={styles.body}>
        {status === 'loading' && <p className={styles.state}>장소를 불러오는 중… 🫒</p>}

        {status === 'error' && (
          <div className={styles.state}>
            <p>{error}</p>
            <button type="button" className={styles.retry} onClick={() => setReloadKey((k) => k + 1)}>
              다시 시도
            </button>
          </div>
        )}

        {status === 'ready' && (
          <>
            {filters.length > 1 && (
              <div className={styles.chipsWrap}>
                <FilterChips items={filters} value={active} onChange={setActive} />
              </div>
            )}

            {visible.length > 0 ? (
              <div className={styles.cards}>
                {visible.map((p, i) => (
                  <PlaceCard
                    key={p.id}
                    photo={{ accent: ACCENTS[i % ACCENTS.length], height: 156, image: p.image }}
                    pinColor="var(--blue)"
                    categoryTag={<Tag variant="neutral">{p.category}</Tag>}
                    name={p.name}
                    address={p.query && p.query !== p.name ? p.query : ''}
                    noteTheme="blue"
                    note={p.note?.trim() ? p.note : '저장해 둔 장소예요 🫒'}
                    footerLeft={<Tag variant="neutral">{savedLabel(p.createdAt)}</Tag>}
                    mapsQuery={p.query || p.name}
                  />
                ))}
              </div>
            ) : (
              <div className={styles.empty}>
                <CharlosFace variant="simple" size={72} />
                <p>여기엔 아직 장소가 없어요 🫒</p>
              </div>
            )}
          </>
        )}
      </Container>

      <BottomNav active="grid" />
    </AppScreen>
  );
}
