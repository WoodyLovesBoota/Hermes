import Link from 'next/link';
import {
  AppScreen,
  Hero,
  TopBar,
  HeroContent,
  RouteBody,
  Board,
  Kicker,
  Lede,
  SpanAll,
} from '@/components/AppScreen/AppScreen';
import { IconButton } from '@/components/IconButton/IconButton';
import { Cloud } from '@/components/Cloud/Cloud';
import { CharlosFace } from '@/components/CharlosFace/CharlosFace';
import { Display } from '@/components/Display/Display';
import { Button } from '@/components/Button/Button';
import { SheetHeader } from '@/components/SheetHeader/SheetHeader';
import { SkillTile } from '@/components/SkillTile/SkillTile';
import { ListRow } from '@/components/ListRow/ListRow';
import { Tag } from '@/components/Tag/Tag';
import { SpeechBubble } from '@/components/SpeechBubble/SpeechBubble';
import type { TileColor } from '@/components/Tile/Tile';
import { cx } from '@/lib/cx';
import styles from './HomeScreen.module.scss';

const SHORTCUTS: Array<{ color: TileColor; emoji: string; name: string; sub: string; href: string }> = [
  { color: 'blue', emoji: '🌿', name: '가볼 곳', sub: '주말 나들이 3곳', href: '/places' },
  { color: 'green', emoji: '🥗', name: '오늘 식단', sub: '1,420 / 2,100 kcal', href: '/diet' },
  { color: 'amber', emoji: '🧺', name: '장바구니', sub: '이번 주 장 볼 거', href: '/groceries' },
  { color: 'teal', emoji: '🧊', name: '냉장고', sub: '곧 먹어야 할 것 3개', href: '/fridge' },
];

const SCHEDULE = [
  { lead: '🗓️', bg: 'var(--brand-soft)', title: '성수 점심 미팅', sub: '12:30 · 서울숲 보울샐러드', soon: true },
  { lead: '🧘', bg: 'var(--grape-soft)', title: '요가 클래스', sub: '19:00 · 성수 필라테스', soon: false },
];

/** Home — morning hero (hot-pink accent), shortcut tiles, today's schedule. */
export function HomeScreen() {
  return (
    <AppScreen accent="brand">
      <Hero>
        <TopBar>
          <Kicker>토요일 · 6월 7일</Kicker>
          <div className={styles.actions}>
            <IconButton icon="bell" variant="ghost" label="알림" />
            <IconButton icon="user" variant="ghost" label="프로필" />
          </div>
        </TopBar>

        <HeroContent>
          <div className={styles.homeScene}>
            <Cloud className={styles.c1} />
            <Cloud className={styles.c2} />
            <Cloud className={styles.c3} />
            <span className={cx(styles.dot, styles.d1)} />
            <span className={cx(styles.dot, styles.d2)} />
            <CharlosFace variant="hero" size={168} aria-label="Charlos" />
          </div>

          <div>
            <Display xl>
              좋은 아침이에요,
              <br />
              찰리님 ☀️
            </Display>
            <Lede className={styles.lede}>
              오늘 일정 3개 · 확인할 메일 3통.
              <br />
              어제보다 2도 따뜻해요.
            </Lede>
          </div>

          <Button variant="light" block icon="play" href="/briefing">
            오늘 브리핑 보기
          </Button>
        </HeroContent>
      </Hero>

      <RouteBody>
        <Board>
          <SpanAll>
            <SheetHeader title="바로가기" more={<Link href="/skills">전체 스킬</Link>} />
          </SpanAll>
          <SpanAll className={styles.shortcuts}>
            {SHORTCUTS.map((s) => (
              <SkillTile key={s.name} color={s.color} emoji={s.emoji} name={s.name} sub={s.sub} href={s.href} />
            ))}
          </SpanAll>

          <SpanAll>
            <SheetHeader title="오늘 일정" more="3개" />
          </SpanAll>
          {SCHEDULE.map((item) => (
            <ListRow
              key={item.title}
              lead={item.lead}
              leadBg={item.bg}
              title={item.title}
              sub={item.sub}
              meta={item.soon ? <Tag variant="amber">곧</Tag> : undefined}
            />
          ))}

          <SpanAll>
            <SpeechBubble>
              날씨 좋아요! 저녁 요가 전에 <strong>서울숲 산책</strong> 어때요? 미팅 장소 바로 옆이에요 🙂
            </SpeechBubble>
          </SpanAll>
        </Board>
      </RouteBody>
    </AppScreen>
  );
}
