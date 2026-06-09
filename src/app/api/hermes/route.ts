import { NextResponse } from 'next/server';
import type { HermesRequest, HermesResponse, ChatResult } from '@/lib/hermes/types';

/**
 * Mock Hermes endpoint. Stands in for the real Hermes backend (AGENTS.md §8) so
 * the chat is fully functional end-to-end. Replace the keyword logic below with a
 * proxied call to the real Hermes service (keeping `HERMES_API_KEY` server-side)
 * once the contract lands — the response shape (HermesResponse) stays the same.
 */

const RESTAURANTS: ChatResult = {
  title: '성수 점심 맛집',
  tag: 'PICK 포함',
  href: '/restaurants',
  ctaLabel: '맛집 리스트에서 전체 보기',
  items: [
    { emoji: '🍲', name: '소문난성수감자탕', sub: '한식 · ★ 4.6 · 도보 4분' },
    { emoji: '🥗', name: '서울숲 보울샐러드', sub: '샐러드 · ★ 4.4 · ~480kcal' },
    { emoji: '🍜', name: '성수동 우동가게', sub: '일식 · ★ 4.5 · 도보 8분' },
  ],
};

const DIET: ChatResult = {
  title: '오늘 식단',
  href: '/diet',
  ctaLabel: '식단 관리에서 자세히 보기',
  items: [
    { emoji: '🥣', name: '아침 · 그릭요거트 볼', sub: '320 kcal · 단백질 18g' },
    { emoji: '🥗', name: '점심 · 보울샐러드', sub: '480 kcal · 단백질 38g' },
    { emoji: '🍲', name: '저녁 · 두부김치 (예정)', sub: '~520 kcal · 단백질 22g' },
  ],
};

const MAIL: ChatResult = {
  title: '중요 · 액션 메일',
  href: '/mail',
  ctaLabel: '메일 정리에서 전체 보기',
  items: [
    { emoji: '🏢', name: '우아한형제들', sub: '6월 정산 회신 · 6/10까지' },
    { emoji: '💳', name: '토스', sub: '5월 카드값 1,284,500원 · 6/13' },
    { emoji: '🏥', name: '서울대병원', sub: '건강검진 일정 선택 요청' },
  ],
};

const GROCERIES: ChatResult = {
  title: '이번 주 장바구니',
  href: '/groceries',
  ctaLabel: '장바구니에서 전체 보기',
  items: [
    { emoji: '🥬', name: '신선식품', sub: '대파 · 두부 · 애호박' },
    { emoji: '🥚', name: '유제품 · 기타', sub: '그릭요거트 · 계란' },
  ],
};

const PLACES: ChatResult = {
  title: '주말 가볼 곳',
  href: '/places',
  ctaLabel: '가볼 곳에서 전체 보기',
  items: [
    { emoji: '🌿', name: '서울식물원', sub: '반나절 코스 · 오전 한산' },
    { emoji: '🌅', name: '노들섬', sub: '저녁 노을 · 라이브 공연' },
  ],
};

type Reply = { text: string; result?: ChatResult };

function buildReply(message: string): Reply {
  const m = message.toLowerCase();
  const has = (re: RegExp) => re.test(message) || re.test(m);

  if (has(/맛집|점심|식당|밥|저녁|먹|메뉴|배고|식사/)) {
    return { text: '성수역 도보 10분 안쪽으로 3곳 골라봤어요 👇 보울샐러드가 칼로리 부담도 적고 동선에 딱이에요 🙂', result: RESTAURANTS };
  }
  if (has(/식단|칼로리|다이어트|단백질|영양/)) {
    return { text: '오늘 1,420 / 2,100 kcal 드셨어요. 단백질은 순조로운데 저녁에 탄수만 조금 더 채우면 딱 맞아요 🙂', result: DIET };
  }
  if (has(/메일|이메일|편지|메일함/)) {
    return { text: '확인이 필요한 메일은 3통이에요. 정산 회신이 6월 10일까지라 그게 제일 급해 보여요!', result: MAIL };
  }
  if (has(/장바구니|장보|마트|사야|살\s?거|장 봐/)) {
    return { text: '저녁 메뉴(두부김치) 기준으로 대파·두부를 자동으로 담아뒀어요. 2/5 담겼네요 🧺', result: GROCERIES };
  }
  if (has(/가볼|나들이|주말|놀러|여행|어디 가/)) {
    return { text: '날씨 좋은 주말이에요 ☀️ 오전엔 한산한 서울식물원, 저녁엔 노들섬 노을 코스 어때요?', result: PLACES };
  }
  if (has(/안녕|하이|hello|좋은 아침|반가/)) {
    return { text: '안녕하세요 🫒 오늘도 좋은 하루예요! 맛집·식단·메일·장바구니 뭐든 도와드릴게요.' };
  }
  return { text: '네! 무엇이든 도와드릴게요 🫒 "성수 점심 맛집", "오늘 식단", "메일 요약", "주말에 갈 만한 곳" 처럼 물어보셔도 좋아요.' };
}

export async function POST(request: Request): Promise<NextResponse<HermesResponse>> {
  const body = (await request.json()) as HermesRequest;
  const message = (body.message ?? '').trim();

  // Simulate Charlos thinking for the typing indicator.
  await new Promise((resolve) => setTimeout(resolve, 650));

  const { text, result } = buildReply(message);
  const response: HermesResponse = {
    message: { id: crypto.randomUUID(), role: 'assistant', text, result },
  };
  return NextResponse.json(response);
}
