'use client';

import Link from 'next/link';
import { Icon } from '@/components/Icon/Icon';
import { FieldValue } from '../FieldValue';
import type { Collection, CollectionField, CollectionItem } from '@/lib/hermes/collections';
import { feedTime, formatShort, hostOf } from './roles';
import styles from './AdaptiveView.module.scss';

type Props = {
  collection: Collection;
  items: CollectionItem[];
  onDelete: (item: CollectionItem) => void;
};

type AdaptiveRoles = {
  image?: CollectionField;
  title: CollectionField;
  body?: CollectionField;
  tag?: CollectionField;
  date?: CollectionField;
  link?: CollectionField;
  numbers: CollectionField[];
  booleans: CollectionField[];
  rest: CollectionField[];
};

function fieldByKey(collection: Collection, key: string): CollectionField | undefined {
  return collection.schema.fields.find((field) => field.key === key);
}

function rolesOf(collection: Collection): AdaptiveRoles {
  const fields = collection.schema.fields;
  const texts = fields.filter((f) => f.type === 'text');
  const image = fields.find((f) => f.type === 'image');
  const title = texts[0] ?? fields[0];
  const body = texts.find((f) => f !== title);
  const tag = fields.find((f) => f.type === 'tag');
  const date = fields.find((f) => f.type === 'date');
  const link = fields.find((f) => f.type === 'link');
  const numbers = fields.filter((f) => f.type === 'number');
  const booleans = fields.filter((f) => f.type === 'boolean');
  const featured = new Set([image, title, body, tag, date, link, ...numbers.slice(0, 3), ...booleans.slice(0, 1)]);
  const rest = fields.filter((f) => !featured.has(f));
  return { image, title, body, tag, date, link, numbers, booleans, rest };
}

function numberValue(value: unknown): number | null {
  const n = typeof value === 'number' ? value : Number(String(value ?? '').replace(/,/g, ''));
  return Number.isFinite(n) ? n : null;
}

function metricFor(field: CollectionField, items: CollectionItem[]) {
  const values = items.map((item) => numberValue(item.data[field.key])).filter((v): v is number => v !== null);
  if (values.length === 0) return '—';
  const wantsAverage = /(avg|average|rate|ratio|percent|score|rating|price)/i.test(field.key);
  const value = wantsAverage ? values.reduce((a, b) => a + b, 0) / values.length : values.reduce((a, b) => a + b, 0);
  return new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format(value);
}

function textOf(item: CollectionItem, field?: CollectionField) {
  return field ? String(item.data[field.key] ?? '').trim() : '';
}

function rawText(item: CollectionItem, key: string) {
  return String(item.data[key] ?? '').trim();
}

function itemTime(item: CollectionItem, field?: CollectionField) {
  return feedTime(field ? item.data[field.key] ?? item.created_at : item.created_at);
}

function usd(value: unknown) {
  const n = numberValue(value);
  if (n === null) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n);
}

function percent(value: unknown) {
  const n = numberValue(value);
  if (n === null) return '—';
  const sign = n > 0 ? '+' : '';
  return `${sign}${new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format(n)}%`;
}

function splitLines(value: unknown, limit = 4) {
  return String(value ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, limit);
}

