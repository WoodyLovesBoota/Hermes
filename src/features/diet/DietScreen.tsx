'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { AppScreen, RouteBody, Board, SpanAll } from '@/components/AppScreen/AppScreen';
import { SkillHeader } from '@/components/SkillHeader/SkillHeader';
import { Display } from '@/components/Display/Display';
import { SheetHeader } from '@/components/SheetHeader/SheetHeader';
import { SpeechBubble } from '@/components/SpeechBubble/SpeechBubble';
import { cx } from '@/lib/cx';
import { listFoodLogs } from '@/lib/hermes/food-logs';
import type { FoodLog } from '@/lib/hermes/types';
import styles from './DietScreen.module.scss';

type Status = 'loading' | 'ready' | 'error';

/** 백엔드에 목표값이 없어 임시 상수 (목표 API 가 생기면 교체). */
const DAILY_GOAL = { kcal: 2100, protein: 120, carbs: 250, fat: 60 };

const WEEKDAY = ['일', '월', '화', '수', '목', '금', '토'];

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

/** food 문자열이 "끼니: 내용" 형태면 끼니 배지로 분리. (예: "저녁: 치킨너겟…") */
function parseMeal(food: string): { badge: string; title: string } {
  const idx = food.indexOf(':');
  if (idx > 0 && idx <= 5) {
    return { badge: food.slice(0, idx).trim(), title: food.slice(idx + 1).trim() || food };
  }
  return { badge: '식사', title: food };
}

