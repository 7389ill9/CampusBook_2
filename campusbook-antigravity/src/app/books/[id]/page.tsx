'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Book } from '@/lib/types';
import { getBookById, toggleFavorite, isFavorited as checkFav, getOrCreateChatRoom } from '@/lib/store';
import { getDeviceId, isMyItem } from '@/lib/device-id';
import { formatPrice, formatTimeAgo, conditionLabel } from '@/lib/format';

export default function BookDetailPage() {
  const params = useParams();
  const router = useRouter();
  const bookId = params.id as string;
  const [book, setBook] = useState<Book | null>(null);
  const [favorited, setFavorited] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBook() {
      setLoading(true);
      const data = await getBookById(bookId);
      setBook(data);
      if (data) {
        const fav = await checkFav(bookId);
        setFavorited(fav);
      }
      setLoading(false);
    }
    fetchBook();
  }, [bookId]);

  const handleToggleFavorite = async () => {
    if (!book) return;
    const isNow = await toggleFavorite(book.id);
    setFavorited(isNow);
  };

  const handleChat = async () => {
    if (!book) return;
    try {
      const room = await getOrCreateChatRoom(book.id, book.owner_device_id);
      router.push(`/chat/${room.id}`);
    } catch (err) {
      alert('채팅방을 만들지 못했습니다. 잠시 후 다시 시도해주세요.');
    }
  };

  if (loading) {
    return (
      <>
        <header className="app-header">
          <button className="header-back" onClick={() => router.back()} aria-label="뒤로가기">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </button>
          <span className="header-title">책 상세</span>
        </header>
        <div className="loading"><div className="spinner" /></div>
      </>
    );
  }

  if (!book) {
    return (
      <>
        <header className="app-header">
          <button className="header-back" onClick={() => router.back()} aria-label="뒤로가기">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </button>
          <span className="header-title">책 상세</span>
        </header>
        <div className="empty-state">
          <div className="empty-icon">😢</div>
          <div className="empty-title">책을 찾을 수 없어요</div>
          <div className="empty-desc">삭제되었거나 존재하지 않는 게시글입니다.</div>
        </div>
      </>
    );
  }

  const isOwner = isMyItem(book.owner_device_id);
  const isFree = book.price === 0;
  const isSold = book.status === '거래완료';

  return (
    <div className="detail-page">
      {/* 헤더 */}
      <header className="app-header">
        <button className="header-back" onClick={() => router.back()} aria-label="뒤로가기">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
        </button>
        <span className="header-title">책 상세</span>
        {isOwner && (
          <button className="header-action" onClick={() => router.push(`/books/${book.id}/edit`)}>
            수정
          </button>
        )}
      </header>

      {/* 이미지 */}
      <div className="detail-images">
        {book.images && book.images.length > 0 ? (
          <img src={book.images[0]} alt={book.title} />
        ) : (
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#8B95A1" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          </svg>
        )}
        {isSold && (
          <div style={{
            position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.45)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontSize: '24px', fontWeight: 700,
          }}>
            거래완료
          </div>
        )}
      </div>

      {/* 판매자 정보 */}
      <div className="detail-seller">
        <div className="seller-avatar">
          {book.display_name.slice(-2)}
        </div>
        <div className="seller-info">
          <div className="seller-name">{book.display_name}</div>
          <div className="seller-dept">
            {book.department || (book.category === '교양서적' ? '교양서적' : '')}
          </div>
        </div>
        <span className={`tag-status ${isSold ? 'sold' : 'selling'}`}>
          {book.status}
        </span>
      </div>

      {/* 본문 */}
      <div className="detail-body">
        <h2 className="detail-title">{book.title}</h2>
        <div className={`detail-price ${isFree ? 'free' : ''}`}>
          {formatPrice(book.price)}
        </div>
        <div className="detail-tags">
          <span className="tag tag-dept">{book.category}</span>
          {book.department && <span className="tag tag-dept">{book.department}</span>}
          <span className="tag tag-condition">상태 {book.condition}</span>
        </div>

        {book.description && (
          <p className="detail-desc">{book.description}</p>
        )}
        <p className="detail-time">{formatTimeAgo(book.created_at)}</p>
      </div>

      {/* 하단 고정 바 */}
      <div className="detail-bottom-bar">
        <button
          className={`detail-heart-btn ${favorited ? 'active' : ''}`}
          onClick={handleToggleFavorite}
          aria-label={favorited ? '찜 해제' : '찜하기'}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill={favorited ? "#FF4D4F" : "none"} stroke={favorited ? "#FF4D4F" : "#191F28"} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>
        {isOwner ? (
          <button className="detail-chat-btn" disabled>
            내가 올린 글이에요
          </button>
        ) : (
          <button className="detail-chat-btn" onClick={handleChat} disabled={isSold}>
            {isSold ? '거래가 완료된 책이에요' : '💬 채팅하기'}
          </button>
        )}
      </div>
    </div>
  );
}
