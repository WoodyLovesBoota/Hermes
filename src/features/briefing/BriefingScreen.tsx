'use client';

import { useEffect, useRef, useState } from 'react';
import { AppScreen, RouteBody, Board, SpanAll } from '@/components/AppScreen/AppScreen';
import { SkillHeader } from '@/components/SkillHeader/SkillHeader';
import { Cloud } from '@/components/Cloud/Cloud';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/icons';
import { CharlosFace } from '@/components/CharlosFace/CharlosFace';
import { ListRow } from '@/components/ListRow/ListRow';
import { Tag } from '@/components/Tag/Tag';
import type { TagVariant } from '@/components/Tag/Tag';
import { cx } from '@/lib/cx';
import { toast } from '@/lib/toast';
import { getBriefing } from '@/lib/hermes/briefing';
import type { Briefing, BriefingRecord, BriefTone } from '@/lib/hermes/types';
import styles from './BriefingScreen.module.scss';

// ---------------------------------------------------------------------------
// Aggregated morning summary (weather / rain note / schedule / protein / FX /
// news). Data comes from the `/briefing` endpoint (table: briefings) — the
// backend stores the whole `Briefing` shape, so the markup renders it as-is.
// ---------------------------------------------------------------------------

type Status = 'loading' | 'ready' | 'error';

// ---- format helpers --------------------------------------------------------
const t1 = (n: number) => n.toFixed(1); // 소수 1자리 (예: 24.0)
const comma = (n: number) => n.toLocaleString('en-US'); // 천 단위 구분

