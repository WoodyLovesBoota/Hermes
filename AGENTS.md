# AGENTS.md

이 문서는 **Hermes 에이전트를 커스텀해서 사용하는 웹사이트**의 프론트엔드 코드베이스에서
AI 코딩 에이전트가 지켜야 할 규칙을 정의합니다. 작업 전 반드시 이 문서를 읽고, 충돌이 생기면
이 문서를 우선합니다.

---

## 1. 프로젝트 개요

- **목적**: 사용자가 Hermes 에이전트를 직접 설정/커스텀하고 대화할 수 있는 웹 UI.
- **백엔드**: Hermes (별도 서비스). 프론트엔드는 이를 **API로만 호출**한다. 백엔드 로직을
  프론트에 재구현하지 않는다.
- **프론트엔드 핵심 원칙**: `handoff/` 폴더의 디자인 결과물(HTML/CSS/JS)을 **픽셀 단위로 동일하게**
  재현하는 것이 최우선이다. 임의의 디자인 변경·"개선"은 하지 않는다.

---

## 2. 기술 스택 (고정)

| 항목 | 사용 | 비고 |
|---|---|---|
| 프레임워크 | **Next.js 16** (App Router) | Pages Router 사용 금지 |
| 런타임 | React 19.2 | View Transitions / `useEffectEvent` / `<Activity/>` 사용 가능 |
| 언어 | TypeScript (strict) | `any` 지양, 명시적 타입 |
| 스타일 | **CSS Modules + SCSS** (`*.module.scss`) | 아래 3·5장 규칙 필수 준수 |
| 번들러 | **Turbopack** (Next 16 기본값) | webpack 설정 추가 금지 |
| 패키지 매니저 | **pnpm** | `npm`/`yarn` 사용 금지, `pnpm-lock.yaml`만 커밋 |

> Node.js 20.9+, TypeScript 5.1+ 필요. 더 낮은 버전 가정 코드를 작성하지 말 것.

---

## 3. 컴포넌트 ↔ SCSS 매핑 규칙 (가장 중요)

**컴포넌트 1개당 `*.module.scss` 파일을 정확히 1개씩 매핑한다.** 예외 없음.

- 컴포넌트와 스타일은 같은 폴더에 **co-location**한다.
- 전역 스타일 파일에 컴포넌트 스타일을 몰아넣지 않는다.
- 인라인 `style={{}}`는 금지(동적 좌표·런타임 계산값처럼 SCSS로 표현 불가능한 경우만 예외, 그때도
  CSS 변수로 주입한다).
- `styled-jsx`, Tailwind, emotion 등 다른 스타일 솔루션을 추가하지 않는다.

```
src/components/ChatWindow/
├── ChatWindow.tsx
├── ChatWindow.module.scss   ← 1:1 매핑
└── index.ts                 ← (선택) re-export
```

```tsx
// ChatWindow.tsx
import styles from './ChatWindow.module.scss';

export function ChatWindow({ children }: { children: React.ReactNode }) {
  return <section className={styles.chatWindow}>{children}</section>;
}
```

> 클래스명은 `camelCase`로 작성한다(`styles.chatWindow`). 조건부 클래스는 `clsx`/`classnames`
> 또는 간단한 템플릿 문자열로 조합한다.

---

## 4. 디렉터리 구조

```
src/
├── app/                     # App Router (라우팅 전용)
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.scss         # reset / 토큰 / 전역 베이스만
│   └── (routes)/...
├── components/              # 재사용 UI (컴포넌트당 폴더 + .module.scss)
├── features/                # 도메인 단위 묶음 (예: agent-config, chat)
├── lib/
│   ├── hermes/              # Hermes API 클라이언트 (얇은 레이어)
│   └── ...
├── hooks/
├── types/                   # 공유 타입
└── styles/
    ├── _tokens.scss         # 디자인 토큰 (handoff에서 추출)
    └── _mixins.scss
```

규칙:
- `app/`는 **라우팅·서버 컴포넌트 경계**만 담당. UI 구현은 `components/`·`features/`에 둔다.
- 라우트 세그먼트 전용 컴포넌트는 해당 라우트 폴더 안에 `_components/`로 둔다.

---

## 5. SCSS 작성 규칙

1. **하드코딩 금지.** 색상·간격·폰트·radius·shadow 등은 모두 `src/styles/_tokens.scss`의
   변수/`@use`로 참조한다. 토큰 값은 **`handoff/`의 CSS에서 그대로 추출**해 정의한다(임의의 값을
   지어내지 않는다).
2. 파일 상단에서 토큰/믹스인을 `@use`로 가져온다. (전역 `@import`는 사용하지 않음 — Dart Sass 권장 방식)
   ```scss
   @use '@/styles/tokens' as *;
   @use '@/styles/mixins' as *;
   ```
3. 셀렉터 중첩은 최대 3단계. 깊은 중첩 대신 클래스를 분리한다.
4. `:global`은 정말 불가피한 경우에만, 범위를 최소화해 사용한다.
5. 반응형 분기점·간격 단위 등은 handoff의 값과 단위(px/rem)를 **그대로** 따른다.

---

## 6. handoff → 컴포넌트 변환 워크플로우 (필수 절차)

`handoff/` 안의 정적 HTML/CSS/JS는 **정답지**다. 다음 순서로 작업한다.

1. 대상 화면의 `handoff/*.html`·`*.css`·`*.js`를 먼저 정독한다.
2. 마크업 구조를 그대로 반영해 컴포넌트 트리를 나눈다. **DOM 구조·계층·클래스 의미를 임의로
   바꾸지 않는다.**
