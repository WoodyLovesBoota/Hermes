import type { Metadata, Viewport } from 'next';
import { Hanken_Grotesk } from 'next/font/google';
import { IconSprite } from '@/components/IconSprite/IconSprite';
import { Shell } from '@/components/Shell/Shell';
import { BottomNav } from '@/components/BottomNav/BottomNav';
import { Toaster } from '@/components/Toast/Toaster';
import { CollectionsProvider } from '@/features/collections/CollectionsProvider';
import './globals.scss';

const hanken = Hanken_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-hanken',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Charlos · Hermes Agent',
  description: '개인 AI 어시스턴트 차를로스의 반응형 웹 클라이언트.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={hanken.variable}>
      <head>
        {/* Korean glyphs — Pretendard Variable (CDN, falls back from Hanken Grotesk).
            dynamic-subset: unicode-range 분할로 화면에 쓰인 글리프 블록만 내려받고,
            variable 단일 파일이 정적 웨이트 9종을 대체한다 (전송량·FCP 최적화). */}
        <link rel="preconnect" href="https://cdn.jsdelivr.net" />
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body>
        <IconSprite />
        {/* 컬렉션 목록 + SSE 구독을 앱 전역에 공급 (사이드바·스킬 허브·동적 탭 공유) */}
        <CollectionsProvider>
          <Shell>{children}</Shell>
          <BottomNav />
        </CollectionsProvider>
        <Toaster />
      </body>
    </html>
  );
}