/** ISO 문자열을 사용자 로컬 시간 표시로. 예: "6월 13일 09:02". 파싱 불가 시 원문. */
function localTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${hh}:${mm}`;
}

const TONE_IC: Record<BriefTone, string> = {
  coral: styles.icBrand,
  blue: styles.icBlue,
  green: styles.icGreen,
  amber: styles.icAmber,
  grape: styles.icGrape,
};

const RANK_CLASS: Record<'coral' | 'blue' | 'green', string> = {
  coral: styles.rankCoral,
  blue: styles.rankBlue,
  green: styles.rankGreen,
};

const NEWS_TAG: Record<'coral' | 'blue' | 'green', TagVariant> = {
  coral: 'coral',
  blue: 'blue',
  green: 'green',
};

function Sec({ icon, tone, title, more, className }: { icon: IconName; tone: BriefTone; title: string; more: string; className?: string }) {
  return (
    <div className={cx(styles.bSec, className)}>
      <div className={cx(styles.icWrap, TONE_IC[tone])}>
        <Icon name={icon} size={19} />
      </div>
      <div className={styles.secT}>{title}</div>
      <span className={styles.more}>{more}</span>
    </div>
  );
}

/** The six briefing sections, rendered from a loaded `Briefing`. */
function BriefingBody({ data }: { data: Briefing }) {
  const { weather, rain, schedule, protein, fx, news } = data;
  const newsTotal = news.reduce((sum, g) => sum + g.items.length, 0);

  return (
    <>
      {/* ===== 날씨 ===== */}
      <SpanAll className={styles.briefBlock}>
      <Sec icon="weather" tone="coral" title="오늘 날씨" more={`${weather.region} · 종일`} />
      <div className={styles.wxCard}>
        <Cloud className={styles.w1} />
        <Cloud className={styles.w2} />
        <div className={styles.wxTop}>
          <div className={styles.wxTemp}>
            {t1(weather.temp)}
            <sup>°</sup>
          </div>
          <div className={styles.wxMeta}>
            <div className={styles.wxCond}>{weather.condition}</div>
            <div className={styles.wxHilo}>
              최고 {t1(weather.high)}° · 최저 {t1(weather.low)}° · 습도 {weather.humidity}%
            </div>
          </div>
          <div className={styles.wxEmoji} aria-hidden>
            {weather.emoji}
          </div>
        </div>
        <div className={styles.wxHours}>
          {weather.hours.map((h) => (
            <div key={h.time} className={cx(styles.wxH, h.rain && styles.wxRain)}>
              <div className={styles.hh}>{h.time}</div>
              <div className={styles.he}>{h.emoji}</div>
              <div className={styles.hd}>{t1(h.temp)}°</div>
              <div className={styles.hp}>{h.pop}%</div>
            </div>
          ))}
        </div>
      </div>

      {/* ===== 비 / 외출 참고 ===== */}
      <div className={cx(styles.note, styles.noteRain)}>
        <CharlosFace variant="simple" size={32} className={styles.miniFace} />
        <div>
          <div className={styles.ntitle}>
            비 / 외출 참고
            <span className={styles.nbadge}>
              <Icon name="weather" size={12} />
              강수 {rain.pop}%
            </span>
          </div>
          <div className={styles.ntxt}>
            {rain.peakWindow && (
              <>
                <strong>{rain.peakWindow}</strong>에 비가 집중돼요.{' '}
              </>
            )}
            {rain.advice} ☔️
          </div>
        </div>
      </div>
      </SpanAll>

      {/* ===== 오늘 일정 ===== */}
      <div className={styles.briefBlock}>
      <Sec icon="calendar" tone="blue" title="오늘 일정" more={`${schedule.length}개`} />
      {schedule.length > 0 ? (
        <div className={styles.rowList}>
          {schedule.map((s) => (
            <ListRow
              key={s.title}
              lead={s.emoji}
              leadBg={`var(--${s.tag?.tone ?? 'brand'}-soft)`}
              title={s.title}
              sub={s.sub}
              meta={s.tag ? <Tag variant={s.tag.tone}>{s.tag.label}</Tag> : undefined}
            />
          ))}
        </div>
      ) : (
        <div className={styles.emptyCard}>
          <CharlosFace variant="simple" size={32} />
          <div>
            <div className={styles.emptyT}>오늘은 일정이 없어요</div>
            <div className={styles.emptySub}>여유로운 하루예요. 비 시간대 피해서 푹 쉬어가도 좋다이 🌿</div>
          </div>
        </div>
      )}
      </div>

      {/* ===== 단백질 현황 ===== */}
      <div className={styles.briefBlock}>
      <Sec icon="protein" tone="green" title="단백질 현황" more={`오늘 목표 ${protein.goal}g`} />
      <div className={styles.proCard}>
        <div className={styles.proTop}>
          <div className={styles.proNow}>
            {t1(protein.intake)}
            <span className={styles.proUnit}>g</span>
          </div>
          <div className={styles.proGoal}>/ {protein.goal}g 목표</div>
          <span className={styles.proState}>
            <Icon name="flame" size={15} />
            {protein.status}
          </span>
        </div>
        <div className={styles.proBar}>
          <span style={{ width: `${protein.percent}%` }} />
        </div>
        <div className={styles.proFoot}>
          <span>{protein.percent}% 달성</span>
          <span>{t1(protein.remaining)}g 남음</span>
        </div>
        <div className={styles.proSay}>
          <CharlosFace variant="simple" size={30} />
          <div className={styles.proSayTxt}>{protein.coaching}</div>
        </div>
      </div>
      </div>

      {/* ===== 환율 ===== */}
      <div className={styles.briefBlock}>
      <Sec
        icon="report"
        tone="amber"
        title="환율"
        more={`${fx.base === 'KRW' ? '원화' : fx.base} 기준 · ${fx.updatedAt ? localTime(fx.updatedAt) : '갱신 정보 없음'}`}
      />
      <div className={styles.fxList}>
        {fx.rates.map((f) => (
          <div key={f.code} className={styles.fxRow}>
            <div className={styles.fxFlag}>{f.flag}</div>
            <div>
              <div className={styles.fxCur}>{f.label}</div>
              <div className={styles.fxSub}>1 {f.code} 기준</div>
            </div>
            <div className={styles.fxVal}>
              <div className={styles.fxRate}>{comma(Math.round(f.rate))}원</div>
              {f.change ? (
                <div className={cx(styles.fxChg, f.change.up ? styles.fxUp : styles.fxDown)}>
                  {f.change.up ? '▲' : '▼'} {f.change.amount} ({f.change.percent}%)
                </div>
              ) : (
                <div className={styles.fxFlat}>전일 대비 –</div>
              )}
            </div>
          </div>
        ))}
      </div>
      </div>

      {/* ===== 뉴스 ===== */}
      <SpanAll className={styles.briefBlock}>
        <Sec icon="newspaper" tone="grape" title="오늘의 뉴스" more={`${newsTotal}개`} />
        <div className={styles.newsRegions}>
          {news.map((g) => (
            <div key={g.label} className={styles.newsCol}>
              <div className={styles.regH}>
                <Tag variant={NEWS_TAG[g.tone]}>{g.label}</Tag>
                <span className={styles.line} />
              </div>
              <div className={styles.newsList}>
                {g.items.map((n, i) => (
                  <a key={n.url} href={n.url} target="_blank" rel="noreferrer" className={styles.ncard}>
                    <div className={cx(styles.nrank, RANK_CLASS[g.tone])}>{i + 1}</div>
                    <div className={styles.nhead}>
                      {n.headline}
                      <Icon name="external" size={14} color="var(--ink-3)" className={styles.nheadIco} />
                    </div>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </SpanAll>
    </>
  );
}

/** Daily Briefing (오늘 브리핑) — aggregated morning summary from `/briefing`. */
export function BriefingScreen() {
  const [data, setData] = useState<BriefingRecord | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const hasData = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    if (!hasData.current) setStatus('loading'); // keep stale data visible during a refresh
    setError(null);
    getBriefing(controller.signal)
      .then((b) => {
        setData(b);
        hasData.current = true;
        setStatus('ready');
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : '브리핑을 불러오지 못했어요.');
        setStatus('error');
      });
    return () => controller.abort();
  }, [reloadKey]);

  function refresh() {
    toast('브리핑을 **새로고침**했어요 ☀️');
    setReloadKey((k) => k + 1);
  }

  return (
    <AppScreen accent="brand">
      <SkillHeader title="오늘 브리핑" rightIcon="refresh" rightLabel="새로고침" onRight={refresh} backHref="/home">
        <div className={styles.headInner}>
          <Cloud className={styles.hc1} />
          <Cloud className={styles.hc2} />
          <div className={styles.kicker}>오늘의 하루 요약</div>
          <div className={styles.briefTitle}>
            하루 요약을
            <br />
            준비했어요 ☁️
          </div>
          <div className={styles.lede}>
            날씨·일정·식단부터 환율·뉴스까지,
            <br />
            찰리님께 필요한 것만 모았어요.
          </div>
        </div>
      </SkillHeader>

      <RouteBody>
        <Board cols={2}>
          {status === 'loading' && (
            <SpanAll className={styles.state}>
              <p>하루 요약을 불러오는 중… ☁️</p>
            </SpanAll>
          )}

          {status === 'error' && (
            <SpanAll className={styles.state}>
              <p>{error}</p>
              <button type="button" className={styles.retry} onClick={() => setReloadKey((k) => k + 1)}>
                다시 시도
              </button>
            </SpanAll>
          )}

          {status === 'ready' && data && <BriefingBody data={data} />}
        </Board>
      </RouteBody>
    </AppScreen>
  );
}
