'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppScreen, RouteBody, Board, SpanAll, type Accent } from '@/components/AppScreen/AppScreen';
import { SkillHeader } from '@/components/SkillHeader/SkillHeader';
import { Display } from '@/components/Display/Display';
import { cx } from '@/lib/cx';
import { toast } from '@/lib/toast';
import { deleteItem, getItem, type Collection, type CollectionItem } from '@/lib/hermes/collections';
import { collectionAccent, collectionEmoji, useCollections } from './CollectionsProvider';
import { formatShort, hostOf, parseChips, parseSteps, stepsRoles } from './views/roles';
import styles from './StepsDetailScreen.module.scss';

type Status = 'loading' | 'ready' | 'error';

type MarkdownBlock =
  | { type: 'h1' | 'h2' | 'h3'; text: string }
  | { type: 'p'; text: string }
  | { type: 'quote'; text: string }
  | { type: 'hr' }
  | { type: 'ul' | 'ol'; items: string[] };

function renderInlineMarkdown(text: string) {
  const token = /(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*]+\*|_[^_]+_)/g;
  return text.split(token).filter(Boolean).map((part, index) => {
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (link) return <a key={index} href={link[2]} target="_blank" rel="noreferrer">{link[1]}</a>;
    if ((part.startsWith('**') && part.endsWith('**')) || (part.startsWith('__') && part.endsWith('__'))) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if ((part.startsWith('*') && part.endsWith('*')) || (part.startsWith('_') && part.endsWith('_'))) return <em key={index}>{part.slice(1, -1)}</em>;
    if (part.startsWith('`') && part.endsWith('`')) return <code key={index}>{part.slice(1, -1)}</code>;
    return part;
  });
}

function textField(collection: Collection | undefined, key: string) {
  return collection?.schema.fields.find((field) => field.key === key && field.type === 'text');
}

function parseMarkdownBlocks(raw: unknown): MarkdownBlock[] {
  const lines = String(raw ?? '').split('\n');
  const blocks: MarkdownBlock[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];
  let listType: 'ul' | 'ol' = 'ul';

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push({ type: 'p', text: paragraph.join(' ') });
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      blocks.push({ type: listType, items: list });
      list = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      flushList();
      blocks.push({ type: heading[1].length === 1 ? 'h1' : heading[1].length === 2 ? 'h2' : 'h3', text: heading[2] });
      continue;
    }
    if (/^(---+|\*\*\*+|___+)$/.test(line)) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'hr' });
      continue;
    }
    const quote = line.match(/^>\s?(.*)$/);
    if (quote) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'quote', text: quote[1] });
      continue;
    }
    const bullet = line.match(/^[-•]\s+(.+)$/);
    const ordered = line.match(/^\d+[.)]\s+(.+)$/);
    if (bullet || ordered) {
      flushParagraph();
      const nextType = ordered ? 'ol' : 'ul';
      if (list.length && listType !== nextType) flushList();
      listType = nextType;
      list.push((bullet ?? ordered)![1]);
      continue;
    }
    flushList();
    paragraph.push(line);
  }
  flushParagraph();
  flushList();
  return blocks;
}

function ResearchDetail({ collection, item, title, onDelete }: { collection: Collection; item: CollectionItem; title: string; onDelete: () => void }) {
  const summaryKey = textField(collection, 'summary')?.key;
  const triggerKey = textField(collection, 'trigger')?.key;
  const bodyKey = textField(collection, 'steps')?.key;
  const noteKey = textField(collection, 'note')?.key;
  const summary = summaryKey ? String(item.data[summaryKey] ?? '').trim() : '';
  const trigger = triggerKey ? String(item.data[triggerKey] ?? '').trim() : '';
  const note = noteKey ? String(item.data[noteKey] ?? '').trim() : '';
  const parsedBlocks = parseMarkdownBlocks(bodyKey ? item.data[bodyKey] : '');
  const blocks = parsedBlocks.filter((block, index) => !(index === 0 && block.type === 'h1' && block.text === title));
  const isCommunityResearch = collection.name === 'issue_community_research_skill';

  return (
    <SpanAll>
      <article className={styles.researchDetailHero}>
        <span>{collection.icon ?? '🔎'}</span>
        <div>
          <p>{isCommunityResearch ? '이슈·커뮤니티 리서치 결과' : '깊게 조사 상세'}</p>
          <h1>{title}</h1>
          {summary && <strong>{summary}</strong>}
          {trigger && <blockquote>{trigger}</blockquote>}
        </div>
      </article>

      <article className={styles.markdownDoc}>
        {blocks.map((block, index) => {
          if (block.type === 'h1') return <h1 key={index}>{block.text}</h1>;
          if (block.type === 'h2') return <h2 key={index}>{block.text}</h2>;
          if (block.type === 'h3') return <h3 key={index}>{block.text}</h3>;
          if (block.type === 'hr') return <hr key={index} />;
          if (block.type === 'quote') return <blockquote key={index}>{renderInlineMarkdown(block.text)}</blockquote>;
          if ('items' in block) {
            const List = block.type;
            return <List key={index}>{block.items.map((itemText, itemIndex) => <li key={itemIndex}>{renderInlineMarkdown(itemText)}</li>)}</List>;
          }
          return <p key={index}>{renderInlineMarkdown(block.text)}</p>;
        })}
      </article>

      {note && (
        <div className={styles.infoCard}>
          <div className={styles.infoLabel}>{isCommunityResearch ? '조사 메모' : '메모'}</div>
          <div className={styles.noteText}>💡 {note}</div>
        </div>
      )}

      <button type="button" className={styles.delete} onClick={onDelete}>
        이 항목 삭제
      </button>
    </SpanAll>
  );
}

