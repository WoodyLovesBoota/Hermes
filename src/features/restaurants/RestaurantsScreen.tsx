'use client';

import { useState, type ReactNode } from 'react';
import { AppScreen } from '@/components/AppScreen/AppScreen';
import { Container } from '@/components/Container/Container';
import { SkillHeader } from '@/components/SkillHeader/SkillHeader';
import { SkillScene } from '@/components/SkillScene/SkillScene';
import { Display } from '@/components/Display/Display';
import { FilterChips } from '@/components/FilterChips/FilterChips';
import { PlaceCard } from '@/components/PlaceCard/PlaceCard';
import { Tag, type TagVariant } from '@/components/Tag/Tag';
import { Icon } from '@/components/Icon/Icon';
import { CharlosFace } from '@/components/CharlosFace/CharlosFace';
import { BottomNav } from '@/components/BottomNav/BottomNav';
import styles from './RestaurantsScreen.module.scss';

type Category = '한식' | '양식' | '일식' | '카페';

type Restaurant = {
  accent: string;
  category: Category;
  pick?: boolean;
  rating: string;
  tag: { variant: TagVariant; label: string };
  name: string;
  address: string;
  noteTheme: 'coral' | 'blue' | 'green';
  note: ReactNode;
  price: string;
};

const RESTAURANTS: Restaurant[] = [
  {
    accent: 'var(--coral)', category: '한식', pick: true, rating: '4.6',
    tag: { variant: 'coral', label: '한식' }, name: '소문난성수감자탕',
    address: '성수일로 88 · 도보 4분', noteTheme: 'coral',
    note: (<><strong>미팅 장소 도보 4분.</strong> 점심 줄 짧아 여유로워요.</>),
    price: '~9,000원',
  },
  {
    accent: 'var(--green)', category: '양식', rating: '4.4',
    tag: { variant: 'green', label: '샐러드' }, name: '서울숲 보울샐러드',
    address: '왕십리로 83-21 · 도보 6분', noteTheme: 'green',
    note: '칼로리 부담 적고 단백질 옵션이 좋아요. 미팅용 추천!',
    price: '~480kcal',
  },
  {
    accent: 'var(--blue)', category: '일식', rating: '4.5',
    tag: { variant: 'blue', label: '일식' }, name: '성수동 우동가게',
    address: '연무장길 41 · 도보 8분', noteTheme: 'blue',
    note: '붓카케 우동이 시그니처. 자리 회전 빨라 점심에 좋아요.',
    price: '~11,000원',
  },
  {
    accent: 'var(--amber)', category: '카페', pick: true, rating: '4.7',
    tag: { variant: 'amber', label: '카페' }, name: '어니언 성수',
    address: '아차산로9길 8 · 도보 7분', noteTheme: 'coral',
    note: (<><strong>시그니처 팡도르</strong> 추천! 미팅 전 커피 한 잔 좋아요.</>),
    price: '~6,500원',
  },
  {
    accent: 'var(--grape)', category: '카페', rating: '4.3',
    tag: { variant: 'grape', label: '카페' }, name: '대림창고 갤러리카페',
    address: '성수이로 78 · 도보 10분', noteTheme: 'blue',
    note: '넓고 한적해서 노트북 작업도 좋아요. 브런치 가능.',
    price: '~12,000원',
  },
  {
    accent: 'var(--coral)', category: '한식', rating: '4.5',
    tag: { variant: 'coral', label: '한식' }, name: '성수족발',
    address: '성수일로4길 9 · 도보 6분', noteTheme: 'green',
    note: '점심 특선이 가성비 좋아요. 단체석도 있어요.',
    price: '~13,000원',
  },
];

const FILTERS: Array<{ label: string; match: (r: Restaurant) => boolean }> = [
  { label: '전체', match: () => true },
  { label: '한식', match: (r) => r.category === '한식' },
  { label: '양식', match: (r) => r.category === '양식' },
  { label: '일식', match: (r) => r.category === '일식' },
  { label: '카페', match: (r) => r.category === '카페' },
  { label: '⭐ PICK', match: (r) => Boolean(r.pick) },
];

/** Restaurants (coral) — working category filter + responsive card grid. */
export function RestaurantsScreen() {
  const [active, setActive] = useState(0);
  const list = RESTAURANTS.filter(FILTERS[active].match);

  return (
    <AppScreen screenBackground="var(--bg)">
      <SkillHeader gradient="var(--grad-restaurants)" title="맛집 · 12곳" rightIcon="search" rightLabel="검색">
        <SkillScene emojiLarge="🍜" emojiSmall="🍲" />
        <Display className={styles.display}>어디서 먹을까요?</Display>
      </SkillHeader>

      <Container width={1080} className={styles.body}>
        <div className={styles.chipsWrap}>
          <FilterChips items={FILTERS.map((f) => f.label)} value={active} onChange={setActive} />
        </div>

        {list.length > 0 ? (
          <div className={styles.cards}>
            {list.map((r) => (
              <PlaceCard
                key={r.name}
                photo={{
                  accent: r.accent,
                  height: 150,
                  overlay: (
                    <>
                      {r.pick && (
                        <Tag variant="gold" icon="star" className={styles.pick}>
                          PICK
                        </Tag>
                      )}
                      <span className={styles.rating}>
                        <Icon name="star" size={13} color="var(--amber)" />
                        {r.rating}
                      </span>
                    </>
                  ),
                }}
                pinColor="var(--coral)"
                categoryTag={<Tag variant={r.tag.variant}>{r.tag.label}</Tag>}
                name={r.name}
                address={r.address}
                noteTheme={r.noteTheme}
                note={r.note}
                footerLeft={<Tag variant="neutral">{r.price}</Tag>}
                mapsQuery={r.name}
              />
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <CharlosFace variant="simple" size={72} />
            <p>이 카테고리엔 아직 추천이 없어요 🫒</p>
          </div>
        )}
      </Container>

      <BottomNav active="grid" />
    </AppScreen>
  );
}
