import type { Metadata, Viewport } from 'next';
import { Poppins, Nunito } from 'next/font/google';
import { IconSprite } from '@/components/IconSprite/IconSprite';
import './globals.scss';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-poppins',
  display: 'swap',
});

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-nunito',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Charlos · Hermes Agent',
  description: '개인 AI 어시스턴트 차를로스의 모바일 웹 클라이언트.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={`${poppins.variable} ${nunito.variable}`}>
      <head>
        {/* Korean glyphs — Pretendard (handoff loads this CDN stylesheet) */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.css"
        />
      </head>
      <body>
        <IconSprite />
        {children}
      </body>
    </html>
  );
}