/**
 * 스텝 뷰 상세 화면 (handoff 1i) — `/c/{name}/{id}`.
 * 목록(StepsView)에서 레시피를 탭하면 들어오는 화면: 히어로에 제목 + 메타 필,
 * 본문에 재료 칩 카드 → 번호 타임라인(마지막 스텝은 ✓ 완성 카드) → 메모.
 */
export function StepsDetailScreen({
  name,
  id,
  initialCollection,
  initialItem,
}: {
  name: string;
  id: string;
  initialCollection?: Collection;
  initialItem?: CollectionItem;
}) {
  const router = useRouter();
  const { collections } = useCollections();
  const index = collections?.findIndex((c) => c.name === name) ?? -1;
  const collection = index >= 0 ? collections![index] : initialCollection;

  const [item, setItem] = useState<CollectionItem | null>(initialItem ?? null);
  const [status, setStatus] = useState<Status>(initialItem ? 'ready' : 'loading');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    getItem(name, id, controller.signal)
      .then((it) => {
        setItem(it);
        setStatus('ready');
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error');
      });
    return () => controller.abort();
  }, [name, id, reloadKey]);

  const accent: Accent = collectionAccent(Math.max(index, 0));
  const roles = collection ? stepsRoles(collection) : null;

  const title =
    item && roles ? String(item.data[roles.title.key] ?? '') || '이름 없는 항목' : '';
  const steps = item && roles?.steps ? parseSteps(item.data[roles.steps.key]) : [];
  const chips = item && roles?.ingredients ? parseChips(item.data[roles.ingredients.key]) : [];
  const note = item && roles?.note ? String(item.data[roles.note.key] ?? '').trim() : '';
  const link = item && roles?.link ? String(item.data[roles.link.key] ?? '').trim() : '';

  async function onDelete() {
    if (!item) return;
    if (!window.confirm(`"${title}" 을(를) 삭제할까요?`)) return;
    try {
      await deleteItem(name, item.id);
      toast('삭제했어요 ✓');
      router.push(`/c/${name}`);
    } catch {
      toast('삭제에 실패했어요. 다시 시도해주세요.');
    }
  }

  return (
    <AppScreen accent={accent}>
      <SkillHeader
        title={collection?.display_name ?? '스킬'}
        backHref={`/c/${name}`}
        rightIcon="refresh"
        rightLabel="새로고침"
        onRight={() => setReloadKey((k) => k + 1)}
      >
        <Display>
          {collectionEmoji(collection?.icon)} {status === 'ready' ? title : '불러오는 중…'}
        </Display>
        {status === 'ready' && item && roles && (
          <div className={styles.pills}>
            {steps.length > 0 && <span className={styles.pill}>{steps.length} 스텝</span>}
            {roles.numbers.map((f) => {
              const v = formatShort(f, item.data[f.key]);
              return v ? (
                <span key={f.key} className={styles.pill}>
                  {f.label} {v}
                </span>
              ) : null;
            })}
            {link && (
              <a className={styles.pill} href={link} target="_blank" rel="noreferrer">
                {hostOf(link)} ↗
              </a>
            )}
          </div>
        )}
      </SkillHeader>

      <RouteBody>
        <Board cols={1}>
          {status === 'loading' && <p className={styles.state}>불러오는 중… ⏳</p>}

          {status === 'error' && (
            <div className={styles.state}>
              <p>항목을 찾을 수 없어요. 삭제되었을 수 있어요.</p>
              <button
                type="button"
                className={styles.retry}
                onClick={() => setReloadKey((k) => k + 1)}
              >
                다시 시도
              </button>
            </div>
          )}

          {status === 'ready' && item && (collection?.name === 'deep_research_briefing' || collection?.name === 'issue_community_research_skill') && (
            <ResearchDetail collection={collection} item={item} title={title} onDelete={onDelete} />
          )}

          {status === 'ready' && item && collection?.name !== 'deep_research_briefing' && collection?.name !== 'issue_community_research_skill' && (
            <SpanAll>
              {chips.length > 0 && (
                <div className={styles.infoCard}>
                  <div className={styles.infoLabel}>{roles?.ingredients?.label ?? '재료'}</div>
                  <div className={styles.chips}>
                    {chips.map((c, i) => (
                      <span key={i} className={styles.chip}>
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {steps.length > 0 && (
                <div className={styles.timeline}>
                  <span className={styles.line} aria-hidden />
                  {steps.map((step, i) => {
                    const last = steps.length >= 2 && i === steps.length - 1;
                    return (
                      <div key={i} className={styles.step}>
                        <span className={cx(styles.num, last && styles.numDone)}>
                          {last ? '✓' : i + 1}
                        </span>
                        <div className={cx(styles.stepCard, last && styles.stepCardDone)}>
                          {step}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {note && (
                <div className={styles.infoCard}>
                  <div className={styles.infoLabel}>{roles?.note?.label ?? '메모'}</div>
                  <div className={styles.noteText}>💡 {note}</div>
                </div>
              )}

              <button type="button" className={styles.delete} onClick={onDelete}>
                이 항목 삭제
              </button>
            </SpanAll>
          )}
        </Board>
      </RouteBody>
    </AppScreen>
  );
}