function outlineFromMarkdown(value: unknown) {
  return String(value ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /^#{2,3}\s+/.test(line))
    .map((line) => line.replace(/^#{2,3}\s+/, ''))
    .slice(0, 7);
}

function PlaceCollectionView({ collection, items, onDelete }: Props) {
  const groups = Array.from(
    items.reduce((map, item) => {
      const key = rawText(item, 'category') || '기타';
      const bucket = map.get(key) ?? [];
      bucket.push(item);
      map.set(key, bucket);
      return map;
    }, new Map<string, CollectionItem[]>()),
  ).sort(([a], [b]) => (a === '기타' ? 1 : b === '기타' ? -1 : a.localeCompare(b, 'ko-KR')));
  const featured = items.slice(0, 2);

  return (
    <div className={styles.placeView}>
      <section className={styles.placeHero}>
        <div>
          <span className={styles.eyebrow}>저장된 장소</span>
          <h2>{items.length}곳의 목적지 보관함</h2>
          <p>카테고리별로 훑고, 마음이 가는 곳은 바로 구글맵으로 열어본다이.</p>
        </div>
        <div className={styles.placeStats}>
          <strong>{groups.length}</strong>
          <span>카테고리</span>
        </div>
      </section>

      {featured.length > 0 && (
        <div className={styles.placeFeatured}>
          {featured.map((item) => (
            <article key={item.id} className={styles.placeFeatureCard}>
              <span className={styles.placePin}><Icon name="pin" size={18} /></span>
              <div>
                <span>{rawText(item, 'category') || '장소'}</span>
                <h3>{rawText(item, 'name') || '—'}</h3>
                <p>{rawText(item, 'note')}</p>
              </div>
              {rawText(item, 'url') && (
                <a href={rawText(item, 'url')} target="_blank" rel="noreferrer">
                  지도 <Icon name="external" size={12} />
                </a>
              )}
            </article>
          ))}
        </div>
      )}

      <div className={styles.placeSections}>
        {groups.map(([label, groupItems]) => (
          <section key={label} className={styles.placeSection}>
            <div className={styles.placeSectionHead}>
              <h3>{label}</h3>
              <span>{groupItems.length}곳</span>
            </div>
            <div className={styles.placeGrid}>
              {groupItems.map((item) => {
                const link = rawText(item, 'url');
                return (
                  <article key={item.id} className={styles.placeCard}>
                    <div className={styles.placeCardTop}>
                      <strong>{rawText(item, 'name') || '—'}</strong>
                      <button type="button" onClick={() => onDelete(item)} aria-label="삭제">
                        <Icon name="close" size={13} />
                      </button>
                    </div>
                    {rawText(item, 'note') && <p>{rawText(item, 'note')}</p>}
                    <div className={styles.placeCardActions}>
                      {rawText(item, 'rating') && <span>★ {rawText(item, 'rating')}</span>}
                      {link && (
                        <a href={link} target="_blank" rel="noreferrer">
                          Google Maps <Icon name="external" size={12} />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function ResearchCollectionView({ collection, items, onDelete }: Props) {
  const [hero, ...rest] = items;
  const outline = outlineFromMarkdown(hero.data.steps);

  return (
    <div className={styles.researchView}>
      <Link href={`/c/${collection.name}/${hero.id}`} className={styles.researchHero}>
        <div className={styles.researchGlyph}>{collection.icon ?? '🔎'}</div>
        <div>
          <span className={styles.eyebrow}>깊게 조사 아카이브</span>
          <h2>{rawText(hero, 'name') || '조사 브리핑'}</h2>
          <p>{rawText(hero, 'summary') || rawText(hero, 'trigger')}</p>
          {rawText(hero, 'trigger') && <blockquote>{rawText(hero, 'trigger')}</blockquote>}
          <span className={styles.openHint}>상세 내용 열기 <Icon name="chevron-right" size={14} /></span>
        </div>
        <button
          type="button"
          onClick={(event) => {
            event.preventDefault();
            onDelete(hero);
          }}
          aria-label="삭제"
        >
          <Icon name="close" size={14} />
        </button>
      </Link>

      {outline.length > 0 && (
        <section className={styles.outlinePanel}>
          <div className={styles.outlineHead}>
            <span>문서 구조</span>
            <strong>{outline.length}개 섹션</strong>
          </div>
          <ol>
            {outline.map((heading) => (
              <li key={heading}>{heading}</li>
            ))}
          </ol>
        </section>
      )}

      <div className={styles.researchList}>
        {rest.map((item) => (
          <Link key={item.id} href={`/c/${collection.name}/${item.id}`} className={styles.researchCard}>
            <span>{feedTime(item.created_at)}</span>
            <h3>{rawText(item, 'name') || '—'}</h3>
            <p>{rawText(item, 'summary') || rawText(item, 'trigger')}</p>
            <em>상세 열기 <Icon name="chevron-right" size={13} /></em>
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                onDelete(item);
              }}
              aria-label="삭제"
            >
              <Icon name="close" size={13} />
            </button>
          </Link>
        ))}
      </div>
    </div>
  );
}

function SkillsCatalogView({ collection, items, onDelete }: Props) {
  return (
    <div className={styles.catalogView}>
      <section className={styles.catalogHero}>
        <span className={styles.catalogGlyph}>{collection.icon ?? '🧩'}</span>
        <div>
          <span className={styles.eyebrow}>자동화 인덱스</span>
          <h2>{items.length}개의 등록 스킬</h2>
          <p>각 스킬의 트리거, 저장 경로, 분류를 한눈에 보는 명령실이다이.</p>
        </div>
      </section>
      <div className={styles.catalogGrid}>
        {items.map((item) => (
          <article key={item.id} className={styles.catalogCard}>
            <div className={styles.catalogTop}>
              <span>{rawText(item, 'category') || 'skill'}</span>
              <button type="button" onClick={() => onDelete(item)} aria-label="삭제">
                <Icon name="close" size={13} />
              </button>
            </div>
            <h3>{rawText(item, 'name') || '—'}</h3>
            <p>{rawText(item, 'description')}</p>
            {rawText(item, 'trigger') && <div className={styles.triggerBox}>{rawText(item, 'trigger')}</div>}
            <div className={styles.pathLine}>{rawText(item, 'path')}</div>
          </article>
        ))}
      </div>
    </div>
  );
}

function CryptoSkillView({ collection, items, onDelete }: Props) {
  const item = items[0];
  const metrics = [
    { label: 'BTC 현재가', value: usd(item.data.latest_btc_usd), change: percent(item.data.btc_change_24h), raw: numberValue(item.data.btc_change_24h) },
    { label: 'ETH 현재가', value: usd(item.data.latest_eth_usd), change: percent(item.data.eth_change_24h), raw: numberValue(item.data.eth_change_24h) },
  ];

  return (
    <div className={styles.cryptoView}>
      <article className={styles.cryptoHero}>
        <div>
          <span className={styles.eyebrow}>정기 시세 자동화</span>
          <h2>{rawText(item, 'name') || collection.display_name}</h2>
          <p>{rawText(item, 'summary')}</p>
        </div>
        <button type="button" onClick={() => onDelete(item)} aria-label="삭제">
          <Icon name="close" size={14} />
        </button>
      </article>

      <div className={styles.cryptoMetrics}>
        {metrics.map((metric) => (
          <article key={metric.label} className={styles.cryptoMetric}>
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
            <em className={metric.raw !== null && metric.raw >= 0 ? styles.up : styles.down}>{metric.change} / 24h</em>
          </article>
        ))}
      </div>

      <section className={styles.cryptoOps}>
        <div>
          <span>스케줄</span>
          <strong>{rawText(item, 'schedule')}</strong>
        </div>
        <div>
          <span>출처</span>
          <strong>{rawText(item, 'source')}</strong>
        </div>
        <div>
          <span>확인 시각</span>
          <strong>{feedTime(item.data.checked_at)}</strong>
        </div>
        {rawText(item, 'source_url') && (
          <a href={rawText(item, 'source_url')} target="_blank" rel="noreferrer">
            API 열기 <Icon name="external" size={12} />
          </a>
        )}
      </section>
    </div>
  );
}

/**
 * Adaptive View — 고정 프리셋 하나를 억지로 고르지 않고, schema 역할을 해석해
 * 히어로/메트릭/이미지 카드/타임라인을 조합한다. 기존 Hermes 톤(둥근 카드, 굵은 칩,
 * 잉크 히어로, 부드러운 그림자)을 유지하면서 컬렉션마다 다른 구성을 만든다.
 */
export function AdaptiveView({ collection, items, onDelete }: Props) {
  if (collection.name === 'places') return <PlaceCollectionView collection={collection} items={items} onDelete={onDelete} />;
  if (collection.name === 'deep_research_briefing') return <ResearchCollectionView collection={collection} items={items} onDelete={onDelete} />;
  if (collection.name === 'skills_catalog') return <SkillsCatalogView collection={collection} items={items} onDelete={onDelete} />;
  if (collection.name === 'crypto_price_alert_skill') return <CryptoSkillView collection={collection} items={items} onDelete={onDelete} />;

  const roles = rolesOf(collection);
  const [hero, ...rest] = items;
  const metricFields = roles.numbers.slice(0, 4);
  const hasImages = Boolean(roles.image && items.some((item) => textOf(item, roles.image)));
  const primaryTag = textOf(hero, roles.tag);
  const link = textOf(hero, roles.link);

  return (
    <div className={styles.adaptive}>
      <article className={styles.hero}>
        {roles.image && textOf(hero, roles.image) ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className={styles.heroImage} src={textOf(hero, roles.image)} alt="" loading="lazy" />
        ) : (
          <div className={styles.heroGlyph}>{collection.icon ?? '✦'}</div>
        )}
        <div className={styles.heroBody}>
          <div className={styles.heroKicker}>
            <span>{collection.display_name}</span>
            {primaryTag && <span className={styles.heroTag}>{primaryTag}</span>}
          </div>
          <h2>{textOf(hero, roles.title) || '항목'}</h2>
          {roles.body && textOf(hero, roles.body) && <p>{textOf(hero, roles.body)}</p>}
          <div className={styles.heroMeta}>
            <span>{itemTime(hero, roles.date)}</span>
            {link && <span>{hostOf(link)}</span>}
          </div>
        </div>
        <button type="button" className={styles.deleteHero} onClick={() => onDelete(hero)} aria-label="삭제">
          <Icon name="close" size={14} />
        </button>
      </article>

      {metricFields.length > 0 && (
        <div className={styles.metrics}>
          {metricFields.map((field) => (
            <article key={field.key} className={styles.metric}>
              <span>{field.label}</span>
              <strong>{metricFor(field, items)}</strong>
            </article>
          ))}
        </div>
      )}

      <div className={hasImages ? styles.gallery : styles.timeline}>
        {rest.map((item, index) => {
          const title = textOf(item, roles.title) || `항목 ${index + 2}`;
          const tag = textOf(item, roles.tag);
          const image = textOf(item, roles.image);
          const itemLink = textOf(item, roles.link);
          const visibleRest = [...roles.booleans.slice(0, 1), ...roles.numbers.slice(0, 2), ...roles.rest]
            .filter((field) => item.data[field.key] !== null && item.data[field.key] !== undefined && item.data[field.key] !== '')
            .slice(0, 4);

          return (
            <article key={item.id} className={hasImages ? styles.galleryCard : styles.timelineCard}>
              {hasImages && roles.image && image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className={styles.cardImage} src={image} alt="" loading="lazy" />
              )}
              {!hasImages && <span className={styles.timelineDot}>{String(index + 2).padStart(2, '0')}</span>}
              <div className={styles.cardBody}>
                <div className={styles.cardTop}>
                  {tag && <span className={styles.cardTag}>{tag}</span>}
                  <span>{itemTime(item, roles.date)}</span>
                </div>
                <h3>{title}</h3>
                {roles.body && textOf(item, roles.body) && <p>{textOf(item, roles.body)}</p>}
                {visibleRest.length > 0 && (
                  <div className={styles.fields}>
                    {visibleRest.map((field) => (
                      <div key={field.key} className={styles.fieldPill}>
                        <span>{field.label}</span>
                        {field.type === 'link' ? (
                          <FieldValue field={field} value={item.data[field.key]} />
                        ) : (
                          <strong>{formatShort(field, item.data[field.key])}</strong>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {itemLink && (
                  <a className={styles.link} href={itemLink} target="_blank" rel="noreferrer">
                    열기 <Icon name="external" size={12} />
                  </a>
                )}
              </div>
              <button type="button" className={styles.delete} onClick={() => onDelete(item)} aria-label="삭제">
                <Icon name="close" size={13} />
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