function dateLabel(iso: string): string {
  const d = new Date(iso);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

const round = (n: number | undefined) => Math.round(n ?? 0);

/** Diet (green) — calorie ring + macros from today's `food_logs`, today's meals, weekly strip. */
export function DietScreen() {
  const [logs, setLogs] = useState<FoodLog[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setError(null);
    listFoodLogs({ take: 200 }, controller.signal)
      .then((data) => {
        setLogs(data);
        setStatus('ready');
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : '식단 기록을 불러오지 못했어요.');
        setStatus('error');
      });
    return () => controller.abort();
  }, [reloadKey]);

  const today = todayKey();
  const todayLogs = logs.filter((l) => l.loggedDate === today);

  const sumOf = (key: 'kcal' | 'protein' | 'carbs' | 'fat') =>
    todayLogs.reduce((acc, l) => acc + (l[key] ?? 0), 0);
  const kcal = round(sumOf('kcal'));
  const protein = round(sumOf('protein'));
  const carbs = round(sumOf('carbs'));
  const fat = round(sumOf('fat'));
  const kcalPct = Math.min(100, Math.round((kcal / DAILY_GOAL.kcal) * 100));

  const macros = [
    { nm: '단백질', g: protein, goal: DAILY_GOAL.protein },
    { nm: '탄수', g: carbs, goal: DAILY_GOAL.carbs },
    { nm: '지방', g: fat, goal: DAILY_GOAL.fat },
  ];

  // Group all logs by date for the weekly strip (most recent 7 days present in data).
  const byDate = new Map<string, FoodLog[]>();
  for (const l of logs) {
    if (!l.loggedDate) continue;
    const bucket = byDate.get(l.loggedDate);
    if (bucket) bucket.push(l);
    else byDate.set(l.loggedDate, [l]);
  }
  const weekDays = Array.from(byDate.keys()).sort().slice(-7);
  const weekMore = weekDays.length
    ? `${dateLabel(weekDays[0])} – ${dateLabel(weekDays[weekDays.length - 1])}`
    : '';

  const remaining = DAILY_GOAL.kcal - kcal;

  return (
    <AppScreen accent="green">
      <SkillHeader title="식단 관리" rightIcon="plus" rightLabel="기록 추가">
        <Display>
          오늘도 가볍게,
          <br />
          잘 먹고 있어요 🥗
        </Display>

        <div className={styles.nutriCard}>
          <div className={styles.ring} style={{ '--p': String(kcalPct) } as CSSProperties}>
            <div className={styles.ringIn}>
              <div className={styles.n}>{kcal.toLocaleString()}</div>
              <div className={styles.u}>/ {DAILY_GOAL.kcal.toLocaleString()} kcal</div>
            </div>
          </div>
          <div className={styles.macros}>
            {macros.map((m) => (
              <div key={m.nm} className={styles.macro}>
                <span className={styles.nm}>{m.nm}</span>
                <div className={styles.bar}>
                  <span style={{ '--w': `${Math.min(100, Math.round((m.g / m.goal) * 100))}%` } as CSSProperties} />
                </div>
                <span className={styles.vl}>{m.g}g</span>
              </div>
            ))}
          </div>
        </div>
      </SkillHeader>

      <RouteBody>
        <Board cols={2}>
          {status === 'loading' && <SpanAll className={styles.state}><p>식단 기록을 불러오는 중… 🫒</p></SpanAll>}

          {status === 'error' && (
            <SpanAll className={styles.state}>
              <p>{error}</p>
              <button type="button" className={styles.retry} onClick={() => setReloadKey((k) => k + 1)}>
                다시 시도
              </button>
            </SpanAll>
          )}

          {status === 'ready' && (
            <>
              <SpanAll>
                <SheetHeader title="오늘 식단" more={`${todayLogs.length}끼 기록`} />
              </SpanAll>
              {todayLogs.length > 0 ? (
                todayLogs.map((log) => {
                  const { badge, title } = parseMeal(log.food);
                  const sub = (['protein', 'carbs', 'fat'] as const)
                    .map((k) => (log[k] != null ? `${{ protein: '단백질', carbs: '탄수', fat: '지방' }[k]} ${round(log[k])}g` : null))
                    .filter(Boolean)
                    .join(' · ');
                  return (
                    <div key={log.id} className={styles.meal}>
                      <div className={styles.mb}>{badge}</div>
                      <div className={styles.mi}>
                        <div className={styles.mt}>{title}</div>
                        <div className={styles.ms}>{sub || '기록됨'}</div>
                      </div>
                      <div className={styles.mc}>
                        {log.kcal != null ? round(log.kcal) : '—'}
                        <small> kcal</small>
                      </div>
                    </div>
                  );
                })
              ) : (
                <SpanAll className={styles.state}><p>오늘 기록이 아직 없어요 🥗</p></SpanAll>
              )}

              {weekDays.length > 0 && (
                <>
                  <SpanAll>
                    <SheetHeader title="이번 주" more={weekMore} />
                  </SpanAll>
                  <SpanAll className={styles.weekScroll}>
                    {weekDays.map((date) => {
                      const dayLogs = byDate.get(date) ?? [];
                      const isToday = date === today;
                      const label = `${WEEKDAY[new Date(date).getDay()]}${isToday ? ' · 오늘' : ''}`;
                      return (
                        <div key={date} className={cx(styles.day, isToday && styles.today)}>
                          <div className={styles.dl}>{label}</div>
                          {dayLogs.map((l) => (
                            <div key={l.id} className={styles.dm}>
                              {parseMeal(l.food).title}
                              <small>{l.kcal != null ? round(l.kcal) : '—'}</small>
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </SpanAll>
                </>
              )}

              {todayLogs.length > 0 && (
                <SpanAll>
                  <SpeechBubble>
                    {remaining > 0
                      ? `오늘 ${remaining.toLocaleString()}kcal 남았어요. 단백질은 ${protein}g 채웠어요 🙂`
                      : `오늘 목표를 ${Math.abs(remaining).toLocaleString()}kcal 넘었어요. 내일 가볍게 가요 🙂`}
                  </SpeechBubble>
                </SpanAll>
              )}
            </>
          )}
        </Board>
      </RouteBody>
    </AppScreen>
  );
}
