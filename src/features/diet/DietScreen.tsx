import type { CSSProperties } from 'react';
import { AppScreen } from '@/components/AppScreen/AppScreen';
import { Container } from '@/components/Container/Container';
import { SkillHeader } from '@/components/SkillHeader/SkillHeader';
import { Display } from '@/components/Display/Display';
import { SheetHeader } from '@/components/SheetHeader/SheetHeader';
import { SpeechBubble } from '@/components/SpeechBubble/SpeechBubble';
import { BottomNav } from '@/components/BottomNav/BottomNav';
import { cx } from '@/lib/cx';
import styles from './DietScreen.module.scss';

const MACROS = [
  { nm: '단백질', w: 72, vl: '86g' },
  { nm: '탄수', w: 54, vl: '142g' },
  { nm: '지방', w: 40, vl: '38g' },
];

const MEALS = [
  { mb: '아침', mt: '그릭요거트 볼 + 그래놀라', ms: '단백질 18g · 완료', mc: '320', muted: false },
  { mb: '점심', mt: '서울숲 보울샐러드', ms: '단백질 38g · 완료', mc: '480', muted: false },
  { mb: '저녁', mt: '두부김치 + 현미밥', ms: '예정 · 단백질 22g', mc: '~520', muted: true },
];

const DAYS = [
  { dl: '목', today: false, items: [['요거트 볼', '310'], ['소바 정식', '470'], ['고구마+계란', '390']] },
  { dl: '금', today: false, items: [['아보카도 토스트', '360'], ['쌀국수', '500'], ['연두부 샐러드', '360']] },
  { dl: '토 · 오늘', today: true, items: [['그릭요거트 볼', '320'], ['보울샐러드', '480'], ['두부김치', '520']] },
  { dl: '일', today: false, items: [['미정', '—'], ['외식 예정', '—'], ['미정', '—']] },
];

/** Diet (green) — calorie ring hero, today's meals, weekly strip. */
export function DietScreen() {
  return (
    <AppScreen screenBackground="var(--bg)">
      <SkillHeader gradient="var(--grad-diet)" title="식단 관리" rightIcon="plus" rightLabel="기록 추가" paddingBottom={22} width={720}>
        <Display>
          오늘도 가볍게,
          <br />
          잘 먹고 있어요 🥗
        </Display>

        <div className={styles.nutriCard}>
          <div className={styles.ring} style={{ '--p': '68' } as CSSProperties}>
            <div className={styles.ringIn}>
              <div className={styles.n}>1,420</div>
              <div className={styles.u}>/ 2,100 kcal</div>
            </div>
          </div>
          <div className={styles.macros}>
            {MACROS.map((m) => (
              <div key={m.nm} className={styles.macro}>
                <span className={styles.nm}>{m.nm}</span>
                <div className={styles.bar}>
                  <span style={{ '--w': `${m.w}%` } as CSSProperties} />
                </div>
                <span className={styles.vl}>{m.vl}</span>
              </div>
            ))}
          </div>
        </div>
      </SkillHeader>

      <Container width={720} className={styles.body}>
        <SheetHeader title="오늘 식단" more="2/3 기록" />
        <div className={styles.meals}>
          {MEALS.map((meal) => (
            <div key={meal.mb} className={cx(styles.meal, meal.muted && styles.mealMuted)}>
              <div className={cx(styles.mb, meal.muted && styles.mbMuted)}>{meal.mb}</div>
              <div className={styles.mi}>
                <div className={styles.mt}>{meal.mt}</div>
                <div className={styles.ms}>{meal.ms}</div>
              </div>
              <div className={cx(styles.mc, meal.muted && styles.mcMuted)}>
                {meal.mc}
                <small> kcal</small>
              </div>
            </div>
          ))}
        </div>

        <SheetHeader title="이번 주" more="6월 2 – 8일" className={styles.extra8} />
        <div className={styles.weekScroll}>
          {DAYS.map((day) => (
            <div key={day.dl} className={cx(styles.day, day.today && styles.today)}>
              <div className={styles.dl}>{day.dl}</div>
              {day.items.map(([menu, kcal], i) => (
                <div key={i} className={styles.dm}>
                  {menu}
                  <small>{kcal}</small>
                </div>
              ))}
            </div>
          ))}
        </div>

        <SpeechBubble className={styles.extra6}>
          단백질은 순조로워요. 저녁에 탄수만 조금 더 채우면 딱 맞아요 🙂
        </SpeechBubble>
      </Container>

      <BottomNav active="grid" />
    </AppScreen>
  );
}
