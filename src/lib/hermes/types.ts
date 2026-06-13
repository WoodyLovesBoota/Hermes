// Hermes backend request/response shapes. The real Hermes API spec is not yet
// finalized; these are the seam types the UI codes against. Adjust here when the
// endpoint/contract lands — components must not redefine these inline.

export type ChatRole = 'user' | 'assistant';

/** A row inside an inline result card surfaced by Charlos in chat. */
export type ChatResultItem = {
  emoji: string;
  name: string;
  sub: string;
};

/** An inline result card linking a chat answer to a skill dashboard. */
export type ChatResult = {
  title: string;
  /** Optional gold tag, e.g. "PICK 포함". */
  tag?: string;
  items: ChatResultItem[];
  /** Skill screen this result links to ("전체 보기"). */
  href: string;
  ctaLabel: string;
};

export type ChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
  result?: ChatResult;
};

export type HermesRequest = {
  message: string;
  /** Prior turns for context (optional). */
  history?: Array<{ role: ChatRole; text: string }>;
};

export type HermesResponse = {
  message: ChatMessage;
};

// ---------------------------------------------------------------------------
// Hermes REST records (source of truth: backend API 명세). Fields the UI shows
// but the backend does not store (cart group/src, place mood/accent/status)
// are derived client-side — not part of these contract types.
// ---------------------------------------------------------------------------

/** Fields every Hermes record carries (see 공통 응답 필드). */
export type HermesRecord = {
  id: string;
  ownerId: string;
  /** ISO 8601. */
  createdAt: string;
  /** ISO 8601. */
  updatedAt: string;
};

/** Shape returned by every `DELETE /<domain>/:id`. */
export type DeleteResult = { id: string; deleted: true };

// ---- Cart (/cart) ----------------------------------------------------------

export type CartItem = HermesRecord & {
  name: string;
  note?: string;
  quantity: number;
  price?: number;
  checked: boolean;
};

export type CartCreateInput = {
  name: string;
  note?: string;
  quantity?: number;
  price?: number;
  checked?: boolean;
};

export type CartUpdateInput = Partial<CartCreateInput>;

export type CartQuery = {
  name?: string;
  checked?: boolean;
  skip?: number;
  take?: number;
};

// ---- Places (/places) ------------------------------------------------------

export type Place = HermesRecord & {
  name: string;
  category: string;
  /** Google Maps search term or `"lat,lng"`. Server backfills with `name`. */
  query: string;
  note?: string;
  /** Optional thumbnail URL. May be absent for older records. */
  image?: string;
};

export type PlaceCreateInput = {
  name: string;
  category: string;
  query?: string;
  note?: string;
  image?: string;
};

export type PlaceUpdateInput = Partial<PlaceCreateInput>;

export type PlaceQuery = {
  name?: string;
  category?: string;
  skip?: number;
  take?: number;
};

// ---- Items (/items) — reference template ----------------------------------

export type Item = HermesRecord & {
  name: string;
  note?: string;
  quantity: number;
};

export type ItemCreateInput = {
  name: string;
  note?: string;
  quantity?: number;
};

export type ItemUpdateInput = Partial<ItemCreateInput>;

export type ItemQuery = {
  name?: string;
  skip?: number;
  take?: number;
};

// ---- Fridge (/fridge-items) ------------------------------------------------
// 냉장고 재고. NOTE: `quantity` 는 DB 에서 text 입니다 (예: "1L", "2개").
// 디자인/스펙 미확정 — 필드 필수/기본값은 스키마 기준 추정값입니다.

export type FridgeItem = HermesRecord & {
  name: string;
  quantity?: string;
  category?: string;
  /** ISO 날짜/시각 문자열. 유통기한. */
  expiresAt?: string;
  note?: string;
  /** DB 에 저장된 아이콘(이모지). 없으면 표시하지 않습니다. */
  icon?: string;
};

export type FridgeCreateInput = {
  name: string;
  quantity?: string;
  category?: string;
  expiresAt?: string;
  note?: string;
};

export type FridgeUpdateInput = Partial<FridgeCreateInput>;

export type FridgeQuery = {
  name?: string;
  category?: string;
  skip?: number;
  take?: number;
};

