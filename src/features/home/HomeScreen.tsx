import Link from 'next/link';
import { AppScreen } from '@/components/AppScreen/AppScreen';
import { Container } from '@/components/Container/Container';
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
import { BottomNav } from '@/components/BottomNav/BottomNav';
import styles from './HomeScreen.module.scss';

const SHORTCUTS = [
  { color: 'coral', emoji: '🍜', name: '맛집', sub: '성수 점심 3곳 대기', href: '/restaurants' },
  { color: 'blue', emoji: '🌿', name: '가볼 곳', sub: '주말 나들이 3곳', href: '/places' },
  { color: 'green', emoji: '🥗', name: '오늘 식단', sub: '1,420 / 2,100 kcal', href: '/diet' },
  { color: 'grape', emoji: '✉️', name: '메일 정리', sub: '확인 필요 3통', href: '/mail' },
  { color: 'amber', emoji: '🧺', name: '장바구니', sub: '2 / 5 담음', href: '/groceries' },
] as const;

const SCHEDULE = [
  { lead: '🗓️', bg: 'var(--brand-soft)', title: '성수 점심 미팅', sub: '12:30 · 서울숲 보울샐러드', soon: true },
  { lead: '🧘', bg: 'var(--grape-soft)', title: '요가 클래스', sub: '19:00 · 성수 필라테스', soon: false },
];

/** Home / morning briefing — full-bleed orange, Charlos hero, shortcut tiles. */
export function HomeScreen() {
  return (
    <AppScreen screenBackground="var(--scr-home)">
      <Container width={680} className={styles.hero}>
        <div className={styles.heroHead}>
          <div className={styles.kicker}>토요일 · 6월 7일</div>
          <div className={styles.heroActions}>
            <IconButton icon="bell" variant="ghost" label="알림" />
            <IconButton icon="user" variant="ghost" label="프로필" />
          </div>
        </div>

        <div className={styles.homeScene}>
          <Cloud className={styles.c1} />
          <Cloud className={styles.c2} />
          <Cloud className={styles.c3} />
          <span className={`${styles.dot} ${styles.d1}`} />
          <span className={`${styles.dot} ${styles.d2}`} />
          <CharlosFace variant="hero" size={168} aria-label="Charlos" />
        </div>

        <div>
          <Display xl>
            좋은 아침이에요,
            <br />
            찰리님 ☀️
          </Display>
          <div className={styles.lede}>
            오늘 일정 3개 · 확인할 메일 3통.
            <br />
            어제보다 2도 따뜻해요.
          </div>
        </div>

        <Button variant="light" block icon="chat" href="/chat">
          차를로스에게 오늘 브리핑 받기
        </Button>
      </Container>

      <div className={styles.sheet}>
        <Container width={960} className={styles.sheetInner}>
          <SheetHeader title="바로가기" more={<Link href="/skills">전체 스킬</Link>} />
          <div className={styles.shortcuts}>
            {SHORTCUTS.map((s) => (
              <SkillTile key={s.name} color={s.color} emoji={s.emoji} name={s.name} sub={s.sub} href={s.href} />
            ))}
          </div>

          <SheetHeader title="오늘 일정" more="3개" className={styles.extra8} />
          <div className={styles.scheduleGrid}>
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
          </div>

          <SpeechBubble className={styles.extra6}>
            날씨 좋아요! 저녁 요가 전에 <strong>서울숲 산책</strong> 어때요? 미팅 장소 바로 옆이에요 🙂
          </SpeechBubble>
        </Container>
      </div>

      <BottomNav active="home" />
    </AppScreen>
  );
}
