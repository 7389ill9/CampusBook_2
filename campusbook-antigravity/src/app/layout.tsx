import type { Metadata, Viewport } from 'next';
import './globals.css';
import BottomTabBar from '@/components/BottomTabBar';
import FloatingWriteButton from '@/components/FloatingWriteButton';
import OnboardingModal from '@/components/OnboardingModal';

export const metadata: Metadata = {
  title: '캠퍼스북 - 대학생 전공서적 중고거래',
  description: '같은 학교 학생끼리 전공·교양서적을 채팅으로 사고파는 대학생 중고거래 앱. 회원가입 없이 바로 이용하세요!',
  keywords: '대학생, 전공서적, 중고거래, 교재, 교양서적, 캠퍼스',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#2D9CDB',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>
        <div className="page-wrapper">
          {children}
        </div>
        <FloatingWriteButton />
        <BottomTabBar />
        <OnboardingModal />
      </body>
    </html>
  );
}
