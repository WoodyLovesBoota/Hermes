import { AppScreen } from '@/components/AppScreen/AppScreen';
import { Container } from '@/components/Container/Container';
import { SkillHeader } from '@/components/SkillHeader/SkillHeader';
import { Display } from '@/components/Display/Display';
import { SheetHeader } from '@/components/SheetHeader/SheetHeader';
import { SkillCard, type SkillColor } from '@/components/SkillCard/SkillCard';
import { SpeechBubble } from '@/components/SpeechBubble/SpeechBubble';
import { Button } from '@/components/Button/Button';
import { Cloud } from '@/components/Cloud/Cloud';
import { BottomNav } from '@/components/BottomNav/BottomNav';
import { cx } from '@/lib/cx';
import styles from './SkillsScreen.module.scss';

const SKILLS: Array<{
  color: SkillColor;
  emoji: string;
  name: string;
  sub: string;
  count: string;
  href: string;
  live?: string;
}> = [
  { color: 'coral', emoji: '🍜', name: '맛집', live: '점심', sub: '성수 미팅 근처 추천 12곳', count: '12곳', href: '/restaurants' },
  { color: 'blue', emoji: '🌿', name: '가볼 곳', sub: '주말 나들이 코스 7곳', count: '7곳', href: '/places' },
  { color: 'green', emoji: '🥗', name: '식단 관리', sub: '오늘 1,420 / 2,100 kcal', count: '68%', href: '/diet' },
  { color: 'amber', emoji: '🧺', name: '장바구니', sub: '이번 주 장 볼 거 · 자동 4건', count: '9개', href: '/groceries' },
  { color: 'teal', emoji: '🧊', name: '냉장고', live: 'D-1', sub: '총 23개 · 곧 먹어야 할 것 3개', count: '23개', href: '/fridge' },
  { color: 'grape', emoji: '✉️', name: '메일 정리', sub: '중요 메일만 추렸어요', count: '3통', href: '/mail' },
];

/** Skills hub — lists every active skill; the grid tab lands here before any detail screen. */
export function SkillsScreen() {
  return (
    <AppScreen screenBackground="var(--bg)">
      <SkillHeader
        gradient="var(--grad-skills)"
        title="스킬"
        rightIcon="search"
        rightLabel="검색"
        back={false}
        paddingBottom={22}
        width={1000}
      >
        <div className={styles.scene}>
          <Cloud className={styles.c1} />
          <Cloud className={styles.c2} />
          <span className={cx(styles.bubble, styles.be1)}>🍜</span>
          <span className={cx(styles.bubble, styles.be2)}>🌿</span>
          <span className={cx(styles.bubble, styles.be3)}>🥗</span>
          <span className={cx(styles.bubble, styles.be4)}>✉️</span>
        </div>
        <Display>
          무엇을
          <br />
          도와드릴까요?
        </Display>
      </SkillHeader>

      <Container width={1000} className={styles.body}>
        <SheetHeader title="내 스킬" more="6개 활성화" />

        <div className={styles.list}>
          {SKILLS.map((s) => (
            <SkillCard
              key={s.name}
              color={s.color}
              emoji={s.emoji}
              name={s.name}
              sub={s.sub}
              count={s.count}
              href={s.href}
              live={s.live}
            />
          ))}
        </div>

        <SpeechBubble className={styles.say}>
          필요한 스킬이 더 있나요? <strong>채팅으로 말</strong>해주시면 새 스킬을 추가해드릴게요 🙂
        </SpeechBubble>

        <Button variant="light" block icon="plus" href="/chat">
          스킬 추가하기
        </Button>
      </Container>

      <BottomNav active="grid" />
    </AppScreen>
  );
}
