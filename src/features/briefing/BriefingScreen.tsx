import { Fragment } from 'react';
import { AppScreen } from '@/components/AppScreen/AppScreen';
import { Container } from '@/components/Container/Container';
import { SkillHeader } from '@/components/SkillHeader/SkillHeader';
import { Cloud } from '@/components/Cloud/Cloud';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/icons';
import { CharlosFace } from '@/components/CharlosFace/CharlosFace';
import { ListRow } from '@/components/ListRow/ListRow';
import { Tag } from '@/components/Tag/Tag';
import type { TagVariant } from '@/components/Tag/Tag';
import { BottomNav } from '@/components/BottomNav/BottomNav';
import { cx } from '@/lib/cx';
import type { Briefing, BriefTone } from '@/lib/hermes/types';
import styles from './BriefingScreen.module.scss';

// ---------------------------------------------------------------------------
// Layout only. The morning-briefing backend doesn't exist yet, so this renders
// a sample `Briefing` object shaped exactly like the aggregator's output
// (weather / rain note / schedule / protein / FX / news). Swap SAMPLE for the
// live `/briefing` response when the API lands — the markup stays as-is.
// ---------------------------------------------------------------------------

const SAMPLE: Briefing = {
  weather: {
    region: '싱가포르',
    temp: 27.1,
    emoji: '☁️',
    condition: '흐림',
    high: 31.2,
    low: 24.0,
    humidity: 87,
    hours: [
      { time: '00:00', emoji: '⛅', condition: '부분적으로 흐림', temp: 26.4, pop: 11, rain: false },
      { time: '01:00', emoji: '⛅', condition: '부분적으로 흐림', temp: 26.1, pop: 4, rain: false },
      { time: '02:00', emoji: '☁️', condition: '흐림', temp: 24.6, pop: 0, rain: false },
      { time: '03:00', emoji: '☁️', condition: '흐림', temp: 24.3, pop: 0, rain: false },
      { time: '04:00', emoji: '☁️', condition: '흐림', temp: 24.3, pop: 0, rain: false },
      { time: '05:00', emoji: '☁️', condition: '흐림', temp: 24.3, pop: 2, rain: false },
      { time: '06:00', emoji: '☁️', condition: '흐림', temp: 24.0, pop: 11, rain: false },
      { time: '07:00', emoji: '🌦️', condition: '이슬비', temp: 24.0, pop: 24, rain: false },
    ],
  },
  rain: {
    pop: 80,
    peakWindow: '10:00~11:00',
    advice: '오늘 비 예보가 강하니 우산 챙기고 외출은 조정하는 게 좋겠다이',
  },
  schedule: [], // 일정 0개 → 빈 상태
  protein: {
    goal: 120,
    intake: 99.0,
    remaining: 21.0,
    percent: 82,
    status: '부족',
    coaching: '목표까지 단백질 21.0g 남았다이',
  },
  fx: {
    base: 'KRW',
    updatedAt: null, // 갱신 시각 확인 불가
    rates: [
      { flag: '🇸🇬', code: 'SGD', label: '싱가포르 SGD', rate: 1187, change: null },
      { flag: '🇺🇸', code: 'USD', label: '미국 USD', rate: 1529, change: null },
    ],
  },
  news: [
    {
      label: '🇰🇷 한국',
      tone: 'coral',
      items: [
        { headline: '정부 ‘민생회복 소비쿠폰’ 6월 첫 지급 시작…1인당 최대 25만 원', url: 'https://example.com/kr/1' },
        { headline: '서울 지하철 9호선 4단계 연장 개통…강동권 출근길 12분 단축', url: 'https://example.com/kr/2' },
        { headline: '코스피, 외국인 매수에 2,800선 회복…반도체株 강세', url: 'https://example.com/kr/3' },
      ],
    },
    {
      label: '🌐 글로벌',
      tone: 'blue',
      items: [
        { headline: '미 연준, 금리 동결 시사…“인플레이션 둔화 더 지켜볼 것”', url: 'https://example.com/g/1' },
        { headline: 'OpenAI, 차세대 멀티모달 모델 공개…음성·영상 실시간 처리', url: 'https://example.com/g/2' },
        { headline: '국제 유가 배럴당 80달러 돌파…중동 공급 우려 재점화', url: 'https://example.com/g/3' },
      ],
    },
    {
      label: '🇸🇬 싱가포르',
      tone: 'green',
      items: [
        { headline: 'MAS, 통화정책 현행 유지…올해 성장률 전망 2.5%로 상향', url: 'https://example.com/sg/1' },
        { headline: '창이공항 제5터미널 착공…2030년대 중반 개항 목표', url: 'https://example.com/sg/2' },
        { headline: 'MRT 톰슨–이스트코스트선 막바지 구간 연내 개통 예정', url: 'https://example.com/sg/3' },
      ],
    },
  ],
};

// ---- format helpers --------------------------------------------------------
const t1 = (n: number) => n.toFixed(1); // 소수 1자리 (예: 24.0)
const comma = (n: number) => n.toLocaleString('en-US'); // 천 단위 구분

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

/** Daily Briefing (오늘 브리핑) — aggregated morning summary. Layout only (no backend yet). */
export function BriefingScreen() {
  const { weather, rain, schedule, protein, fx, news } = SAMPLE;
  const newsTotal = news.reduce((sum, g) => sum + g.items.length, 0);

  return (
    <AppScreen screenBackground="var(--bg)">
      <SkillHeader gradient="var(--grad-briefing)" title="오늘 브리핑" rightIcon="refresh" rightLabel="새로고침" backHref="/home" paddingBottom={22} width={720}>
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

      <Container width={720} className={styles.body}>
        {/* ===== 날씨 ===== */}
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

        {/* ===== 오늘 일정 ===== */}
        <Sec icon="calendar" tone="blue" title="오늘 일정" more={`${schedule.length}개`} className={styles.secTight} />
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

        {/* ===== 단백질 현황 ===== */}
        <Sec icon="protein" tone="green" title="단백질 현황" more={`오늘 목표 ${protein.goal}g`} className={styles.secTight} />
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

        {/* ===== 환율 ===== */}
        <Sec
          icon="report"
          tone="amber"
          title="환율"
          more={`${fx.base === 'KRW' ? '원화' : fx.base} 기준 · ${fx.updatedAt ?? '갱신 정보 없음'}`}
          className={styles.secTight}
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
                <div className={styles.fxRate}>{comma(f.rate)}원</div>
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

        {/* ===== 뉴스 ===== */}
        <Sec icon="newspaper" tone="grape" title="오늘의 뉴스" more={`${newsTotal}개`} className={styles.secNews} />
        {news.map((g) => (
          <Fragment key={g.label}>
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
          </Fragment>
        ))}
      </Container>

      <BottomNav active="home" />
    </AppScreen>
  );
}
