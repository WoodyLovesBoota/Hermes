# CODING AGENTS: READ THIS FIRST

This is a **handoff bundle** from Claude Design (claude.ai/design).

A user mocked up designs in HTML/CSS/JS using an AI design tool, then exported this bundle so a coding agent can implement the designs for real.

## What you should do — IMPORTANT

**Read the chat transcripts first.** There are 7 chat transcript(s) in `charlos/chats/`. The transcripts show the full back-and-forth between the user and the design assistant — they tell you **what the user actually wants** and **where they landed** after iterating. Don't skip them. The final HTML files are the output, but the chat is where the intent lives.

**Read `charlos/project/Charlos PC.html` in full.** The user had this file open when they triggered the handoff, so it's almost certainly the primary design they want built. Read it top to bottom — don't skim. Then **follow its imports**: open every file it pulls in (shared components, CSS, scripts) so you understand how the pieces fit together before you start implementing.

**If anything is ambiguous, ask the user to confirm before you start implementing.** It's much cheaper to clarify scope up front than to build the wrong thing.

## About the design files

The design medium is **HTML/CSS/JS** — these are prototypes, not production code. Your job is to **recreate them pixel-perfectly** in whatever technology makes sense for the target codebase (React, Vue, native, whatever fits). Match the visual output; don't copy the prototype's internal structure unless it happens to fit.

**Don't render these files in a browser or take screenshots unless the user asks you to.** Everything you need — dimensions, colors, layout rules — is spelled out in the source. Read the HTML and CSS directly; a screenshot won't tell you anything they don't.

## Bundle contents

- `charlos/README.md` — this file
- `charlos/chats/` — conversation transcripts (read these!)
- `charlos/project/` — the `Charlos` project files (HTML prototypes, assets, components)

## 추가 handoff (2026-07-19)

- `Charlos 스킬 앱.dc.html` — 스킬 앱 리디자인: 홈(스킬 목록, 레이아웃 배지) + 스킬 상세 **뷰 템플릿 라이브러리 8종**
  (1a 홈 · 1b 테이블 · 1c 카드 · 1d 벤또 · 1e 체크리스트 · 1f 피드 · 1g 대시보드 · 1h 보드 · 1i 스텝).
  1i 스텝 뷰는 목록 → 상세(`/c/{name}/{id}`) 2단 구조: 목록은 StepsView, 상세는 StepsDetailScreen.
  컬렉션 `schema.default_view` 값이 템플릿을 고르며, 구현은 `src/features/collections/views/` 참고.
