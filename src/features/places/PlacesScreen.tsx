'use client';

import { useState } from 'react';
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
import styles from './PlacesScreen.module.scss';

type Status = 'upcoming' | 'visited';

type Place = {
  accent: string;
  saturate?: boolean;
  status: Status;
  mood: string;
  category: string;
  name: string;
  address: string;
  note: string;
  /** Duration label (upcoming) or visit date (visited). */
  footerText: string;
};

const PLACES: Place[] = [
  {
    accent: 'var(--green)', status: 'upcoming', mood: '🌿', category: '식물원 · 산책',
    name: '서울식물원', address: '강서구 마곡동로 161',
    note: '주말 오전이 한산해요. 온실은 입장권 미리 예매 추천!', footerText: '반나절 코스',
  },
  {
    accent: 'var(--amber)', status: 'upcoming', mood: '🌅', category: '전망 · 야경',
    name: '노들섬', address: '용산구 양녕로 445',
    note: '해질녘 라이브 공연 자주 있어요. 노을 명당!', footerText: '저녁 코스',
  },
  {
    accent: 'var(--blue)', status: 'upcoming', mood: '🚲', category: '한강 · 자전거',
    name: '뚝섬 한강공원', address: '광진구 강변북로 일대',
    note: '자전거 대여 추천. 일몰 피크닉도 좋아요.', footerText: '반나절 코스',
  },
  {
    accent: 'var(--coral)', saturate: true, status: 'visited', mood: '☕️', category: '카페거리 · 산책',
    name: '성수 연무장길', address: '성동구 연무장길 일대',
    note: '지난주 다녀왔죠! 팝업 많아서 또 가도 새로울 거예요.', footerText: '5월 31일 방문',
  },
  {
    accent: 'var(--green)', saturate: true, status: 'visited', mood: '🌳', category: '공원 · 산책',
    name: '서울숲', address: '성동구 뚝섬로 273',
    note: '런치 후 산책 코스로 자주 가시죠. 사슴 방사장 인기!', footerText: '4월 20일 방문',
  },
];

const FILTERS: Array<{ label: string; match: (p: Place) => boolean }> = [
  { label: '전체', match: () => true },
  { label: '가볼 예정', match: (p) => p.status === 'upcoming' },
  { label: '다녀옴', match: (p) => p.status === 'visited' },
];

/** Places to go (blue) — working status filter + responsive card grid. */
export function PlacesScreen() {
  const [active, setActive] = useState(0);
  const list = PLACES.filter(FILTERS[active].match);

  return (
    <AppScreen screenBackground="var(--bg)">
      <SkillHeader gradient="var(--grad-places)" title="가볼 곳 · 7곳" rightIcon="search" rightLabel="검색">
        <SkillScene emojiLarge="🌅" emojiSmall="🌿" />
        <Display className={styles.display}>주말, 어디 가볼까요?</Display>
      </SkillHeader>

      <Container width={1080} className={styles.body}>
        <div className={styles.chipsWrap}>
          <FilterChips items={FILTERS.map((f) => f.label)} value={active} onChange={setActive} />
        </div>

        {list.length > 0 ? (
          <div className={styles.cards}>
            {list.map((p) => (
              <PlaceCard
                key={p.name}
                photo={{
                  accent: p.accent,
                  height: 156,
                  saturate: p.saturate,
                  overlay: (
                    <>
                      <span className={styles.status}>
                        {p.status === 'upcoming' ? (
                          <Tag variant="blue" dot>
                            가볼 예정
                          </Tag>
                        ) : (
                          <Tag variant="green" icon="check">
                            다녀옴
                          </Tag>
                        )}
                      </span>
                      <span className={styles.mood}>{p.mood}</span>
                    </>
                  ),
                }}
                pinColor="var(--blue)"
                categoryTag={<Tag variant="neutral">{p.category}</Tag>}
                name={p.name}
                address={p.address}
                noteTheme="blue"
                note={p.note}
                footerLeft={
                  p.status === 'visited' ? (
                    <Tag variant="green" icon="check" iconSize={12}>
                      {p.footerText}
                    </Tag>
                  ) : (
                    <Tag variant="neutral">{p.footerText}</Tag>
                  )
                }
                mapsQuery={p.name}
              />
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <CharlosFace variant="simple" size={72} />
            <p>여기엔 아직 장소가 없어요 🫒</p>
          </div>
        )}
      </Container>

      <BottomNav active="grid" />
    </AppScreen>
  );
}
