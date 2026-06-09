'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';
import { AppScreen } from '@/components/AppScreen/AppScreen';
import { Container } from '@/components/Container/Container';
import { SkillHeader } from '@/components/SkillHeader/SkillHeader';
import { Display } from '@/components/Display/Display';
import { FilterChips } from '@/components/FilterChips/FilterChips';
import { CharlosFace } from '@/components/CharlosFace/CharlosFace';
import { Tag } from '@/components/Tag/Tag';
import { BottomNav } from '@/components/BottomNav/BottomNav';
import { cx } from '@/lib/cx';
import styles from './MailScreen.module.scss';

const STATS = [
  { n: '38', l: '전체', hot: false },
  { n: '3', l: '중요·액션', hot: true },
  { n: '9', l: '뉴스레터', hot: false },
  { n: '26', l: '자동보관', hot: false },
];

type MailKind = 'action' | 'newsletter';

type Mail = {
  kind: MailKind;
  avText: string;
  avBg: string;
  avColor: string;
  sender: string;
  tags: ReactNode;
  time: string;
  subject: string;
  summary: ReactNode;
};

const MAILS: Mail[] = [
  {
    kind: 'action', avText: '우', avBg: 'var(--grape-soft)', avColor: 'var(--grape-ink)',
    sender: '우아한형제들',
    tags: (<><Tag variant="coral" dot>중요</Tag><Tag variant="action">액션</Tag></>),
    time: '오전 9:14', subject: '[정산팀] 6월 정산 내역서 확인 및 회신 요청',
    summary: (<><mark>6월 10일까지</mark> 정산 내역서 확인·회신 필요. 금액 차이 <mark>32,000원</mark> 검토해 보세요.</>),
  },
  {
    kind: 'action', avText: '토', avBg: 'var(--blue-soft)', avColor: 'var(--blue-ink)',
    sender: '토스', tags: <Tag variant="action">액션</Tag>,
    time: '오전 8:02', subject: '5월 카드 이용대금 명세서가 도착했어요',
    summary: (<>5월 카드값 <mark>1,284,500원</mark>, 결제일 <mark>6월 13일</mark>. 전월 대비 8% 늘었어요.</>),
  },
  {
    kind: 'action', avText: '병', avBg: 'var(--coral-soft)', avColor: 'var(--coral-ink)',
    sender: '서울대병원', tags: <Tag variant="coral" dot>중요</Tag>,
    time: '어제', subject: '건강검진 예약 안내 — 일정 선택 부탁드립니다',
    summary: (<>검진 가능일 <mark>6월 17·19·24일</mark>. 8시간 공복 필요 → <mark>오전 예약</mark> 추천!</>),
  },
  {
    kind: 'newsletter', avText: 'T', avBg: 'var(--blue-soft)', avColor: 'var(--blue-ink)',
    sender: '토스피드', tags: <Tag variant="neutral" icon="newspaper">뉴스레터</Tag>,
    time: '오전 7:30', subject: '이번 주 금융 인사이트 5가지',
    summary: '예금금리 동향, 양도세 개편 논의 등을 3분 요약했어요 ☕',
  },
  {
    kind: 'newsletter', avText: 'P', avBg: 'var(--green-soft)', avColor: 'var(--green-ink)',
    sender: '퍼블리', tags: <Tag variant="neutral" icon="newspaper">뉴스레터</Tag>,
    time: '어제', subject: '일잘러의 회의록 작성법',
    summary: '회의 전·중·후 체크리스트와 바로 쓰는 템플릿이 첨부됐어요.',
  },
  {
    kind: 'newsletter', avText: '캐', avBg: 'var(--coral-soft)', avColor: 'var(--coral-ink)',
    sender: '캐치테이블', tags: <Tag variant="neutral" icon="newspaper">뉴스레터</Tag>,
    time: '6/5', subject: '6월 성수 신규 맛집 오픈 소식',
    summary: '성수에 파스타·오마카세 3곳 오픈! 예약 오픈 알림 받아보세요.',
  },
];

const FILTERS: Array<{ label: string; match: (m: Mail) => boolean }> = [
  { label: '중요 · 액션', match: (m) => m.kind === 'action' },
  { label: '뉴스레터', match: (m) => m.kind === 'newsletter' },
  { label: '전체', match: () => true },
];

/** Mail triage (grape) — stat strip + working tab filter + Charlos summary cards. */
export function MailScreen() {
  const [active, setActive] = useState(0);
  const list = MAILS.filter(FILTERS[active].match);

  return (
    <AppScreen screenBackground="var(--bg)">
      <SkillHeader gradient="var(--grad-mail)" title="메일 정리" rightIcon="refresh" rightLabel="새로고침" paddingBottom={20}>
        <Display>
          중요한 것만
          <br />
          추렸어요 ✉️
        </Display>
        <div className={styles.statStrip}>
          {STATS.map((s) => (
            <div key={s.l} className={cx(styles.statMini, s.hot && styles.hot)}>
              <div className={styles.n}>{s.n}</div>
              <div className={styles.l}>{s.l}</div>
            </div>
          ))}
        </div>
      </SkillHeader>

      <Container width={1080} className={styles.body}>
        <FilterChips items={FILTERS.map((f) => f.label)} value={active} onChange={setActive} layout="tabs" />

        <div className={styles.cards}>
          {list.map((mail) => (
            <article key={mail.sender} className={styles.mcard}>
              <div className={styles.mtop}>
                <div
                  className={styles.mav}
                  style={{ '--av-bg': mail.avBg, '--av-color': mail.avColor } as CSSProperties}
                >
                  {mail.avText}
                </div>
                <div className={styles.mid}>
                  <div className={styles.msender}>{mail.sender}</div>
                  <div className={styles.mtags}>{mail.tags}</div>
                </div>
                <span className={styles.mtime}>{mail.time}</span>
              </div>
              <div className={styles.msubj}>{mail.subject}</div>
              <div className={styles.msum}>
                <CharlosFace variant="simple" size={22} />
                <div>{mail.summary}</div>
              </div>
            </article>
          ))}
        </div>
      </Container>

      <BottomNav active="mail" />
    </AppScreen>
  );
}
