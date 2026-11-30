import { Icon } from '@/components/Icon/Icon';
import type { CollectionField } from '@/lib/hermes/collections';
import styles from './FieldValue.module.scss';

/**
 * 스키마 기반 필드 렌더러 — 컬렉션별 커스텀 코드 금지 원칙의 핵심.
 * 백엔드 화이트리스트(text/link/image/tag/date/number/boolean)만 구현하고,
 * 모르는 type 이나 깨진 값은 전부 text 로 폴백한다 (프론트는 절대 죽지 않는다).
 */

function asText(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

/** URL 표시용 도메인. 파싱 실패 시 원문 그대로. */
function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function formatDate(value: unknown): string | null {
  const raw = asText(value);
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return null;
  // 날짜만 온 경우("2026-07-08")가 대부분이라 시각은 생략한다.
  return date.toLocaleDateString('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatNumber(value: unknown): string | null {
  const num = typeof value === 'number' ? value : Number(asText(value));
  if (Number.isNaN(num)) return null;
  return new Intl.NumberFormat('ko-KR').format(num);
}

function isHttpUrl(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

export function FieldValue({ field, value }: { field: CollectionField; value: unknown }) {
  if (value === null || value === undefined || value === '') {
    return <span className={styles.empty}>—</span>;
  }

  // link/image 는 http(s) URL 일 때만 링크·이미지로 그린다 (그 외 값은 글자 그대로).
  if ((field.type === 'link' || field.type === 'image') && !isHttpUrl(value)) {
    return <span>{asText(value)}</span>;
  }

  switch (field.type) {
    case 'link': {
      const href = asText(value);
      return (
        <a
          className={styles.link}
          href={href}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
        >
          {hostOf(href)}
          <Icon name="external" size={13} />
        </a>
      );
    }
    case 'image': {
      const src = asText(value);
      return (
        <a href={src} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
          {/* 임의 도메인의 이미지 URL 이라 next/image 대신 일반 img 를 쓴다 */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.thumb} src={src} alt={field.label} loading="lazy" />
        </a>
      );
    }
    case 'tag':
      return <span className={styles.tag}>{asText(value)}</span>;
    case 'date': {
      const formatted = formatDate(value);
      return <span>{formatted ?? asText(value)}</span>;
    }
    case 'number': {
      const formatted = formatNumber(value);
      return <span className={styles.num}>{formatted ?? asText(value)}</span>;
    }
    case 'boolean':
      return value ? (
        <span className={styles.bool}>
          <Icon name="check" size={16} />
        </span>
      ) : (
        <span className={styles.empty}>—</span>
      );
    default:
      // text + 알 수 없는 타입 폴백
      return <span>{asText(value)}</span>;
  }
}