3. handoff CSS의 색상/간격/타이포 값을 `_tokens.scss`에 토큰으로 등록한 뒤, 컴포넌트의
   `*.module.scss`에서 토큰으로 참조한다.
4. handoff JS의 동작(토글, 스크롤, 포커스, 애니메이션 타이밍 등)을 React 방식으로 동일하게 구현한다.
   직접 DOM 조작 대신 상태/`ref`로 표현하되, **결과 동작은 동일**해야 한다.
5. 시각/동작이 handoff와 일치하는지 비교 후 마무리한다. 차이가 있으면 handoff를 기준으로 맞춘다.

> 디자인이 모호하거나 handoff에 없는 화면이 필요하면, 추측해서 만들지 말고 **확인을 요청**한다.

---

## 7. Next.js 16 주의사항 (어기면 런타임 크래시)

- **비동기 요청 API**: `params`, `searchParams`, `cookies()`, `headers()`, `draftMode()`는
  Next 16에서 **모두 Promise**다. 반드시 `await`한다. 동기 접근은 제거되었다.
  ```tsx
  // app/agents/[id]/page.tsx
  export default async function Page({
    params,
  }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    // ...
  }
  ```
- **미들웨어**: `middleware.ts`가 아니라 **`proxy.ts`**를 사용한다(런타임이 다름).
- **캐싱**: 암묵적 캐싱에 의존하지 말 것. 캐싱이 필요하면 `'use cache'` 디렉티브 +
  `revalidateTag()` / `updateTag()` / `refresh()`를 명시적으로 사용한다.
- **React Compiler(자동 메모이제이션)**가 기본 활성이다. 불필요한 `useMemo`/`useCallback`/
  `React.memo` 남발 금지(가독성 해치고 컴파일러와 충돌 소지).
- **서버/클라이언트 경계**: 인터랙션·브라우저 API가 필요한 컴포넌트에만 `'use client'`를 붙인다.
  데이터 패칭은 가능하면 서버 컴포넌트에서.
- 전역 CSS는 `app/` 내부에서 `layout.tsx`를 통해 import한다.

---

## 8. Hermes 백엔드 연동

백엔드는 단순 유지가 목표다. 프론트는 **얇은 클라이언트 레이어**만 둔다.

- 모든 Hermes 호출은 `src/lib/hermes/`에 모은다. 컴포넌트에서 `fetch`를 직접 흩뿌리지 않는다.
- 엔드포인트·키 등은 **환경변수**로 관리한다.
  - 서버 전용 비밀값: `HERMES_API_KEY` 등 (절대 클라이언트 노출 금지, `NEXT_PUBLIC_` 접두어 금지).
  - 비밀키가 필요한 호출은 **Route Handler(`app/api/.../route.ts`)** 를 경유해 프록시한다.
- 에이전트 응답이 스트리밍이면(SSE/ReadableStream) 클라이언트에서 점진 렌더링을 지원한다.
  로딩/에러/중단(abort) 상태를 반드시 처리한다.
- 요청/응답 타입은 `src/types/`(또는 `lib/hermes/types.ts`)에 정의하고 재사용한다.

```ts
// src/lib/hermes/client.ts (형태 예시 — 실제 Hermes 스펙에 맞춰 조정)
export async function sendToHermes(body: HermesRequest): Promise<HermesResponse> {
  const res = await fetch('/api/hermes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Hermes error: ${res.status}`);
  return res.json();
}
```

> 실제 Hermes의 엔드포인트·요청 형식·인증 방식이 확정되면 이 레이어만 수정하면 되도록 격리한다.

---

## 9. 품질 기준 / Definition of Done

작업 완료 전 아래를 모두 충족해야 한다.

- [ ] 컴포넌트마다 `*.module.scss` 1:1 매핑 (co-location)
- [ ] handoff와 시각·동작이 일치 (임의 변경 없음)
- [ ] 색상/간격/타이포 등 하드코딩 없음 → 토큰 참조
- [ ] Next 16 비동기 API(`await params` 등) 준수
- [ ] 타입 에러 0, lint 통과
- [ ] 로딩/에러/빈 상태 처리 (특히 Hermes 호출부)
- [ ] 불필요한 의존성 추가 없음

---

## 10. 명령어

```bash
# 의존성 설치
pnpm install

# 개발 서버 (Turbopack)
pnpm dev

# 프로덕션 빌드 / 실행
pnpm build
pnpm start

# 타입 체크 & 린트
pnpm exec tsc --noEmit
pnpm lint

# 패키지 추가/삭제
pnpm add <pkg>          # 런타임 의존성
pnpm add -D <pkg>       # 개발 의존성
```

> 실제 스크립트명은 `package.json`을 확인해 맞춘다. `npm`/`yarn` 명령은 사용하지 않으며,
> lockfile은 `pnpm-lock.yaml`만 커밋한다. webpack 강제 플래그(`--webpack`) 등 번들러를 바꾸는
> 변경은 하지 않는다.

---

## 11. 하지 말 것 (요약)

- ❌ 컴포넌트 1개에 SCSS 여러 개 / 전역에 컴포넌트 스타일 작성
- ❌ 디자인 토큰·간격 하드코딩, handoff에 없는 값 임의 생성
- ❌ Tailwind·emotion·styled-jsx 등 추가 스타일 도구 도입
- ❌ `params`/`cookies()` 등을 `await` 없이 동기 사용
- ❌ `middleware.ts` 신규 작성(→ `proxy.ts`)
- ❌ 비밀키를 클라이언트 번들/`NEXT_PUBLIC_`에 노출
- ❌ handoff 디자인의 임의 "개선"·구조 변경
- ❌ 모호할 때 추측으로 진행 (→ 질문)