'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function FloatingWriteButton() {
  const pathname = usePathname();

  // 글쓰기, 채팅방, 상세, 수정 페이지에서는 FAB 숨김
  const isHidden = 
    pathname === '/write' || 
    pathname.startsWith('/write/') ||
    pathname.startsWith('/chat/') || 
    pathname.startsWith('/books/');

  if (isHidden) return null;

  return (
    <Link href="/write" className="fab-write" id="fab-write-btn" aria-label="책 등록하기">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    </Link>
  );
}