// ---- Food logs (/food-logs) ------------------------------------------------
// 식단 기록. 디자인/스펙 미확정 — 필드 필수/기본값은 스키마 기준 추정값입니다.

export type FoodLog = HermesRecord & {
  food: string;
  carbs?: number;
  protein?: number;
  fat?: number;
  kcal?: number;
  /** text 날짜 문자열, 예: "2026-06-09". */
  loggedDate: string;
};

export type FoodLogCreateInput = {
  food: string;
  carbs?: number;
  protein?: number;
  fat?: number;
  kcal?: number;
  /** 생략 시 서버가 오늘(UTC) 날짜로 채움. */
  loggedDate?: string;
};

export type FoodLogUpdateInput = Partial<FoodLogCreateInput>;

export type FoodLogQuery = {
  food?: string;
  loggedDate?: string;
  skip?: number;
  take?: number;
};

// ---- Daily Briefing (/briefing) — 모닝 브리핑 -------------------------------
// 여러 소스(날씨/일정/식단/환율/뉴스)를 합친 아침 요약 응답. 백엔드 미확정 —
// UI 가 코딩하는 seam 타입입니다. 엔드포인트가 정해지면 여기서 맞춰 조정하세요.

export type BriefTone = 'coral' | 'blue' | 'green' | 'amber' | 'grape';

/** 시간대별 예보 한 칸. */
export type BriefingHour = {
  /** 24시간 "HH:MM". */
  time: string;
  emoji: string;
  /** 상태 텍스트, 예: "흐림". */
  condition: string;
  temp: number;
  /** 강수확률(%). */
  pop: number;
  /** 비 강조 셀 여부. */
  rain: boolean;
};

export type BriefingWeather = {
  region: string;
  temp: number;
  emoji: string;
  /** 현재 상태 텍스트, 예: "흐림". */
  condition: string;
  high: number;
  low: number;
  /** 습도(%). */
  humidity: number;
  hours: BriefingHour[];
};

export type BriefingRain = {
  /** 강수확률 배지(%). */
  pop: number;
  /** 비 집중 시간대, 예: "10:00~11:00". 없으면 null. */
  peakWindow: string | null;
  /** 외출 권고 한 줄. */
  advice: string;
};

export type BriefingScheduleItem = {
  emoji: string;
  title: string;
  /** "시각 · 장소" 한 줄. */
  sub: string;
  tag?: { label: string; tone: BriefTone };
};

export type BriefingProtein = {
  /** 목표(g). */
  goal: number;
  /** 섭취량(g). */
  intake: number;
  /** 남은 양(g). */
  remaining: number;
  /** 달성률(%). */
  percent: number;
  /** 상태 라벨, 예: "부족" / "충분". */
  status: string;
  /** 코칭 한 줄. */
  coaching: string;
};

export type BriefingFxRate = {
  flag: string;
  /** 통화 코드, 예: "SGD". */
  code: string;
  /** 표시 이름, 예: "싱가포르 SGD". */
  label: string;
  /** 기준 통화 1단위당 환산값. */
  rate: number;
  /** 전일 대비 변동. 데이터 없으면 null. */
  change: { amount: number; percent: number; up: boolean } | null;
};

export type BriefingFx = {
  /** 기준 통화, 예: "KRW". */
  base: string;
  /** 갱신 시각 표시 문자열. null 이면 확인 불가. */
  updatedAt: string | null;
  rates: BriefingFxRate[];
};

/** 뉴스 항목 — 제목과 링크뿐. */
export type BriefingNewsItem = {
  headline: string;
  url: string;
};

export type BriefingNewsGroup = {
  /** 그룹 라벨, 예: "🇰🇷 한국". */
  label: string;
  tone: 'coral' | 'blue' | 'green';
  items: BriefingNewsItem[];
};

export type Briefing = {
  weather: BriefingWeather;
  rain: BriefingRain;
  /** 비어 있으면 "오늘 일정 없음". */
  schedule: BriefingScheduleItem[];
  protein: BriefingProtein;
  fx: BriefingFx;
  news: BriefingNewsGroup[];
};

/** 저장된 브리핑 한 행 (table: briefings). 6개 섹션은 각각 jsonb 컬럼. */
export type BriefingRecord = HermesRecord & Briefing;
