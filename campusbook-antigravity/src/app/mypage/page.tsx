'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Book } from '@/lib/types';
import { getMyBooks, getFavoriteBooks, getMyChatRooms, updateBook, deleteBook } from '@/lib/store';
import { getDisplayName, getDeviceId } from '@/lib/device-id';
import { formatPrice, formatTimeAgo } from '@/lib/format';
import type { ChatRoom, Message } from '@/lib/types';

type MyTab = 'books' | 'favorites' | 'chats';

export default function MyPage() {
  const router = useRouter();
  const [tab, setTab] = useState<MyTab>('books');
  const [myBooks, setMyBooks] = useState<Book[]>([]);
  const [favBooks, setFavBooks] = useState<Book[]>([]);
  const [chatRooms, setChatRooms] = useState<(ChatRoom & { book?: Book; last_message?: Message })[]>([]);
  const [loading, setLoading] = useState(true);
  const [displayName, setDisplayName] = useState('');
  const [deviceId, setDeviceId] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === 'books') {
        const data = await getMyBooks();
        setMyBooks(data);
      } else if (tab === 'favorites') {
        const data = await getFavoriteBooks();
        setFavBooks(data);
      } else {
        const data = await getMyChatRooms();
        setChatRooms(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    setDisplayName(getDisplayName());
    setDeviceId(getDeviceId());
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleToggleStatus = async (book: Book) => {
    const newStatus = book.status === '판매중' ? '거래완료' : '판매중';
    await updateBook(book.id, { status: newStatus as Book['status'] });
    fetchData();
  };

  const handleDelete = async (bookId: string) => {
    await deleteBook(bookId);
    setShowDeleteDialog(null);
    fetchData();
  };

  return (
    <>
      <header className="app-header">
        <span className="header-title">마이페이지</span>
      </header>

      {/* 프로필 영역 */}
      <div className="mypage-profile">
        <div className="profile-avatar">
          {displayName.slice(-2)}
        </div>
        <div>
          <div className="profile-name">{displayName}</div>
          <div className="profile-id">ID: {deviceId.slice(0, 8)}...</div>
        </div>
      </div>

      {/* 탭 */}
      <div className="mypage-tabs">
        {([
          { key: 'books' as MyTab, label: '판매내역' },
          { key: 'favorites' as MyTab, label: '찜 목록' },
          { key: 'chats' as MyTab, label: '채팅' },
        ]).map(t => (
          <button
            key={t.key}
            className={`mypage-tab ${tab === t.key ? 'active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 콘텐츠 */}
      {loading ? (
        <div className="loading"><div className="spinner" /></div>
      ) : tab === 'books' ? (
        myBooks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📦</div>
            <div className="empty-title">등록한 책이 없어요</div>
            <div className="empty-desc">첫 번째 책을 등록해보세요!</div>
            <Link href="/write" className="empty-action">책 등록하기</Link>
          </div>
        ) : (
          <div>
            {myBooks.map(book => (
              <div key={book.id} className="my-book-item">
                <Link href={`/books/${book.id}`} className={`my-book-thumb ${book.status === '거래완료' ? 'sold' : ''}`}>
                  {book.images && book.images.length > 0 ? (
                    <img src={book.images[0]} alt={book.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8B95A1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                    </svg>
                  )}
                </Link>
                <div className="my-book-info">
                  <Link href={`/books/${book.id}`}>
                    <div className="my-book-title">{book.title}</div>
                  </Link>
                  <div className="my-book-price">{formatPrice(book.price)}</div>
                  <div className="my-book-actions">
                    <button
                      className={`action-btn status-toggle`}
                      onClick={() => handleToggleStatus(book)}
                    >
                      {book.status === '판매중' ? '거래완료' : '판매중으로'}
                    </button>
                    <button
                      className="action-btn"
                      onClick={() => router.push(`/books/${book.id}/edit`)}
                    >
                      수정
                    </button>
                    <button
                      className="action-btn delete-btn"
                      onClick={() => setShowDeleteDialog(book.id)}
                    >
                      삭제
                    </button>
                  </div>
                </div>
                <span className={`tag-status ${book.status === '판매중' ? 'selling' : 'sold'}`} style={{ alignSelf: 'flex-start', flexShrink: 0 }}>
                  {book.status}
                </span>
              </div>
            ))}
          </div>
        )
      ) : tab === 'favorites' ? (
        favBooks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">💙</div>
            <div className="empty-title">찜한 책이 없어요</div>
            <div className="empty-desc">관심 있는 책에 하트를 눌러보세요!</div>
            <Link href="/" className="empty-action">책 둘러보기</Link>
          </div>
        ) : (
          <div>
            {favBooks.map(book => (
              <Link key={book.id} href={`/books/${book.id}`} className="my-book-item" style={{ cursor: 'pointer', textDecoration: 'none', color: 'inherit' }}>
                <div className={`my-book-thumb ${book.status === '거래완료' ? 'sold' : ''}`}>
                  {book.images && book.images.length > 0 ? (
                    <img src={book.images[0]} alt={book.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8B95A1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                    </svg>
                  )}
                </div>
                <div className="my-book-info">
                  <div className="my-book-title">{book.title}</div>
                  <div className="my-book-price">{formatPrice(book.price)}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                    {book.department || '교양서적'} · {formatTimeAgo(book.created_at)}
                  </div>
                </div>
                <span className={`tag-status ${book.status === '판매중' ? 'selling' : 'sold'}`} style={{ alignSelf: 'flex-start', flexShrink: 0 }}>
                  {book.status}
                </span>
              </Link>
            ))}
          </div>
        )
      ) : (
        chatRooms.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">💬</div>
            <div className="empty-title">채팅이 없어요</div>
            <div className="empty-desc">관심 있는 책에서 채팅을 시작해보세요!</div>
            <Link href="/" className="empty-action">책 둘러보기</Link>
          </div>
        ) : (
          <div className="chat-list">
            {chatRooms.map(room => (
              <Link key={room.id} href={`/chat/${room.id}`} className="chat-room-item">
                <div className="chat-room-thumb">
                  {room.book?.images && room.book.images.length > 0 ? (
                    <img src={room.book.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : '📚'}
                </div>
                <div className="chat-room-info">
                  <div className="chat-room-top">
                    <span className="chat-room-name">
                      {room.book?.title || '삭제된 책'}
                    </span>
                    <span className="chat-room-time">
                      {room.last_message ? formatTimeAgo(room.last_message.created_at) : formatTimeAgo(room.created_at)}
                    </span>
                  </div>
                  <div className="chat-room-last">
                    {room.last_message?.content || '아직 메시지가 없습니다'}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )
      )}

      {/* 삭제 확인 다이얼로그 */}
      {showDeleteDialog && (
        <div className="dialog-overlay" onClick={() => setShowDeleteDialog(null)}>
          <div className="dialog-box" onClick={e => e.stopPropagation()}>
            <div className="dialog-title">글을 삭제할까요?</div>
            <div className="dialog-message">삭제된 글은 복구할 수 없습니다.</div>
            <div className="dialog-actions">
              <button className="dialog-btn dialog-btn-cancel" onClick={() => setShowDeleteDialog(null)}>취소</button>
              <button className="dialog-btn dialog-btn-confirm" onClick={() => handleDelete(showDeleteDialog)}>삭제</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
