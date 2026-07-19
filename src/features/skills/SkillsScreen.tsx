'use client';

import { AppScreen, RouteBody, Board, SpanAll } from '@/components/AppScreen/AppScreen';
import { SkillHeader } from '@/components/SkillHeader/SkillHeader';
import { Display } from '@/components/Display/Display';
import { SheetHeader } from '@/components/SheetHeader/SheetHeader';
import { SkillCard } from '@/components/SkillCard/SkillCard';
import { SpeechBubble } from '@/components/SpeechBubble/SpeechBubble';
import { Cloud } from '@/components/Cloud/Cloud';
import { cx } from '@/lib/cx';
import { asView, VIEW_LABELS } from '@/lib/hermes/collections';
import {
  collectionAccent,
  collectionEmoji,
  useCollections,
} from '@/features/collections/CollectionsProvider';
import styles from './SkillsScreen.module.scss';

/** 필드 라벨 몇 개를 이어붙인 한 줄 소개. */
function fieldSummary(labels: string[]): string {
  const head = labels.slice(0, 3).join(' · ');
  return labels.length > 3 ? `${head} 외 ${labels.length - 3}개` : head;
}

/**
 * Skills hub — 백엔드 컬렉션 목록을 그대로 렌더하는 동적 허브.
 * 새 스킬(컬렉션)이 등록되면 SSE 로 즉시 카드가 늘어난다.
 */
export function SkillsScreen() {
  const { collections, error } = useCollections();

  return (
    <AppScreen accent="brand">
      <SkillHeader title="스킬" rightIcon="search" rightLabel="검색" back={false}>
        <div className={styles.scene}>
          <Cloud className={styles.c1} />
          <Cloud className={styles.c2} />
          <span className={cx(styles.bubble, styles.be1)}>🌿</span>
          <span className={cx(styles.bubble, styles.be2)}>🥗</span>
          <span className={cx(styles.bubble, styles.be3)}>🧺</span>
          <span className={cx(styles.bubble, styles.be4)}>🧊</span>
        </div>
        <Display>
          무엇을
          <br />
          도와드릴까요?
        </Display>
      </SkillHeader>

      <RouteBody>
        <Board>
          <SpanAll>
            <SheetHeader
              title="내 스킬"
              more={collections ? `${collections.length}개 활성화` : '불러오는 중…'}
            />
          </SpanAll>

          {error && (
            <SpanAll>
              <p className={styles.state}>스킬 목록을 불러오지 못했어요. 백엔드가 켜져 있는지 확인해주세요.</p>
            </SpanAll>
          )}

          {collections?.map((c, i) => (
            <SkillCard
              key={c.name}
              color={collectionAccent(i)}
              emoji={collectionEmoji(c.icon)}
              name={c.display_name}
              sub={fieldSummary(c.schema.fields.map((f) => f.label))}
              count={VIEW_LABELS[asView(c.schema.default_view)]}
              href={`/c/${c.name}`}
            />
          ))}

          {collections && collections.length === 0 && !error && (
            <SpanAll>
              <p className={styles.state}>아직 스킬이 없어요.</p>
            </SpanAll>
          )}

          <SpanAll>
            <SpeechBubble>
              필요한 스킬이 있나요? <strong>텔레그램으로 차를로스에게 말</strong>해주시면 새 스킬과 탭이
              자동으로 생겨요 🙂
            </SpeechBubble>
          </SpanAll>
        </Board>
      </RouteBody>
    </AppScreen>
  );
}
