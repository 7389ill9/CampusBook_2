'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { 
    href: '/', 
    label: '홈', 
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    )
  },
  { 
    href: '/chat', 
    label: '채팅', 
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    )
  },
  { 
    href: '/mypage', 
    label: '마이', 
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    )
  },
];

export default function BottomTabBar() {
  const pathname = usePathname();

  // 책 상세, 글쓰기, 채팅방 상세 페이지에서는 탭바 숨김
  const isHidden = 
    pathname.startsWith('/chat/') || 
    pathname.startsWith('/books/') || 
    pathname === '/write' || 
    pathname.startsWith('/write/');

  if (isHidden) return null;

  return (
    <nav className="bottom-tab-bar" id="bottom-tab-bar">
      {TABS.map(tab => {
        const isActive = tab.href === '/'
          ? pathname === '/'
          : pathname.startsWith(tab.href);
        return (
          <Link key={tab.href} href={tab.href} className={`tab-item ${isActive ? 'active' : ''}`}>
            <span className="tab-icon">{tab.icon}</span>
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
