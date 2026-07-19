import type { Collection, CollectionField } from '@/lib/hermes/collections';

/**
 * 뷰별 필드 역할 규약 — 어떤 스키마가 와도 각 뷰가 그릴 수 있도록,
 * 필드 type 순서만으로 역할(제목/본문/상태/수량/완료…)을 결정한다.
 * 이 규약은 skill-factory SKILL.md 의 레이아웃 선택 가이드와 쌍을 이룬다.
 */

function firstOf(fields: CollectionField[], type: string): CollectionField | undefined {
  return fields.find((f) => f.type === type);
}

/** 체크리스트: boolean=완료 토글, 첫 text=라벨, number(없으면 둘째 text)=수량 배지, tag=그룹. */
export function checklistRoles(collection: Collection) {
  const fields = collection.schema.fields;
  const done = firstOf(fields, 'boolean');
  const label = firstOf(fields, 'text') ?? fields[0];
  const badge =
    firstOf(fields, 'number') ?? fields.find((f) => f.type === 'text' && f !== label);
  const group = firstOf(fields, 'tag');
  return { done, label, badge, group };
}

/** 피드/벤또: tag=칩, 첫 text=제목, 둘째 text=본문, date=시각(없으면 created_at), link=출처. */
export function feedRoles(collection: Collection) {
  const fields = collection.schema.fields;
  const texts = fields.filter((f) => f.type === 'text');
  return {
    tag: firstOf(fields, 'tag'),
    title: texts[0] ?? fields[0],
    body: texts[1],
    date: firstOf(fields, 'date'),
    link: firstOf(fields, 'link'),
  };
}

/** 보드: 첫 tag=상태 컬럼, 첫 text=제목, 둘째 text=부제, 나머지 tag/number/date=배지(최대 2). */
export function boardRoles(collection: Collection) {
  const fields = collection.schema.fields;
  const status = firstOf(fields, 'tag');
  const texts = fields.filter((f) => f.type === 'text');
  const title = texts[0] ?? fields[0];
  const subtitle = texts[1];
  const badges = fields
    .filter(
      (f) =>
        f !== status &&
        f !== title &&
        f !== subtitle &&
        (f.type === 'tag' || f.type === 'number' || f.type === 'date'),
    )
    .slice(0, 2);
  const link = firstOf(fields, 'link');
  return { status, title, subtitle, badges, link };
}

/**
 * 대시보드: number 필드가 주인공.
 * key 가 goal/target/limit/max/total 이면 목표값으로 쓰고, 나머지 첫 number=히어로,
 * 그다음 number 최대 3개=미니 타일. date 필드(없으면 created_at)가 추이 차트의 축.
 */
export function dashboardRoles(collection: Collection) {
  const fields = collection.schema.fields;
  const numbers = fields.filter((f) => f.type === 'number');
  const goal = numbers.find((f) => /(goal|target|limit|max|total)/.test(f.key));
  const rest = numbers.filter((f) => f !== goal);
  return {
    hero: rest[0],
    goal,
    tiles: rest.slice(1, 4),
    date: firstOf(fields, 'date'),
  };
}

/**
 * 스텝: 순서가 있는 데이터 (레시피·절차). key 가 step/instruction/procedure/method/
 * direction 을 포함하는 text 필드가 스텝 본문 (줄바꿈 구분, 필수 — 없으면 카드 폴백).
 * ingredient/material key 는 재료 칩, 남는 text 는 메모, number 는 메타 필드.
 */
export function stepsRoles(collection: Collection) {
  const fields = collection.schema.fields;
  const texts = fields.filter((f) => f.type === 'text');
  const steps = texts.find((f) => /(step|instruction|procedure|method|direction)/.test(f.key));
  const ingredients = texts.find((f) => /(ingredient|material)/.test(f.key));
  const title = texts.find((f) => f !== steps && f !== ingredients) ?? fields[0];
  const note = texts.find((f) => f !== steps && f !== ingredients && f !== title);
  return {
    title,
    steps,
    ingredients,
    note,
    tag: firstOf(fields, 'tag'),
    link: firstOf(fields, 'link'),
    numbers: fields.filter((f) => f.type === 'number'),
  };
}

/** 줄바꿈 구분 스텝 텍스트 → 스텝 배열. "1. " / "1) " / "- " 접두 번호는 제거한다. */
export function parseSteps(raw: unknown): string[] {
  const text = String(raw ?? '').trim();
  if (!text) return [];
  let lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  // 한 줄에 "1. … 2. …" 로 뭉쳐 온 경우 번호 앞에서 쪼갠다.
  if (lines.length === 1 && /\s\d{1,2}[.)]\s/.test(lines[0])) {
    lines = lines[0].split(/\s(?=\d{1,2}[.)]\s)/).map((l) => l.trim());
  }
  return lines.map((l) => l.replace(/^(\d{1,2}[.)]|[-•])\s*/, ''));
}

/** 줄바꿈(또는 쉼표) 구분 재료 텍스트 → 칩 문자열 배열. */
export function parseChips(raw: unknown): string[] {
  const text = String(raw ?? '').trim();
  if (!text) return [];
  const lines = text.includes('\n') ? text.split('\n') : text.split(/,\s*(?![^(]*\))/);
  return lines
    .map((l) => l.trim().replace(/,\s*/g, ' '))
    .filter(Boolean);
}

/** 셀 값을 배지/메타용 짧은 문자열로 (FieldValue 의 경량 버전 — 링크 제외). */
export function formatShort(field: CollectionField, value: unknown): string {
  if (value === null || value === undefined || value === '') return '';
  if (field.type === 'number') {
    const num = typeof value === 'number' ? value : Number(String(value));
    return Number.isNaN(num) ? String(value) : new Intl.NumberFormat('ko-KR').format(num);
  }
  if (field.type === 'date') {
    const date = new Date(String(value));
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
  }
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

/** 피드 시각: 오늘 HH:MM / 어제 HH:MM / M월 D일. 파싱 실패 시 원문. */
export function feedTime(raw: unknown): string {
  const date = new Date(String(raw));
  if (Number.isNaN(date.getTime())) return String(raw ?? '');
  const now = new Date();
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((day(now) - day(date)) / 86_400_000);
  const time = date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false });
  if (diffDays === 0) return `오늘 ${time}`;
  if (diffDays === 1) return `어제 ${time}`;
  return date.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' });
}

/** URL 표시용 도메인 (FieldValue 와 동일 규칙). */
export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
