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
import { ListRow } from '@/components/ListRow/ListRow';
import { Tag } from '@/components/Tag/Tag';
import { SpeechBubble } from '@/components/SpeechBubble/SpeechBubble';
import { HomeShortcuts } from './HomeShortcuts';
import { cx } from '@/lib/cx';
import styles from './HomeScreen.module.scss';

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

          <Button variant="light" block icon="play" href="/skills">
            내 스킬 보기
          </Button>
        </HeroContent>
      </Hero>

      <RouteBody>
        <Board>
          <SpanAll>
            <SheetHeader title="바로가기" more={<Link href="/skills">전체 스킬</Link>} />
          </SpanAll>
          <SpanAll className={styles.shortcuts}>
            <HomeShortcuts />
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
